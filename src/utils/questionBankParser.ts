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
import { sanitizeSvgMarkup } from './svgSanitizer';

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

  // Deduplicate case-insensitively while preserving order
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
 * Normalizes answer keys like "(b)" -> "b" for MCQ, or trims numeric strings for NAT.
 */
export function normalizeAnswerKey(rawKey: string, type: QuestionType): string {
  const trimmed = rawKey.trim();
  if (type === 'MCQ') {
    const match = trimmed.match(/\(?([a-dA-D])\)?/);
    return match ? match[1].toLowerCase() : trimmed.toLowerCase();
  }
  return trimmed;
}

function parseMarksNumber(marksRaw: string, fallbackTenths: number): number {
  const match = marksRaw.match(/(\d+(?:\.\d+)?)/);
  if (match) {
    const parsed = parseFloat(match[1]);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallbackTenths / 10;
}

function parseQuestionAndOptions(block: string): { questionText: string; options: QuestionOption[] } {
  const lines = block.replace(/\r\n/g, '\n').split('\n');
  const stemLines: string[] = [];
  const options: QuestionOption[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const optMatch = line.match(/^[-*]?\s*\(([a-dA-D])\)\s+([\s\S]+)$/);
    if (optMatch) {
      options.push({
        label: optMatch[1].toLowerCase(),
        text: optMatch[2].trim(),
      });
    } else if (options.length > 0) {
      // Continuation line of the previous option
      options[options.length - 1].text += '\n' + line;
    } else {
      stemLines.push(line);
    }
  }

  return {
    questionText: stemLines.join('\n').trim(),
    options,
  };
}

/**
 * Parses a single raw data sheet string in the RECORD NNN/TOTAL format.
 */
export function parseRawQuestionSheet(
  rawText: string,
  portal: PortalDefinition,
  sourceSheetLabel: string
): QuestionRecord[] {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const recordRegex = /^RECORD\s+(\d+)\/\d+\s*$/gm;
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
      .replace(/\n-{10,}\s*$/m, '')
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
    const field = getLineField('Field') || decodedId.fieldCode;
    const marksLabelRaw = getLineField('Marks Allotted');
    const marksAllotted = parseMarksNumber(marksLabelRaw, decodedId.marksTenths);
    const marksAllottedLabel = marksLabelRaw || `${marksAllotted} Marks`;
    const answerKeyRaw = getLineField('Answer Key');
    const natInputSpec = getLineField('Numerical Value Input Box');
    const tagsLine = getLineField('Sub-Field Tags');
    const tags = parseHashtagList(tagsLine);

    // Determine Question Type (ID code + NAT input box check)
    const isNat =
      decodedId.typeCode === 'NAT' ||
      /numerical answer type/i.test(natInputSpec);
    const type: QuestionType = isNat ? 'NAT' : 'MCQ';
    const answerKey = normalizeAnswerKey(answerKeyRaw, type);

    // Extract multi-line sections cleanly (use (?![\s\S]) for true end-of-string under /m flag)
    const questionMatch = body.match(
      /^Question:\s*\n([\s\S]*?)(?=\n(?:Diagram Description:|Diagram SVG:|Diagram Image:|Detailed Solution Description:)|(?![\s\S]))/im
    );
    const questionBlock = questionMatch ? questionMatch[1].trim() : '';
    const { questionText, options } = parseQuestionAndOptions(questionBlock);

    const diagramDescMatch = body.match(
      /^Diagram Description:\s*([\s\S]*?)(?=\n(?:Diagram SVG:|Diagram Image:|Detailed Solution Description:)|(?![\s\S]))/im
    );
    const diagramDescription = diagramDescMatch ? diagramDescMatch[1].trim() : undefined;

    const diagramSvgMatch = body.match(
      /^Diagram SVG:\s*\n?([\s\S]*?)(?=\n(?:Diagram Image:|Detailed Solution Description:)|(?![\s\S]))/im
    );
    const rawDiagramSvg = diagramSvgMatch ? diagramSvgMatch[1].trim() : undefined;
    const diagramSvg = rawDiagramSvg ? sanitizeSvgMarkup(rawDiagramSvg) : undefined;

    const diagramImgMatch = body.match(/^Diagram Image:\s*(.+)$/im);
    const diagramImageUrl = diagramImgMatch ? diagramImgMatch[1].trim() : undefined;

    const solutionMatch = body.match(
      /^Detailed Solution Description:\s*\n?([\s\S]*?)(?![\s\S])/im
    );
    const solutionText = solutionMatch
      ? solutionMatch[1].replace(/\n-{5,}\s*$/, '').trim()
      : '';

    // Resolve human-readable Sub-Field name from portal code map or primary tag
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
      answerKey,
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
        // Preserve first occurrence in index so duplicate IDs never silently corrupt lookups
        continue;
      }
      questionMap.set(q.uniqueId, q);
      questions.push(q);
    }
  }

  // Active-only Field -> Sub-Field -> Hashtag counts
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
