import { useState } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  BookOpen,
  HelpCircle,
  Eye,
  Calculator,
  Atom,
  LayoutGrid,
  Award,
  SlidersHorizontal,
  History,
  Trash2,
  Printer,
  Download,
} from 'lucide-react';

const AI_TXT_EXTRACTION_PROMPT = `You are a precision academic physics extractor for GATE, CSIR-NET, and TIFR exams.
Convert the attached PDF pages or screenshot questions into the exact Plain-Text Question Bank format below.

STRICT RULES:
1. Preserve 100% of the original question text, mathematical equations, and options. Wrap inline math in $...$ and display equations in $$...$$.
2. For Unique ID, follow: EXAM-YEAR00-FIELD-SUB-TYPE-MARKS-SEQ (e.g., GATE-202400-MP-LA-MCQ-010-00001).
3. If a question has a clean 2D schematic/circuit/graph, write a self-contained <svg viewBox="0 0 360 220" ...>...</svg> block inside "Diagram / Image SVG:". If it is a photo/complex figure, write "None (Upload image for this Unique ID in Settings)".
4. Write the "Solution:" in clear, multi-paragraph step-by-step derivations separated by blank lines.
5. Output ONLY the plain-text records below with no extra commentary:

================================================================================
RECORD 001 of 010
================================================================================
Unique ID:          GATE-202400-MP-LA-MCQ-010-00001
Field:              Mathematical Physics
Sub-Field:          LA (Linear Algebra)
Exam:               GATE
Year:               2024
Question Type:      MCQ
Marks Allotted:     1.0 (+1.0 / -0.33)
--------------------------------------------------------------------------------
Question:
<Full question stem with $LaTeX$ math>

Options:
(a) <Option A>
(b) <Option B>
(c) <Option C>
(d) <Option D>

Diagram / Image Description:
<Short description or None>

Diagram / Image SVG:
<Single-line or multi-line <svg>...</svg> or None>

--------------------------------------------------------------------------------
Answer Key:         (a)
Solution:
<Paragraph 1: Core physical principle & governing equation>

<Paragraph 2: Step-by-step substitution and simplification>

<Paragraph 3: Final result matching option (a)>

Hashtags:           #LinearAlgebra #Eigenvalues #GATE2024
================================================================================`;

const AI_SVG_DIAGRAM_PROMPT = `Generate a clean, academic 2D physics SVG diagram (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220">) for the following physics problem:
[PASTE QUESTION STEM HERE]

SVG REQUIREMENTS:
- Use crisp dark strokes (stroke="#1e293b" stroke-width="2") and clear text labels (font-family="serif" font-size="13" fill="#0f172a").
- Include arrowheads via <defs><marker .../></defs> for force vectors, velocity, rays, or current directions.
- Do not use external images, scripts, or CSS classes. Output ONLY the raw <svg>...</svg> code.`;

