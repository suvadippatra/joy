import { QuestionRecord } from '../types/questionBank';
import {
  AppState,
  defaultConstants,
  defaultRules,
  Question as CBTQuestion,
} from '../types/cbtMaker';
import { compileCBTHTML, formatContent, triggerHtmlDownload } from './cbtCompiler';
import { sanitizeSvgMarkup } from './svgSanitizer';
import { getOfflineKatexFontCss, warmUpKatexFontCache } from './katexFontBridge';

export interface DirectQPExportConfig {
  institutionHeading: string;
  examTitle: string;
  subtitle: string;
  durationMinutes: number;
  correctMarks: number;
  wrongMarks: number;
  columns: 1 | 2;
  includeAnswerKey: boolean;
  includeSolutions: boolean;
  instructions?: string;
}

export interface DirectCBTExportConfig {
  agencyHeading: string;
  examTitle: string;
  sectionTitle: string;
  durationMinutes: number;
  correctMarks: number;
  wrongMarks: number;
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatRichParagraphs(raw: string): string {
  if (!raw || !raw.trim()) return '';
  const paragraphs = raw
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return paragraphs
    .map((para) => {
      const lines = para
        .split('\n')
        .map((line) => formatContent(line.trim()))
        .join('<br/>');
      return `<p class="qp-para">${lines}</p>`;
    })
    .join('');
}

let cachedKatexCss: string | null = null;

async function getInlineKatexCss(): Promise<string> {
  if (cachedKatexCss !== null) return cachedKatexCss;
  try {
    await warmUpKatexFontCache().catch(() => {});
    const res = await fetch('/libs/katex.min.css');
    if (res.ok) {
      const text = await res.text();
      if (!text.trim().startsWith('<!DOCTYPE')) {
        const cleanedCss = text.replace(/@font-face\s*\{[^}]*\}/gi, '');
        const assetBase =
          typeof window !== 'undefined'
            ? new URL(import.meta.env.BASE_URL || '/', window.location.origin).href
            : '/';
        const embeddedFonts = getOfflineKatexFontCss(assetBase);
        cachedKatexCss = `${embeddedFonts}\n${cleanedCss}`;
        return cachedKatexCss;
      }
    }
  } catch {
    // ignore fetch error
  }
  cachedKatexCss = '';
  return cachedKatexCss;
}

