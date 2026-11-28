import {
  DecodedUniqueId,
  DuplicateIdConflict,
  FieldNode,
  ParsedPortalBank,
  PortalDefinition,
  PortalStats,
  QuestionOption,
  QuestionRecord,
  QuestionType,
  SubFieldNode,
} from '../types/questionBank';
import {
  normalizeMediaSource,
  resolveOptionImage,
  resolveQuestionDiagramImage,
} from '../data/questionBank/media';

const LETTER_TO_NUM: Record<string, string> = { a: '1', b: '2', c: '3', d: '4' };
const NUM_TO_LETTER: Record<string, string> = { '1': 'a', '2': 'b', '3': 'c', '4': 'd' };

/**
 * Decodes the scalable Unique ID format:
 * {EXAM}-{YYYYMM}-{FIELD}-{SUBFIELD}-{TYPE}-{MARKS3}-{SEQ5}
 */
export function decodeUniqueId(rawId: string): DecodedUniqueId {
  const cleaned = rawId.trim();
  const parts = cleaned.split('-');
  if (parts.length >= 7) {
    const [examCode, yearMonth, fieldCode, subFieldCode, rawType, marksStr, ...rest] = parts;
    const typeCode: QuestionType = rawType.toUpperCase() === 'NAT' ? 'NAT' : 'MCQ';
    const marksTenths = parseInt(marksStr, 10);
    return {
      raw: cleaned,
      examCode: examCode.toUpperCase(),
      yearMonth,
      fieldCode: fieldCode.toUpperCase(),
      subFieldCode: subFieldCode.toUpperCase(),
      typeCode,
      marksTenths: Number.isFinite(marksTenths) ? marksTenths : 35,
      sequence: rest.join('-'),
      isValidFormat: true,
    };
  }

  return {
    raw: cleaned,
    examCode: 'MISC',
    yearMonth: '000000',
    fieldCode: 'GN',
    subFieldCode: 'GEN',
    typeCode: 'MCQ',
    marksTenths: 35,
    sequence: cleaned,
    isValidFormat: false,
  };
}

/**
 * Normalizes synonymous field names across sheets so related sub-fields group cleanly.
 */
function normalizeFieldName(rawField: string, fallbackCode: string): string {
  const cleaned = rawField.trim();
  if (!cleaned) return fallbackCode;
  if (
    /^general aptitude\s*\(geometry\)$/i.test(cleaned) ||
    /^mathematical\s*&\s*spatial reasoning\s*\(geometry\)$/i.test(cleaned)
  ) {
    return 'General Aptitude';
  }
  return cleaned;
}

/**
 * Splits `#Tag One, #Tag Two, #Limits, Continuity and Differentiation, #Tag Three`
 * safely on commas that precede a `#` so tags containing internal commas stay intact.
 */