export function AiAndPlatformGuideSection() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  return (
    <div className="space-y-6">
      {/* Section 1: AI Workflow Guide for Fast PDF-to-Database Extraction */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
              AI Workflow Guide (Fast &amp; 100% Free Question Extraction)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              How to use free ChatGPT, Google Gemini, or Claude to extract GATE, CSIR-NET &amp; TIFR PDFs into this platform.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-700 dark:text-slate-300">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 space-y-1.5">
            <div className="font-extrabold text-slate-900 dark:text-slate-100">
              Step 1: Batch PDF Pages (10–15 Qs)
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Upload 2–4 pages of any GATE/NET/TIFR PDF at a time into free Gemini, ChatGPT, or Claude along with the <strong>.TXT Database Prompt</strong> below. Text and equations are converted to LaTeX automatically without manual cropping.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 space-y-1.5">
            <div className="font-extrabold text-slate-900 dark:text-slate-100">
              Step 2: 2D SVG vs. Photo Diagrams
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              For standard 2D circuits, optics rays, blocks, and graphs, ask the AI to emit inline <code>&lt;svg&gt;</code> code. For complex 3D or photographic figures, crop only that figure and upload it in <strong>Subjects &amp; Database &rarr; Attach Image/GIF by Question ID</strong>.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 space-y-1.5">
            <div className="font-extrabold text-slate-900 dark:text-slate-100">
              Step 3: Upload .TXT Sheet
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Save the AI output as a <code>.txt</code> file and upload it under the <strong>Subjects &amp; Database</strong> tab. The parser automatically categorizes every question by Field, Sub-Field, Exam, Year, and Hashtags.
            </p>
          </div>
        </div>

        {/* Copyable Prompt 1: Full .TXT Sheet Extractor */}
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/30 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-indigo-900 dark:text-indigo-200">
              Prompt 1: PDF / Image to Advanced Physics .TXT Database Sheet
            </span>
            <button
              type="button"
              onClick={() => handleCopy('txt-prompt', AI_TXT_EXTRACTION_PROMPT)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shrink-0"
            >
              {copiedId === 'txt-prompt' ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy AI Prompt</span>
                </>
              )}
            </button>
          </div>
          <pre className="text-[11px] font-mono bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 max-h-40 overflow-y-auto whitespace-pre-wrap text-slate-700 dark:text-slate-300">
            {AI_TXT_EXTRACTION_PROMPT}
          </pre>
        </div>

        {/* Copyable Prompt 2: Precision 2D SVG Diagram Generator */}
        <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/30 p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-blue-900 dark:text-blue-200">
              Prompt 2: Generate Accurate 2D Physics SVG Diagram
            </span>
            <button
              type="button"
              onClick={() => handleCopy('svg-prompt', AI_SVG_DIAGRAM_PROMPT)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors shrink-0"
            >
              {copiedId === 'svg-prompt' ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy SVG Prompt</span>
                </>
              )}
            </button>
          </div>
          <pre className="text-[11px] font-mono bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 max-h-32 overflow-y-auto whitespace-pre-wrap text-slate-700 dark:text-slate-300">
            {AI_SVG_DIAGRAM_PROMPT}
          </pre>
        </div>
      </section>

      {/* Section 2: Minimalist Button & Icon Reference Dictionary */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Platform Button &amp; Icon Dictionary
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Concise reference for every toolbar icon across the Exam Console, Question Bank, QP Maker, and CBT Maker.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <Eye className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100">Eye Button (Right of Question)</span>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                Reveals or copies the question&apos;s Unique Database ID (e.g., <code>TIFR-202000-CM-...</code>) for quick image linking or editing.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100">PYQs Button</span>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                Opens the dedicated GATE, CSIR-NET, and TIFR Previous Year Questions explorer sorted by Year or Sub-Field topic.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <SlidersHorizontal className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100">Custom Test Button</span>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                Configures a selective mock exam filtered by Fields, Sub-Fields, Exam body, Year range, Timer mode, and Marking scheme.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <History className="w-4 h-4 text-slate-700 dark:text-slate-300 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100">History Button</span>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                Displays all past exam attempts with accuracy breakdown, per-question time spent, and Printable Academic PDF export.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <Calculator className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100">Scientific Calculator (Exam Topbar)</span>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                Launches the floating GATE / TCS iON scientific calculator overlay inside the live exam screen.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <Atom className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100">Physics Constants (Exam Topbar)</span>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                Opens the quick-reference modal of fundamental physical constants ($h, c, k_B, \epsilon_0, m_e, e$) configured for the exam.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <LayoutGrid className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100">Palette Toggle</span>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                Shows or hides the 5-state NTA Question Palette (Answered, Not Answered, Not Visited, Marked for Review) in Exam &amp; CBT Maker.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <Trash2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100">7-Day Recycle Bin (QP &amp; CBT Maker)</span>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                Stores any question deleted in QP Maker or CBT Maker for 7 days in local storage so you can restore it with 1 tap or empty manually.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <Printer className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100">Print / PDF &amp; Auto-Fit (QP Maker)</span>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                Auto-Fit dynamically tunes font size and line height to fit 1 A4 sheet; Print / PDF exports a vector-sharp bilingual question paper.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100">Offline Data Button (Settings)</span>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                Pre-parses and stores all 589+ physics questions, SVG diagrams, and Base64 figures in IndexedDB for 100% offline zero-latency access.
              </p>
            </div>
          </div>
        </div>

        {/* Inline CBT Maker Directives Quick Card */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 p-3.5 space-y-1.5 text-xs">
          <div className="flex items-center gap-1.5 font-extrabold text-slate-900 dark:text-slate-100">
            <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>CBT Maker Inline Shorthand Commands</span>
          </div>
          <p className="text-slate-600 dark:text-slate-400">
            Type directly inside any CBT Maker question stem and click outside (blur) to auto-apply:
            <code className="mx-1 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono">
              @marks(+4,-1)
            </code>
            <code className="mx-1 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono">
              @type(NAT)
            </code>
            <code className="mx-1 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono">
              @ans(B)
            </code>
            <code className="mx-1 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono">
              @sol: Derivation...
            </code>
          </p>
        </div>

        {/* Section 3: PDF Tools Suite Reference (100% RAM-Only, Zero Stored Media) */}
        <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 p-3.5 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-extrabold text-slate-900 dark:text-slate-100">
              PDF Tools Suite Reference (12 Subpages · Zero Media Stored)
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
              Volatile RAM Only
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600 dark:text-slate-400">
            <div><strong className="text-slate-900 dark:text-slate-200">Booklet Imposition:</strong> 4n saddle-stitch signature imposition with spine gap, outer margin, fold line &amp; signature headers on A4 Landscape 2-up sheets.</div>
            <div><strong className="text-slate-900 dark:text-slate-200">N-up Sheet Layout:</strong> Places 2-up, 4-up, 6-up, 9-up, or custom rows×cols source pages onto A4/Letter sheets.</div>
            <div><strong className="text-slate-900 dark:text-slate-200">PDF Merge &amp; Split:</strong> Combine multiple PDFs in custom order, or split by ranges (1-3, 5), fixed page intervals, or single extract.</div>
            <div><strong className="text-slate-900 dark:text-slate-200">Rearrange &amp; Compress:</strong> Reorder, duplicate, reverse, or delete pages; repack object streams &amp; strip metadata to shrink file size.</div>
            <div><strong className="text-slate-900 dark:text-slate-200">Add / Remove Watermark:</strong> Source-first watermarks (Text, Custom Image with offline Saved Template cache, or PBKDF2-unlocked Protected Default); Smart Cleaner scans content streams &amp; layers, previews items in Isolated checkerboard or On-Page spotlight mode, and removes selected byte spans cleanly.</div>
            <div><strong className="text-slate-900 dark:text-slate-200">Stamp, Unlock, Image &amp; Invert:</strong> Add vector VERIFIED seals, decrypt password-locked PDFs, render 72–300 DPI PNG/JPEGs, or invert PDF colors for dark-mode reading.</div>
            <div><strong className="text-slate-900 dark:text-slate-200">+RAM &amp; Purge RAM Buttons:</strong> <code>+RAM</code> keeps an output buffer in memory to chain into another PDF tool; <code>Purge RAM</code> zeroes and releases all memory buffers immediately.</div>
            <div className="sm:col-span-2"><strong className="text-slate-900 dark:text-slate-200">Draw.Chat Whiteboard:</strong> Opens the live official <code>draw.chat</code> canvas in a full-viewport workspace with an Info (<code>ⓘ</code>) guide and Triple-Dot (<code>⋮</code>) menu for Home, Reload, Fullscreen, and Theme switching. All Draw.Chat services and intellectual property belong to the Draw.Chat team.</div>
          </div>
        </div>
      </section>
    </div>
  );
}