export async function buildPrintableQPHtml(
  questions: QuestionRecord[],
  config: DirectQPExportConfig
): Promise<{ html: string; filename: string }> {
  const katexCss = await getInlineKatexCss();

  const totalMarks = questions.reduce(
    (sum, q) => sum + (Number(q.marksAllotted) > 0 ? Number(q.marksAllotted) : config.correctMarks),
    0
  );

  const defaultInstructions =
    config.instructions?.trim() ||
    `1. This question paper contains ${questions.length} questions in English.
2. For Multiple Choice Questions (MCQ), each correct answer carries +${config.correctMarks} marks and each wrong answer carries -${config.wrongMarks} mark.
3. For Numerical Answer Type (NAT) questions, enter the correct numerical value; there is no negative marking for NAT questions.`;

  const questionsHtml = questions
    .map((q, idx) => {
      const qMarks = Number(q.marksAllotted) > 0 ? Number(q.marksAllotted) : config.correctMarks;
      const negMarks = q.type === 'NAT' ? 0 : config.wrongMarks;
      const bodyHtml = formatRichParagraphs(q.questionText);

      let diagramHtml = '';
      if (q.diagramImageUrl) {
        diagramHtml += `<div class="qp-diagram"><img src="${escapeHtml(q.diagramImageUrl)}" alt="Diagram for Q${idx + 1}" /></div>`;
      }
      if (q.diagramSvg) {
        const cleanSvg = sanitizeSvgMarkup(q.diagramSvg);
        if (cleanSvg) {
          diagramHtml += `<div class="qp-diagram qp-svg">${cleanSvg}</div>`;
        }
      }

      let optionsHtml = '';
      if (q.type === 'MCQ' && q.options.length > 0) {
        const isLongOption = q.options.some(
          (o) => (o.text || '').length > 48 || Boolean(o.imageUrl)
        );
        const gridClass = isLongOption ? 'qp-options-grid-1' : 'qp-options-grid-2';
        const optionItems = q.options
          .map((opt, oIdx) => {
            const label = opt.label || String.fromCharCode(65 + oIdx);
            const optText = formatContent(opt.text || '');
            const optImg = opt.imageUrl
              ? `<div class="qp-opt-img"><img src="${escapeHtml(opt.imageUrl)}" alt="Option ${escapeHtml(label)}" /></div>`
              : '';
            return `<div class="qp-option-item">
              <span class="qp-opt-label">(${escapeHtml(label.toLowerCase())})</span>
              <div class="qp-opt-body">${optText}${optImg}</div>
            </div>`;
          })
          .join('');
        optionsHtml = `<div class="qp-options ${gridClass}">${optionItems}</div>`;
      } else if (q.type === 'NAT') {
        optionsHtml = `<div class="qp-nat-box">Answer (Numerical Value): ________________________</div>`;
      }

      return `<article class="qp-question-block">
        <div class="qp-q-header">
          <span class="qp-q-num">Q.${idx + 1}</span>
          <span class="qp-q-meta">[${escapeHtml(q.type)} &middot; +${qMarks}${negMarks > 0 ? `, -${negMarks}` : ''} Marks${q.exam ? ` &middot; ${escapeHtml(q.exam)}${q.year ? ` ${q.year}` : ''}` : ''}]</span>
        </div>
        <div class="qp-q-content">${bodyHtml}</div>
        ${diagramHtml}
        ${optionsHtml}
      </article>`;
    })
    .join('\n');

  const answerKeyRows = questions
    .map((q, idx) => {
      return `<div class="qp-ans-cell">
        <span class="qp-ans-q">Q.${idx + 1}</span>
        <span class="qp-ans-val">${escapeHtml(q.answerKeyRaw || q.answerKey || 'N/A')}</span>
      </div>`;
    })
    .join('');

  const solutionsHtml = questions
    .map((q, idx) => {
      const solBody = q.solutionText?.trim()
        ? formatRichParagraphs(q.solutionText)
        : '<p class="qp-para"><em>No detailed text solution provided.</em></p>';
      return `<div class="qp-sol-block">
        <div class="qp-sol-head">
          <strong>Q.${idx + 1}</strong> &mdash; Correct Answer: <span class="qp-sol-ans">${escapeHtml(q.answerKeyRaw || q.answerKey || 'N/A')}</span>
          <span class="qp-sol-id">(${escapeHtml(q.uniqueId)})</span>
        </div>
        <div class="qp-sol-body">${solBody}</div>
      </div>`;
    })
    .join('\n');

  const safeTitle = (config.examTitle || 'Advanced_Physics_Question_Paper')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const filename = `${safeTitle || 'Question_Paper'}_QP.html`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(config.examTitle || 'Question Paper')}</title>
  <style>
    ${katexCss}
    @page {
      size: A4 portrait;
      margin: 12mm 12mm 14mm 12mm;
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 0;
      background: #f1f5f9;
      color: #0f172a;
      font-family: "Times New Roman", Times, Georgia, serif;
      font-size: 11pt;
      line-height: 1.48;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .qp-toolbar {
      position: sticky;
      top: 0;
      z-index: 100;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 18px;
      background: #0f172a;
      color: #f8fafc;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      box-shadow: 0 2px 10px rgba(0,0,0,0.18);
    }
    .qp-toolbar-title {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.01em;
    }
    .qp-toolbar-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .qp-btn {
      cursor: pointer;
      border: 1px solid #334155;
      background: #1e293b;
      color: #f8fafc;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      transition: background 0.15s;
    }
    .qp-btn:hover {
      background: #334155;
    }
    .qp-btn-primary {
      background: #2563eb;
      border-color: #2563eb;
    }
    .qp-btn-primary:hover {
      background: #1d4ed8;
    }
    .qp-sheet {
      max-width: 210mm;
      margin: 18px auto;
      background: #ffffff;
      padding: 14mm 14mm;
      box-shadow: 0 4px 20px rgba(15, 23, 42, 0.08);
      border: 1px solid #cbd5e1;
    }
    .qp-header-box {
      border-bottom: 2px solid #000000;
      padding-bottom: 8px;
      margin-bottom: 12px;
      text-align: center;
    }
    .qp-inst {
      font-size: 11pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin: 0 0 3px 0;
    }
    .qp-title {
      font-size: 16pt;
      font-weight: 700;
      margin: 0 0 3px 0;
    }
    .qp-subtitle {
      font-size: 11pt;
      font-style: italic;
      margin: 0 0 8px 0;
    }
    .qp-meta-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 10.5pt;
      font-weight: 700;
      border-top: 1px solid #000000;
      padding-top: 5px;
    }
    .qp-instructions {
      border: 1px solid #334155;
      background: #f8fafc;
      padding: 7px 10px;
      font-size: 9.5pt;
      margin-bottom: 14px;
      white-space: pre-line;
    }
    .qp-instructions-title {
      font-weight: 700;
      text-transform: uppercase;
      font-size: 9pt;
      margin-bottom: 2px;
    }
    .qp-questions-container.cols-2 {
      column-count: 2;
      column-gap: 7mm;
      column-rule: 0.5px solid #94a3b8;
    }
    .qp-questions-container.cols-1 {
      column-count: 1;
    }
    .qp-question-block {
      break-inside: avoid;
      page-break-inside: avoid;
      margin-bottom: 12px;
      padding-bottom: 9px;
      border-bottom: 0.5px dashed #cbd5e1;
    }
    .qp-q-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 3px;
    }
    .qp-q-num {
      font-weight: 700;
      font-size: 11pt;
    }
    .qp-q-meta {
      font-size: 8.5pt;
      color: #334155;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .qp-q-content {
      text-align: justify;
    }
    .qp-para {
      margin: 0 0 5px 0;
    }
    .qp-para:last-child {
      margin-bottom: 0;
    }
    .qp-diagram {
      margin: 6px auto;
      text-align: center;
      max-width: 100%;
    }
    .qp-diagram img, .qp-diagram svg {
      max-width: 100%;
      max-height: 190px;
      height: auto;
      display: inline-block;
    }
    .qp-options {
      margin-top: 6px;
      display: grid;
      gap: 4px 12px;
    }
    .qp-options-grid-2 {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .qp-options-grid-1 {
      grid-template-columns: 1fr;
    }
    .qp-option-item {
      display: flex;
      align-items: flex-start;
      gap: 5px;
      font-size: 10.5pt;
    }
    .qp-opt-label {
      font-weight: 700;
      flex-shrink: 0;
    }
    .qp-opt-body {
      flex: 1;
      min-width: 0;
    }
    .qp-opt-img img {
      max-width: 100%;
      max-height: 110px;
      margin-top: 3px;
    }
    .qp-nat-box {
      margin-top: 6px;
      font-size: 10pt;
      font-weight: 700;
      color: #1e293b;
    }
    .qp-appendix {
      margin-top: 20px;
      padding-top: 12px;
      border-top: 2px solid #000000;
      page-break-before: always;
    }
    .qp-appendix-title {
      font-size: 13pt;
      font-weight: 700;
      text-transform: uppercase;
      margin: 0 0 10px 0;
      text-align: center;
    }
    .qp-ans-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(95px, 1fr));
      gap: 6px;
      margin-bottom: 18px;
    }
    .qp-ans-cell {
      border: 1px solid #64748b;
      padding: 4px 7px;
      display: flex;
      justify-content: space-between;
      font-size: 9.5pt;
    }
    .qp-ans-q {
      font-weight: 700;
    }
    .qp-ans-val {
      font-weight: 700;
      color: #0f172a;
    }
    .qp-sol-block {
      break-inside: avoid;
      page-break-inside: avoid;
      margin-bottom: 10px;
      padding-bottom: 8px;
      border-bottom: 0.5px solid #cbd5e1;
      font-size: 10pt;
    }
    .qp-sol-head {
      margin-bottom: 3px;
    }
    .qp-sol-ans {
      font-weight: 700;
    }
    .qp-sol-id {
      font-size: 8.5pt;
      color: #64748b;
      margin-left: 6px;
      font-family: monospace;
    }
    .hidden-section {
      display: none !important;
    }
    @media print {
      body {
        background: #ffffff;
      }
      .no-print {
        display: none !important;
      }
      .qp-sheet {
        margin: 0;
        padding: 0;
        border: none;
        box-shadow: none;
        max-width: 100%;
      }
    }
  </style>