export function parseHashtagList(rawTagsLine: string): string[] {
  if (!rawTagsLine || !rawTagsLine.trim()) return [];
  const segments = rawTagsLine
    .trim()
    .split(/,\s*(?=#)/g)
    .map((s) => s.replace(/^#+/, '').trim())
    .filter(Boolean);

  const seen = new Set<string>();
  const unique: string[] = [];
  for (const tag of segments) {
    const key = tag.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(tag);
    }
  }
  return unique;
}

/**
 * Aligns an MCQ key token ('a'..'d' or '1'..'4') to match the label style used by options.
 */
function alignMcqToken(token: string, useNumericLabels: boolean): string {
  const low = token.trim().toLowerCase();
  if (useNumericLabels) {
    return LETTER_TO_NUM[low] || low;
  }
  return NUM_TO_LETTER[low] || low;
}

export interface NormalizedAnswerResult {
  answerKey: string;
  acceptedKeys?: string[];
  isDropped?: boolean;
}

/**
 * Parses rich official Answer Key annotations from TIFR / CSIR NET / Demo sheets.
 */
export function normalizeAnswerKeyDetailed(
  rawKey: string,
  type: QuestionType,
  options: QuestionOption[] = [],
  solutionText = ''
): NormalizedAnswerResult {
  const trimmed = rawKey.trim();
  if (!trimmed) {
    return { answerKey: '' };
  }

  if (type === 'NAT') {
    const rangeMatch = trimmed.match(/(-?\d+(?:\.\d+)?)\s*(?:to|[-–])\s*(-?\d+(?:\.\d+)?)/i);
    if (rangeMatch) {
      return { answerKey: `${rangeMatch[1]} to ${rangeMatch[2]}` };
    }
    const numMatch = trimmed.match(/(-?\d+(?:\.\d+)?)/);
    return { answerKey: numMatch ? numMatch[1] : trimmed };
  }

  const useNumericLabels =
    options.length > 0
      ? /^[1-4]$/.test(options[0].label)
      : /^[1-4]\b/.test(trimmed);

  // Officially dropped / None keys
  if (/^(?:none|dropped|bonus)\b/i.test(trimmed) || /^entry\s+none\b/i.test(trimmed)) {
    return { answerKey: 'none', acceptedKeys: [], isDropped: true };
  }

  // Multiple accepted official keys: "1 or 4 (Both accepted by CSIR NET)", "(a) or (b)", "1, 4"
  const multiMatch = trimmed.match(
    /^(?:\()?([a-dA-D1-4])(?:\))?\s*(?:or|\/|and)\s*(?:\()?([a-dA-D1-4])(?:\))?\b/i
  );
  if (multiMatch) {
    const k1 = alignMcqToken(multiMatch[1], useNumericLabels);
    const k2 = alignMcqToken(multiMatch[2], useNumericLabels);
    const accepted = Array.from(new Set([k1, k2]));
    return { answerKey: accepted[0], acceptedKeys: accepted };
  }

  // Standard patterns:
  // 1) "lists A ((a))", "A ((a))", "d ((d))"
  const doubleParen = trimmed.match(/\(\(([a-dA-D1-4])\)\)/);
  if (doubleParen) {
    const k = alignMcqToken(doubleParen[1], useNumericLabels);
    return { answerKey: k, acceptedKeys: [k] };
  }

  // 2) Leading "(a)", "a", "A ($-1$)", "2 *(Source PDF...)*", "1 ($\omega...$)"
  const leading = trimmed.match(/^(?:lists\s+|option\s+)?\(?([a-dA-D1-4])\)?(?:\s|$|[.,;:*\(])/i);
  if (leading) {
    const k = alignMcqToken(leading[1], useNumericLabels);
    return { answerKey: k, acceptedKeys: [k] };
  }

  // 3) Fallback: look for explicit "(a)".."(d)" anywhere in string
  const anyParen = trimmed.match(/\(([a-dA-D])\)/);
  if (anyParen) {
    const k = alignMcqToken(anyParen[1], useNumericLabels);
    return { answerKey: k, acceptedKeys: [k] };
  }

  // 4) Fallback: look for standalone digit 1-4
  const anyDigit = trimmed.match(/\b([1-4])\b/);
  if (anyDigit) {
    const k = alignMcqToken(anyDigit[1], useNumericLabels);
    return { answerKey: k, acceptedKeys: [k] };
  }

  // 5) Fallback: extract verified option from "Option analysis: (a) ... : Correct" in solution
  if (solutionText) {
    const solMatch = solutionText.match(
      /Option\s+analysis:\s*\(?([a-dA-D1-4])\)?[^.;\n]{0,80}?:\s*Correct\b/i
    );
    if (solMatch) {
      const k = alignMcqToken(solMatch[1], useNumericLabels);
      return { answerKey: k, acceptedKeys: [k] };
    }
  }

  return { answerKey: trimmed.toLowerCase() };
}

/**
 * Legacy helper retained for backward compatibility.
 */
export function normalizeAnswerKey(rawKey: string, type: QuestionType): string {
  return normalizeAnswerKeyDetailed(rawKey, type).answerKey;
}

function parseMarksNumber(marksRaw: string, fallbackTenths: number): number {
  const match = marksRaw.match(/(\d+(?:\.\d+)?)/);
  if (match) {
    const parsed = parseFloat(match[1]);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallbackTenths / 10;
}

/**
 * Extracts explicit inline option image annotations such as:
 *   Option Image (a): data:image/png;base64,...
 *   Option Image 1: media:MY_KEY
 */
function extractOptionImageLines(body: string): Record<string, string> {
  const map: Record<string, string> = {};
  const rx = /^Option\s+Image\s+\(?([a-dA-D1-4])\)?:\s*(.+)$/gim;
  let match: RegExpExecArray | null;
  while ((match = rx.exec(body)) !== null) {
    map[match[1].toLowerCase()] = match[2].trim();
  }
  return map;
}

/**
 * Extracts optional `[img:...]` or inline `data:image/...;base64,...` token from option text.
 */
function extractInlineOptionImage(rawText: string): { cleanText: string; explicitRef?: string } {
  const bracketMatch = rawText.match(/\[img:([^\]]+)\]/i);
  if (bracketMatch) {
    return {
      cleanText: rawText.replace(bracketMatch[0], '').trim(),
      explicitRef: bracketMatch[1].trim(),
    };
  }
  const dataUriMatch = rawText.match(/(data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+)/);
  if (dataUriMatch) {
    return {
      cleanText: rawText.replace(dataUriMatch[0], '').trim(),
      explicitRef: dataUriMatch[1].trim(),
    };
  }
  return { cleanText: rawText };
}

function parseQuestionAndOptions(
  block: string,
  portalId: string,
  uniqueId: string,
  type: QuestionType,
  exam: string,
  answerKeyRaw: string,
  optionImageOverrides: Record<string, string>
): { questionText: string; options: QuestionOption[] } {
  const lines = block.replace(/\r\n/g, '\n').split('\n');
  const stemLines: string[] = [];
  const options: QuestionOption[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Match:
    //  - (a) Option text
    //  - 1. Option text
    //  - Option (a): Option text
    //  - Option 1: Option text
    const parenOpt = line.match(/^[-*]?\s*\(([a-dA-D])\)\s+([\s\S]+)$/);
    const numOpt = !parenOpt ? line.match(/^[-*]?\s*([1-4])\.\s+([\s\S]+)$/) : null;
    const namedOpt =
      !parenOpt && !numOpt
        ? line.match(/^[-*]?\s*Option\s+\(?([a-dA-D1-4])\)?\s*[:.-]\s*([\s\S]+)$/i)
        : null;

    const matched = parenOpt || numOpt || namedOpt;
    if (matched) {
      const label = matched[1].toLowerCase();
      const { cleanText, explicitRef } = extractInlineOptionImage(matched[2].trim());
      const resolvedImage = resolveOptionImage(
        portalId,
        uniqueId,
        label,
        explicitRef || optionImageOverrides[label]
      );

      // Deduplicate option labels (e.g. when a sheet lists descriptive options AND stub labels like "Diagram 1" / "A")
      const existingIdx = options.findIndex((o) => o.label === label);
      if (existingIdx !== -1) {
        const existing = options[existingIdx];
        const isStub = /^(?:[a-d1-4]|diagram\s*[1-4]|option\s*[a-d1-4])$/i.test(cleanText);
        if (!isStub && cleanText.length > existing.text.length) {
          existing.text = cleanText;
        }
        if (resolvedImage && !existing.imageUrl) {
          existing.imageUrl = resolvedImage;
        }
      } else {
        options.push({
          label,
          text: cleanText,
          ...(resolvedImage ? { imageUrl: resolvedImage } : {}),
        });
      }
    } else if (options.length > 0) {
      // Continuation line of the previous option
      const { cleanText, explicitRef } = extractInlineOptionImage(line);
      const last = options[options.length - 1];
      if (cleanText) {
        last.text = last.text ? `${last.text}\n${cleanText}` : cleanText;
      }
      if (explicitRef && !last.imageUrl) {
        const resolved = resolveOptionImage(portalId, uniqueId, last.label, explicitRef);
        if (resolved) last.imageUrl = resolved;
      }
    } else {
      stemLines.push(line);
    }
  }

  // If an MCQ has inline graphical options with < 2 bulleted items, synthesize 4 selectable
  // option choices so live exams & review remain 100% interactive (and pick up any base64 images).
  if (type === 'MCQ' && options.length < 2) {
    if (options.length === 1) {
      // Move solitary matched line back into stem so nothing is lost
      stemLines.push(`(${options[0].label}) ${options[0].text}`);
      options.length = 0;
    }
    const useNumeric =
      /csir/i.test(exam) || /^[1-4]\b/.test(answerKeyRaw.trim());
    const labels = useNumeric ? ['1', '2', '3', '4'] : ['a', 'b', 'c', 'd'];
    for (const lbl of labels) {
      const resolvedImage = resolveOptionImage(
        portalId,
        uniqueId,
        lbl,
        optionImageOverrides[lbl]
      );
      options.push({
        label: lbl,
        text: resolvedImage ? '' : `Option (${lbl.toUpperCase()})`,
        ...(resolvedImage ? { imageUrl: resolvedImage } : {}),
      });
    }
  }

  return {
    questionText: stemLines.join('\n').trim(),
    options,
  };
}

/**
 * Parses a single raw data sheet string in the RECORD NNN or RECORD NNN/TOTAL format.
 */
export function parseRawQuestionSheet(
  rawText: string,
  portal: PortalDefinition,
  sourceSheetLabel: string
): QuestionRecord[] {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const recordRegex = /^RECORD\s+(\d+)(?:\/\d+)?\s*$/gm;
  const matches: { index: number; endOfHeader: number; recordNumber: number }[] = [];

  let m: RegExpExecArray | null;
  while ((m = recordRegex.exec(normalized)) !== null) {
    matches.push({
      index: m.index,
      endOfHeader: m.index + m[0].length,
      recordNumber: parseInt(m[1], 10),
    });
  }

  const records: QuestionRecord[] = [];

  for (let i = 0; i < matches.length; i++) {
    const start = matches[i].endOfHeader;
    const end = i + 1 < matches.length ? matches[i + 1].index : normalized.length;
    const body = normalized
      .slice(start, end)
      .replace(/\n[-=]{10,}\s*$/m, '')
      .trim();

    if (!body) continue;

    const getLineField = (label: string): string => {
      const rx = new RegExp(`^${label}:\\s*(.*)$`, 'im');
      const found = body.match(rx);
      return found ? found[1].trim() : '';
    };

    const uniqueId = getLineField('Unique ID');
    if (!uniqueId) continue;

    const decodedId = decodeUniqueId(uniqueId);
    const exam = getLineField('Exam') || decodedId.examCode;
    const yearParsed = parseInt(getLineField('Year'), 10);
    const year = Number.isFinite(yearParsed)
      ? yearParsed
      : parseInt(decodedId.yearMonth.slice(0, 4), 10) || 2026;
    const rawField = getLineField('Field') || decodedId.fieldCode;
    const field = normalizeFieldName(rawField, decodedId.fieldCode);
    const marksLabelRaw = getLineField('Marks Allotted');
    const marksAllotted = parseMarksNumber(marksLabelRaw, decodedId.marksTenths);
    const marksAllottedLabel = marksLabelRaw || `${marksAllotted} Marks`;
    const answerKeyRaw = getLineField('Answer Key');
    const natInputSpec = getLineField('Numerical Value Input Box');
    const tagsLine = getLineField('Sub-Field Tags');
    const tags = parseHashtagList(tagsLine);

    const isNat =
      decodedId.typeCode === 'NAT' ||
      /numerical answer type/i.test(natInputSpec);
    const type: QuestionType = isNat ? 'NAT' : 'MCQ';

    const optionImageOverrides = extractOptionImageLines(body);

    const questionMatch = body.match(
      /^Question:\s*\n([\s\S]*?)(?=\n(?:Option Image\s|Diagram Description:|Diagram SVG:|Diagram Image:|Diagram Base64:|Diagram GIF:|Detailed Solution Description:)|(?![\s\S]))/im
    );
    const questionBlock = questionMatch ? questionMatch[1].trim() : '';
    const { questionText, options } = parseQuestionAndOptions(
      questionBlock,
      portal.id,
      uniqueId,
      type,
      exam,
      answerKeyRaw,
      optionImageOverrides
    );

    const diagramDescMatch = body.match(
      /^Diagram Description:\s*([\s\S]*?)(?=\n(?:Option Image\s|Diagram SVG:|Diagram Image:|Diagram Base64:|Diagram GIF:|Detailed Solution Description:)|(?![\s\S]))/im
    );
    const diagramDescription = diagramDescMatch ? diagramDescMatch[1].trim() : undefined;

    const diagramSvgMatch = body.match(
      /^Diagram SVG:\s*\n?([\s\S]*?)(?=\n(?:Option Image\s|Diagram Image:|Diagram Base64:|Diagram GIF:|Detailed Solution Description:)|(?![\s\S]))/im
    );
    const rawDiagramSvg = diagramSvgMatch ? diagramSvgMatch[1].trim() : undefined;

    // Support Base64 PNG/JPEG/WebP/GIF in Diagram Image / Diagram Base64 / Diagram GIF (single or multi-line)
    // AND also gracefully detect if user pasted Base64 image/GIF directly inside Diagram SVG:
    const diagramImgMatch = body.match(
      /^Diagram\s+(?:Image|Base64|GIF):\s*\n?([\s\S]*?)(?=\n(?:Option Image\s|Diagram SVG:|Detailed Solution Description:)|(?![\s\S]))/im
    );
    let explicitDiagramImg = diagramImgMatch ? diagramImgMatch[1].trim() : undefined;

    let diagramSvg: string | undefined;
    if (rawDiagramSvg) {
      if (/(?:<svg|&lt;svg)/i.test(rawDiagramSvg)) {
        // Keep raw SVG here; sanitized lazily & cached on first render inside QuestionDiagram
        diagramSvg = rawDiagramSvg;
      } else if (!explicitDiagramImg && normalizeMediaSource(rawDiagramSvg)) {
        explicitDiagramImg = rawDiagramSvg;
      }
    }

    const diagramImageUrl = resolveQuestionDiagramImage(portal.id, uniqueId, explicitDiagramImg);

    const solutionMatch = body.match(
      /^Detailed Solution Description:\s*\n?([\s\S]*?)(?![\s\S])/im
    );
    const solutionText = solutionMatch
      ? solutionMatch[1].replace(/\n[-=]{5,}\s*$/, '').trim()
      : '';

    const keyParsed = normalizeAnswerKeyDetailed(answerKeyRaw, type, options, solutionText);

    const subFieldFromMap = portal.subFieldLabels[decodedId.subFieldCode];
    const subFieldFromTag = tags.find(
      (t) => t.toLowerCase() !== field.toLowerCase() && t.toLowerCase() !== 'demo question'
    );
    const subField = subFieldFromMap || subFieldFromTag || decodedId.subFieldCode;

    records.push({
      uniqueId,
      decodedId,
      portalId: portal.id,
      sourceSheet: sourceSheetLabel,
      recordNumber: matches[i].recordNumber,
      exam,
      year,
      field,
      fieldCode: decodedId.fieldCode,
      subField,
      subFieldCode: decodedId.subFieldCode,
      type,
      marksAllotted,
      marksAllottedLabel,
      answerKey: keyParsed.answerKey,
      acceptedKeys: keyParsed.acceptedKeys,
      isDropped: keyParsed.isDropped,
      answerKeyRaw,
      natInputSpec: isNat ? natInputSpec : undefined,
      tags,
      questionText,
      options,
      diagramDescription,
      diagramSvg,
      diagramImageUrl,
      solutionText,
    });
  }

  return records;
}

/**
 * Parses all sheets registered in a portal, detects duplicate Unique IDs immediately,
 * builds an O(1) lookup Map, and constructs the active-only Field -> Sub-Field -> Tags hierarchy.
 */
export function buildParsedPortalBank(portal: PortalDefinition): ParsedPortalBank {
  const questions: QuestionRecord[] = [];
  const questionMap = new Map<string, QuestionRecord>();
  const duplicates: DuplicateIdConflict[] = [];

  for (const sheet of portal.sheets) {
    const parsed = parseRawQuestionSheet(sheet.rawText, portal, sheet.label);
    for (const q of parsed) {
      const existing = questionMap.get(q.uniqueId);
      if (existing) {
        duplicates.push({
          uniqueId: q.uniqueId,
          firstSheet: existing.sourceSheet,
          firstRecordNumber: existing.recordNumber,
          duplicateSheet: q.sourceSheet,
          duplicateRecordNumber: q.recordNumber,
        });
        continue;
      }
      questionMap.set(q.uniqueId, q);
      questions.push(q);
    }
  }

  const fieldAccumulator = new Map<
    string,
    {
      name: string;
      code: string;
      questionCount: number;
      mcqCount: number;
      natCount: number;
      subFields: Map<
        string,
        {
          code: string;
          name: string;
          field: string;
          questionCount: number;
          mcqCount: number;
          natCount: number;
          tags: Map<string, number>;
        }
      >;
    }
  >();

  const examCounts = new Map<string, number>();
  const yearCounts = new Map<number, number>();
  const globalTagCounts = new Map<string, number>();
  let mcqCount = 0;
  let natCount = 0;
  let diagramCount = 0;

  for (const q of questions) {
    if (q.type === 'NAT') natCount++;
    else mcqCount++;
    if (q.diagramSvg || q.diagramImageUrl) diagramCount++;

    examCounts.set(q.exam, (examCounts.get(q.exam) || 0) + 1);
    yearCounts.set(q.year, (yearCounts.get(q.year) || 0) + 1);
    for (const tag of q.tags) {
      globalTagCounts.set(tag, (globalTagCounts.get(tag) || 0) + 1);
    }

    let fieldEntry = fieldAccumulator.get(q.field);
    if (!fieldEntry) {
      fieldEntry = {
        name: q.field,
        code: q.fieldCode,
        questionCount: 0,
        mcqCount: 0,
        natCount: 0,
        subFields: new Map(),
      };
      fieldAccumulator.set(q.field, fieldEntry);
    }
    fieldEntry.questionCount++;
    if (q.type === 'NAT') fieldEntry.natCount++;
    else fieldEntry.mcqCount++;

    const sfKey = `${q.subFieldCode}::${q.subField}`;
    let sfEntry = fieldEntry.subFields.get(sfKey);
    if (!sfEntry) {
      sfEntry = {
        code: q.subFieldCode,
        name: q.subField,
        field: q.field,
        questionCount: 0,
        mcqCount: 0,
        natCount: 0,
        tags: new Map(),
      };
      fieldEntry.subFields.set(sfKey, sfEntry);
    }
    sfEntry.questionCount++;
    if (q.type === 'NAT') sfEntry.natCount++;
    else sfEntry.mcqCount++;

    for (const tag of q.tags) {
      sfEntry.tags.set(tag, (sfEntry.tags.get(tag) || 0) + 1);
    }
  }

  const fields: FieldNode[] = Array.from(fieldAccumulator.values())
    .sort((a, b) => b.questionCount - a.questionCount || a.name.localeCompare(b.name))
    .map((f) => {
      const subFields: SubFieldNode[] = Array.from(f.subFields.values())
        .sort((a, b) => b.questionCount - a.questionCount || a.name.localeCompare(b.name))
        .map((sf) => ({
          code: sf.code,
          name: sf.name,
          field: sf.field,
          questionCount: sf.questionCount,
          mcqCount: sf.mcqCount,
          natCount: sf.natCount,
          tags: Array.from(sf.tags.entries())
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
        }));

      return {
        name: f.name,
        code: f.code,
        questionCount: f.questionCount,
        mcqCount: f.mcqCount,
        natCount: f.natCount,
        subFields,
      };
    });

  const subFieldCount = fields.reduce((acc, f) => acc + f.subFields.length, 0);

  const stats: PortalStats = {
    totalQuestions: questions.length,
    fieldCount: fields.length,
    subFieldCount,
    mcqCount,
    natCount,
    diagramCount,
    exams: Array.from(examCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    years: Array.from(yearCounts.entries())
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => b.year - a.year),
    topTags: Array.from(globalTagCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  };

  if (duplicates.length > 0 && typeof console !== 'undefined') {
    console.error('[QuestionBank] Duplicate Unique IDs detected:', duplicates);
  }

  return {
    portal,
    questions,
    questionMap,
    fields,
    stats,
    duplicates,
  };
}