</head>
<body>
  <div class="qp-toolbar no-print">
    <div class="qp-toolbar-title">${escapeHtml(config.examTitle)} &mdash; Printable Question Paper (${questions.length} Questions)</div>
    <div class="qp-toolbar-actions">
      <button type="button" class="qp-btn" onclick="toggleColumns()">Toggle 1 / 2 Columns</button>
      <button type="button" class="qp-btn" onclick="toggleAppendix()">Toggle Answer Key &amp; Solutions</button>
      <button type="button" class="qp-btn qp-btn-primary" onclick="window.print()">Print / Save as PDF</button>
    </div>
  </div>

  <main class="qp-sheet">
    <header class="qp-header-box">
      ${config.institutionHeading ? `<p class="qp-inst">${escapeHtml(config.institutionHeading)}</p>` : ''}
      <h1 class="qp-title">${escapeHtml(config.examTitle || 'Question Paper')}</h1>
      ${config.subtitle ? `<p class="qp-subtitle">${escapeHtml(config.subtitle)}</p>` : ''}
      <div class="qp-meta-bar">
        <span>Time Allowed: ${config.durationMinutes} Minutes</span>
        <span>Total Questions: ${questions.length}</span>
        <span>Maximum Marks: ${totalMarks}</span>
      </div>
    </header>

    <section class="qp-instructions">
      <div class="qp-instructions-title">General Instructions:</div>
      <div>${escapeHtml(defaultInstructions)}</div>
    </section>

    <section id="qp-questions" class="qp-questions-container cols-${config.columns}">
      ${questionsHtml}
    </section>

    <section id="qp-appendix-section" class="qp-appendix ${config.includeAnswerKey || config.includeSolutions ? '' : 'hidden-section'}">
      <h2 class="qp-appendix-title">Answer Key${config.includeSolutions ? ' & Detailed Solutions' : ''}</h2>
      <div id="qp-ans-key-wrap" class="${config.includeAnswerKey ? '' : 'hidden-section'}">
        <div class="qp-ans-grid">${answerKeyRows}</div>
      </div>
      <div id="qp-solutions-wrap" class="${config.includeSolutions ? '' : 'hidden-section'}">
        ${solutionsHtml}
      </div>
    </section>
  </main>

  <script>
    function toggleColumns() {
      var el = document.getElementById('qp-questions');
      if (!el) return;
      if (el.classList.contains('cols-2')) {
        el.classList.remove('cols-2');
        el.classList.add('cols-1');
      } else {
        el.classList.remove('cols-1');
        el.classList.add('cols-2');
      }
    }
    function toggleAppendix() {
      var sec = document.getElementById('qp-appendix-section');
      var keyWrap = document.getElementById('qp-ans-key-wrap');
      var solWrap = document.getElementById('qp-solutions-wrap');
      if (!sec) return;
      if (sec.classList.contains('hidden-section')) {
        sec.classList.remove('hidden-section');
        if (keyWrap) keyWrap.classList.remove('hidden-section');
        if (solWrap) solWrap.classList.remove('hidden-section');
      } else {
        sec.classList.add('hidden-section');
      }
    }
  </script>
</body>
</html>`;

  return { html, filename };
}

export async function exportQuestionsToPrintableQP(
  questions: QuestionRecord[],
  config: DirectQPExportConfig,
  action: 'download-html' | 'print-pdf'
): Promise<void> {
  const { html, filename } = await buildPrintableQPHtml(questions, config);

  if (action === 'download-html') {
    triggerHtmlDownload(filename, html);
    return;
  }

  try {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => {
          if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        }, 4000);
      }, 350);
    } else {
      triggerHtmlDownload(filename, html);
    }
  } catch {
    triggerHtmlDownload(filename, html);
  }
}

function mapQuestionRecordToCBTQuestion(
  q: QuestionRecord,
  index: number,
  defaultCorrectMarks: number,
  defaultWrongMarks: number
): CBTQuestion {
  const type = q.type === 'NAT' ? 'NAT' : 'MCQ';

  const options: string[] =
    type === 'MCQ'
      ? [0, 1, 2, 3].map((idx) => {
          const opt = q.options[idx];
          if (!opt) return `Option ${String.fromCharCode(65 + idx)}`;
          let text = opt.text || '';
          if (opt.imageUrl) {
            text = `${text} ||IMG:${opt.imageUrl}||`;
          }
          return text;
        })
      : [];

  let correctIndex = 0;
  if (type === 'MCQ') {
    const normKey = (q.answerKey || '').trim().toUpperCase();
    const foundIdx = q.options.findIndex((o) => o.label.trim().toUpperCase() === normKey);
    if (foundIdx >= 0 && foundIdx < 4) {
      correctIndex = foundIdx;
    } else if (['A', 'B', 'C', 'D'].includes(normKey)) {
      correctIndex = normKey.charCodeAt(0) - 65;
    } else if (['1', '2', '3', '4'].includes(normKey)) {
      correctIndex = Number(normKey) - 1;
    }
  }

  let primaryImage = q.diagramImageUrl || '';
  if (!primaryImage && q.diagramSvg) {
    const cleanSvg = sanitizeSvgMarkup(q.diagramSvg) || q.diagramSvg;
    primaryImage = `data:image/svg+xml;utf8,${encodeURIComponent(cleanSvg)}`;
  }

  return {
    id: index + 1,
    type,
    text: q.questionText,
    options,
    correct: correctIndex,
    correctNat: type === 'NAT' ? (q.answerKey || '').trim() : '',
    image: primaryImage,
    table: '',
    marksCorrect: Number(q.marksAllotted) > 0 ? Number(q.marksAllotted) : defaultCorrectMarks,
    marksWrong: type === 'NAT' ? 0 : defaultWrongMarks,
    explanation: q.solutionText || '',
  };
}

export async function exportQuestionsToCBTHTML(
  questions: QuestionRecord[],
  config: DirectCBTExportConfig
): Promise<void> {
  const sectionName = config.sectionTitle || 'Advanced Physics';
  const cbtQuestions = questions.map((q, idx) =>
    mapQuestionRecordToCBTQuestion(q, idx, config.correctMarks, config.wrongMarks)
  );

  const appState: AppState = {
    agencyName: config.agencyHeading || 'National Testing Agency',
    examTitle: config.examTitle || 'Advanced Physics CBT Exam',
    examSubtitle: sectionName,
    duration: Math.max(1, Number(config.durationMinutes) || 60),
    timerMode: 'COUNTDOWN',
    fontName: "'KaTeX_Main', serif",
    previewTableFontSize: 100,
    questionViewMode: 'SINGLE',
    mathMode: 'LATEX',
    renderEngine: 'KATEX_LOCAL',
    rules: [...defaultRules],
    audio: { bg: '', start: '', submit: '' },
    constants: [...defaultConstants],
    sections: [
      {
        name: sectionName,
        marks: config.correctMarks,
        negative: config.wrongMarks,
        maxAttempts: questions.length,
      },
    ],
    questionsBySection: {
      [sectionName]: cbtQuestions,
    },
  };

  const { html, filename } = await compileCBTHTML(appState);
  triggerHtmlDownload(filename, html);
}
