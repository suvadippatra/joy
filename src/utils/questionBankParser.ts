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
  SheetSource,
  SubFieldNode,
} from '../types/questionBank';
import {
  normalizeMediaSource,
  resolveOptionImage,
  resolveQuestionDiagramImage,
} from '../data/questionBank/media';
import { buildQuestionSearchIndex } from './questionBankSearch';
import { CustomQuestionMediaMap } from './questionBankStorage';

const LETTER_TO_NUM: Record<string, string> = { a: '1', b: '2', c: '3', d: '4' };
const NUM_TO_LETTER: Record<string, string> = { '1': 'a', '2': 'b', '3': 'c', '4': 'd' };

const EXAM_CODE_MAP: Record<string, string> = {
  TIFR: 'TIFR',
  CSIR: 'CSIR NET',
  NET: 'CSIR NET',
  CSIRNET: 'CSIR NET',
  GATE: 'GATE',
  JEST: 'JEST',
  JAM: 'IIT JAM',
  IITJAM: 'IIT JAM',
  BARC: 'BARC',
  DEMO: 'Demo question',
};

const FIELD_CODE_MAP: Record<string, string> = {
  MP: 'Mathematical Physics',
  CM: 'Classical Mechanics',
  QM: 'Quantum Mechanics',
  EM: 'Electromagnetism',
  ED: 'Electromagnetism',
  SM: 'Statistical Mechanics',
  TM: 'Thermodynamics & Statistical Physics',
  TH: 'Thermodynamics & Statistical Physics',
  NP: 'Nuclear & Particle Physics',
  SS: 'Condensed Matter Physics',
  CMT: 'Condensed Matter Physics',
  AT: 'Atomic & Molecular Physics',
  AM: 'Atomic & Molecular Physics',
  EL: 'Electronics',
  OP: 'Optics & Photonics',
  GA: 'General Aptitude',
  PH: 'General Physics',
};

const FIELD_KEYWORD_RULES: Array<{ field: string; code: string; rx: RegExp }> = [
  {
    field: 'Quantum Mechanics',
    code: 'QM',
    rx: /\b(?:schr[oö]dinger|wave\s*function|hilbert\s*space|commutator|eigenstate|perturbation|wkb|variational|1d\s*box|infinite\s*well|harmonic\s*oscillator\s*ladder|pauli\s*matri|spin-1\/2|clebsch|bra-ket|heisenberg\s*uncertainty|hydrogen\s*atom|tunneling|dirac\s*equation)\b/i,
  },
  {
    field: 'Electromagnetism',
    code: 'EM',
    rx: /\b(?:maxwell|poynting|biot-savart|ampere|gauss['’]s?\s*law|faraday|waveguide|electromagnetic\s*wave|dielectric|magnetic\s*dipole|vector\s*potential|lorentz\s*force|multipole|electrostatic|magnetostatic|brewing|brewster|fresnel)\b/i,
  },
  {
    field: 'Statistical Mechanics',
    code: 'SM',
    rx: /\b(?:partition\s*function|boltzmann|fermi-dirac|bose-einstein|canonical\s*ensemble|grand\s*canonical|ising\s*model|chemical\s*potential|entropy|carnot|helmholtz|gibbs\s*free\s*energy|maxwell\s*relation|blackbody|planck\s*distribution|specific\s*heat\s*of\s*gas)\b/i,
  },
  {
    field: 'Condensed Matter Physics',
    code: 'SS',
    rx: /\b(?:brillouin\s*zone|bloch|phonon|superconduct|reciprocal\s*lattice|bragg|crystal\s*structure|band\s*gap|hall\s*effect|debye\s*temperature|fermi\s*surface|fcc|bcc|miller\s*indices|x-ray\s*diffraction)\b/i,
  },
  {
    field: 'Nuclear & Particle Physics',
    code: 'NP',
    rx: /\b(?:q-value|isospin|quark|lepton|baryon|meson|strangeness|shell\s*model|liquid\s*drop|semi-empirical|beta\s*decay|alpha\s*decay|feynman|parity\s*violation|cross\s*section|binding\s*energy\s*per\s*nucleon)\b/i,
  },
  {
    field: 'Atomic & Molecular Physics',
    code: 'AT',
    rx: /\b(?:zeeman|stark\s*effect|raman\s*spectroscop|hyperfine|fine\s*structure|spin-orbit|ls\s*coupling|jj\s*coupling|rotational\s*spectr|vibrational\s*spectr|laser|einstein\s*a\s*and\s*b|franck-condon|term\s*symbol)\b/i,
  },
  {
    field: 'Electronics',
    code: 'EL',
    rx: /\b(?:op-amp|operational\s*amplifier|transistor|bjt|mosfet|jfet|flip-flop|boolean|karnaugh|logic\s*gate|zener|rectifier|schmitt\s*trigger|555\s*timer|multiplexer|adc|dac)\b/i,
  },
  {
    field: 'Classical Mechanics',
    code: 'CM',
    rx: /\b(?:lagrangian|hamiltonian|poisson\s*bracket|canonical\s*transformation|normal\s*mode|kepler|central\s*force|coriolis|moment\s*of\s*inertia|rigid\s*body|lorentz\s*transformation|special\s*relativity|four-vector|proper\s*time|drag\s*force|pendulum)\b/i,
  },
  {
    field: 'Mathematical Physics',
    code: 'MP',
    rx: /\b(?:residue|contour\s*integral|cauchy-riemann|fourier\s*transform|fourier\s*series|laplace\s*transform|dirac\s*delta|gamma\s*function|beta\s*function|green['’]s?\s*function|legendre|bessel|hermite|eigenvalue|eigenvector|differential\s*equation|taylor\s*series|laurent\s*series|group\s*theory|tensor)\b/i,
  },
];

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
 * Normalizes exam names cleanly across sheets so CSIR NET / TIFR / GATE / JEST / IIT JAM
 * auto-categorize consistently into the Exam PYQ explorer.
 */
function normalizeExamName(rawExam: string, examCode: string): string {
  const cleaned = rawExam.trim();
  if (!cleaned) {
    return EXAM_CODE_MAP[examCode.toUpperCase()] || examCode || 'General';
  }
  if (/^csir[\s-]*net(?:\s+physics)?$/i.test(cleaned)) return 'CSIR NET';
  if (/^tifr(?:\s*gs|\s+physics)?$/i.test(cleaned)) return 'TIFR';
  if (/^gate(?:\s+physics|\s+ph)?$/i.test(cleaned)) return 'GATE';
  if (/^jest(?:\s+physics)?$/i.test(cleaned)) return 'JEST';
  if (/^(?:iit[\s-]*)?jam(?:\s+physics)?$/i.test(cleaned)) return 'IIT JAM';
  if (/^demo(?:\s+question)?$/i.test(cleaned)) return 'Demo question';
  return cleaned;
}

/**
 * Auto-categorizes a question's Physics Field using explicit `Field:` header first,
 * then Unique ID field code (`MP`, `CM`, `QM`, `EM`, `SM`, etc.), and finally
 * deterministic keyword/tag inference if the field line is missing or generic.
 */
function normalizeFieldName(
  rawField: string,
  fallbackCode: string,
  tags: string[],
  questionText: string
): { field: string; fieldCode: string } {
  const cleaned = rawField.trim();
  const upperCode = fallbackCode.toUpperCase();

  if (cleaned) {
    if (
      /^general aptitude\s*\(geometry\)$/i.test(cleaned) ||
      /^mathematical\s*&\s*spatial reasoning\s*\(geometry\)$/i.test(cleaned)
    ) {
      return { field: 'General Aptitude', fieldCode: upperCode || 'GA' };
    }
    if (/^electrodynamics$|^electromagnetism\s*&\s*optics$/i.test(cleaned)) {
      return { field: 'Electromagnetism', fieldCode: upperCode || 'EM' };
    }
    if (/^solid\s*state\s*physics$/i.test(cleaned)) {
      return { field: 'Condensed Matter Physics', fieldCode: upperCode || 'SS' };
    }
    // If rawField is just a 2-3 char code like "QM" or "EM", expand it
    const expanded = FIELD_CODE_MAP[cleaned.toUpperCase()];
    if (expanded) {
      return { field: expanded, fieldCode: cleaned.toUpperCase() };
    }
    return { field: cleaned, fieldCode: upperCode || 'GN' };
  }

  // Try Unique ID field code map
  if (FIELD_CODE_MAP[upperCode]) {
    return { field: FIELD_CODE_MAP[upperCode], fieldCode: upperCode };
  }

  // Deterministic keyword auto-categorizer fallback on tags + stem
  const probe = `${tags.join(' ')} ${questionText}`;
  for (const rule of FIELD_KEYWORD_RULES) {
    if (rule.rx.test(probe)) {
      return { field: rule.field, fieldCode: upperCode && upperCode !== 'GN' ? upperCode : rule.code };
    }
  }

  return { field: upperCode || 'General Physics', fieldCode: upperCode || 'GN' };
}

const TAG_ACRONYMS: Record<string, string> = {
  qm: 'QM',
  em: 'EM',
  cm: 'CM',
  mp: 'MP',
  sm: 'SM',
  tifr: 'TIFR',
  gs: 'GS',
  csir: 'CSIR',
  net: 'NET',
  ugc: 'UGC',
  gate: 'GATE',
  jest: 'JEST',
  iit: 'IIT',
  jam: 'JAM',
  barc: 'BARC',
  pyq: 'PYQ',
  mcq: 'MCQ',
  nat: 'NAT',
  '1d': '1D',
  '2d': '2D',
  '3d': '3D',
  '4d': '4D',
  wkb: 'WKB',
  bch: 'BCH',
  ode: 'ODE',
  pde: 'PDE',
  rc: 'RC',
  rl: 'RL',
  lc: 'LC',
  rlc: 'RLC',
  si: 'SI',
  cgs: 'CGS',
  l2: 'L2',
  qho: 'QHO',
  sho: 'SHO',
  shm: 'SHM',
  bec: 'BEC',
  bcs: 'BCS',
  uv: 'UV',
  ir: 'IR',
  dc: 'DC',
  ac: 'AC',
  emf: 'EMF',
  rms: 'RMS',
  fwhm: 'FWHM',
  opamp: 'Op-Amp',
  mosfet: 'MOSFET',
  bjt: 'BJT',
  jfet: 'JFET',
};

const TAG_LOWER_WORDS = new Set([
  'of',
  'in',
  'on',
  'at',
  'to',
  'for',
  'and',
  'or',
  'by',
  'with',
  'from',
  'as',
  'vs',
  'per',
]);

/**
 * Formats snake_case hashtag tokens (e.g. `quantum_mechanics`, `3d_infinite_box`, `tifr_gs`)
 * into clean human-readable labels while leaving already-formatted human tags untouched.
 */
function formatHashtagToken(rawTag: string): string {
  const cleaned = rawTag.replace(/^#+/, '').trim().replace(/,+$/, '').trim();
  if (!cleaned) return '';

  // Only transform snake_case tags (contain underscores and no spaces) or all-lowercase single-word acronyms
  if (cleaned.includes('_') && !cleaned.includes(' ')) {
    const words = cleaned.split('_').filter(Boolean);
    return words
      .map((w, idx) => {
        const low = w.toLowerCase();
        if (TAG_ACRONYMS[low]) return TAG_ACRONYMS[low];
        if (/^\d+[dD]$/.test(w)) return w.toUpperCase();
        if (idx > 0 && TAG_LOWER_WORDS.has(low)) return low;
        return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
      })
      .join(' ');
  }

  const singleLow = cleaned.toLowerCase();
  if (!cleaned.includes(' ') && cleaned === singleLow) {
    if (TAG_ACRONYMS[singleLow]) return TAG_ACRONYMS[singleLow];
    if (/^\d+[dD]$/.test(cleaned)) return cleaned.toUpperCase();
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  return cleaned;
}

/**
 * Extracts `CODE = Full Name` mappings from the header specification of any `.txt` sheet
 * (e.g. `- SUBFIELD: 3-char sub-field code (BQM = Basic Quantum Mechanics, ELS = Electrostatics, CAP = Capacitors)`
 * and `- FIELD: 2-char subject code (QM = Quantum Mechanics, EM = Electromagnetism)`).
 */
export function extractSheetHeaderCodeMaps(rawText: string): {
  fieldMap: Record<string, string>;
  subFieldMap: Record<string, string>;
} {
  const fieldMap: Record<string, string> = {};
  const subFieldMap: Record<string, string> = {};
  const headerSlice = rawText.slice(0, 4000);

  const parseMappingList = (insideParens: string, target: Record<string, string>) => {
    const pairRx = /\b([A-Z]{2,5})\s*=\s*([^,;\n)]+)/g;
    let m: RegExpExecArray | null;
    while ((m = pairRx.exec(insideParens)) !== null) {
      const code = m[1].trim().toUpperCase();
      const label = m[2].trim();
      if (code && label) {
        target[code] = label;
      }
    }
  };

  const fieldLineMatch = headerSlice.match(/^\s*[-*]?\s*FIELD\s*:[^\n(]*\(([^)]+)\)/im);
  if (fieldLineMatch) {
    parseMappingList(fieldLineMatch[1], fieldMap);
  }

  const subFieldLineMatch = headerSlice.match(/^\s*[-*]?\s*SUB[-_ ]?FIELD\s*:[^\n(]*\(([^)]+)\)/im);
  if (subFieldLineMatch) {
    parseMappingList(subFieldLineMatch[1], subFieldMap);
  }

  return { fieldMap, subFieldMap };
}

/**
 * Splits both comma-separated (`#Tag One, #Tag Two, #Limits, Continuity and Differentiation`)
 * AND space-separated (`#quantum_mechanics #3d_infinite_box #tifr_gs #basic_qm`) hashtag lists.
 * Because the split uses positive lookahead `(?=#)`, multi-word tags with internal spaces or commas stay 100% intact.
 */
export function parseHashtagList(rawTagsLine: string): string[] {
  if (!rawTagsLine || !rawTagsLine.trim()) return [];
  const segments = rawTagsLine
    .trim()
    .split(/(?:,\s*|\s+)(?=#)/g)
    .map((s) => formatHashtagToken(s))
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
    if (numMatch) {
      let numStr = numMatch[1];
      // Normalize leading-zero integer codes like "000" -> "0"
      if (/^-?0+\d+$/.test(numStr) && !numStr.includes('.')) {
        const parsedInt = parseInt(numStr, 10);
        if (Number.isFinite(parsedInt)) numStr = String(parsedInt);
      }
      return { answerKey: numStr };
    }
    return { answerKey: trimmed };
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
 * Extracts explicit inline option image/GIF annotations such as:
 *   Option Image (a): data:image/png;base64,...
 *   Option GIF (b): data:image/gif;base64,...
 *   Option Image 1: media:MY_KEY
 */
function extractOptionImageLines(body: string): Record<string, string> {
  const map: Record<string, string> = {};
  const rx = /^Option\s+(?:Image|Base64|GIF)\s+\(?([a-dA-D1-4])\)?:\s*(.+)$/gim;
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
  optionImageOverrides: Record<string, string>,
  customMediaMap?: CustomQuestionMediaMap
): { questionText: string; options: QuestionOption[] } {
  const lines = block.replace(/\r\n/g, '\n').split('\n');
  const stemLines: string[] = [];
  const options: QuestionOption[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const parenOpt = line.match(/^[-*]?\s*\(([a-dA-D])\)(?:\s+([\s\S]*))?$/);
    const numOpt = !parenOpt ? line.match(/^[-*]?\s*([1-4])\.(?:\s+([\s\S]*))?$/) : null;
    const namedOpt =
      !parenOpt && !numOpt
        ? line.match(/^[-*]?\s*Option\s+\(?([a-dA-D1-4])\)?\s*[:.-]\s*([\s\S]*)$/i)
        : null;

    const matched = parenOpt || numOpt || namedOpt;
    if (matched) {
      const label = matched[1].toLowerCase();
      const rawOptBody = (matched[2] ?? '').trim();
      const { cleanText, explicitRef } = extractInlineOptionImage(rawOptBody);
      const resolvedImage = resolveOptionImage(
        portalId,
        uniqueId,
        label,
        explicitRef || optionImageOverrides[label],
        customMediaMap
      );
      const displayText =
        cleanText || (resolvedImage ? '' : `Option (${label.toUpperCase()})`);

      const existingIdx = options.findIndex((o) => o.label === label);
      if (existingIdx !== -1) {
        const existing = options[existingIdx];
        const isStub = /^(?:[a-d1-4]|diagram\s*[1-4]|option\s*\(?[a-d1-4]\)?)$/i.test(displayText);
        if (!isStub && displayText.length > existing.text.length) {
          existing.text = displayText;
        }
        if (resolvedImage && !existing.imageUrl) {
          existing.imageUrl = resolvedImage;
        }
      } else {
        options.push({
          label,
          text: displayText,
          ...(resolvedImage ? { imageUrl: resolvedImage } : {}),
        });
      }
    } else if (options.length > 0) {
      const { cleanText, explicitRef } = extractInlineOptionImage(line);
      const last = options[options.length - 1];
      if (cleanText) {
        last.text = last.text ? `${last.text}\n${cleanText}` : cleanText;
      }
      if (explicitRef && !last.imageUrl) {
        const resolved = resolveOptionImage(
          portalId,
          uniqueId,
          last.label,
          explicitRef,
          customMediaMap
        );
        if (resolved) last.imageUrl = resolved;
      }
    } else {
      stemLines.push(line);
    }
  }

  if (type === 'MCQ' && options.length < 2) {
    if (options.length === 1) {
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
        optionImageOverrides[lbl],
        customMediaMap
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
 * Splits a raw `.txt` question database into record blocks.
 * Supports standard `RECORD NNN` / `RECORD NNN/TOTAL` headers AND gracefully falls back
 * to splitting on `Unique ID:` lines if an uploaded `.txt` sheet omits `RECORD` dividers.
 * Never drops or alters question or solution text.
 */
function splitRawSheetBlocks(
  normalized: string
): Array<{ body: string; recordNumber: number }> {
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

  if (matches.length > 0) {
    const blocks: Array<{ body: string; recordNumber: number }> = [];
    for (let i = 0; i < matches.length; i++) {
      const start = matches[i].endOfHeader;
      const end = i + 1 < matches.length ? matches[i + 1].index : normalized.length;
      const body = normalized
        .slice(start, end)
        .replace(/\n[-=]{10,}\s*$/m, '')
        .trim();
      if (body) {
        blocks.push({ body, recordNumber: matches[i].recordNumber });
      }
    }
    return blocks;
  }

  // Fallback: split directly on `Unique ID:` lines for headerless `.txt` sheets
  const idRegex = /^Unique ID:\s*.+$/gim;
  const idPositions: number[] = [];
  while ((m = idRegex.exec(normalized)) !== null) {
    idPositions.push(m.index);
  }

  const fallbackBlocks: Array<{ body: string; recordNumber: number }> = [];
  for (let i = 0; i < idPositions.length; i++) {
    const start = idPositions[i];
    const end = i + 1 < idPositions.length ? idPositions[i + 1] : normalized.length;
    const body = normalized
      .slice(start, end)
      .replace(/\n[-=]{10,}\s*$/m, '')
      .trim();
    if (body) {
      fallbackBlocks.push({ body, recordNumber: i + 1 });
    }
  }
  return fallbackBlocks;
}

/**
 * Parses a single raw `.txt` data sheet string verbatim without removing or modifying
 * any question text, options, or solutions, while running automatic Exam/Field/Sub-Field categorization.
 */
export function parseRawQuestionSheet(
  rawText: string,
  portal: PortalDefinition,
  sourceSheetLabel: string,
  customMediaMap?: CustomQuestionMediaMap
): QuestionRecord[] {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const headerCodeMaps = extractSheetHeaderCodeMaps(normalized);
  const blocks = splitRawSheetBlocks(normalized);
  const records: QuestionRecord[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const { body, recordNumber } = blocks[i];

    const getLineField = (label: string): string => {
      const rx = new RegExp(`^${label}:\\s*(.*)$`, 'im');
      const found = body.match(rx);
      return found ? found[1].trim() : '';
    };

    const uniqueId = getLineField('Unique ID');
    if (!uniqueId) continue;

    const decodedId = decodeUniqueId(uniqueId);
    const exam = normalizeExamName(getLineField('Exam'), decodedId.examCode);
    const yearParsed = parseInt(getLineField('Year'), 10);
    const year = Number.isFinite(yearParsed)
      ? yearParsed
      : parseInt(decodedId.yearMonth.slice(0, 4), 10) || 2026;
    const marksLabelRaw = getLineField('Marks Allotted');
    const marksAllotted = parseMarksNumber(marksLabelRaw, decodedId.marksTenths);
    const marksAllottedLabel = marksLabelRaw || `${marksAllotted} Marks`;
    const answerKeyRaw = getLineField('Answer Key');
    const natInputSpec = getLineField('Numerical Value Input Box');
    const tagsLine = getLineField('Sub-Field Tags');
    const rawTags = parseHashtagList(tagsLine);

    const isNat =
      decodedId.typeCode === 'NAT' ||
      /numerical answer type/i.test(natInputSpec);
    const type: QuestionType = isNat ? 'NAT' : 'MCQ';

    const optionImageOverrides = extractOptionImageLines(body);

    const questionMatch = body.match(
      /^Question:\s*\n?([\s\S]*?)(?=\n(?:Option\s+(?:Image|Base64|GIF)\s|Diagram Description:|Diagram SVG:|Diagram Image:|Diagram Base64:|Diagram GIF:|Detailed Solution Description:)|(?![\s\S]))/im
    );
    const questionBlock = questionMatch ? questionMatch[1].trim() : '';
    const { questionText, options } = parseQuestionAndOptions(
      questionBlock,
      portal.id,
      uniqueId,
      type,
      exam,
      answerKeyRaw,
      optionImageOverrides,
      customMediaMap
    );

    const rawFieldHeader =
      getLineField('Field') || headerCodeMaps.fieldMap[decodedId.fieldCode] || '';
    const { field, fieldCode } = normalizeFieldName(
      rawFieldHeader,
      decodedId.fieldCode,
      rawTags,
      questionText
    );

    const diagramDescMatch = body.match(
      /^Diagram Description:\s*([\s\S]*?)(?=\n(?:Option\s+(?:Image|Base64|GIF)\s|Diagram SVG:|Diagram Image:|Diagram Base64:|Diagram GIF:|Detailed Solution Description:)|(?![\s\S]))/im
    );
    const diagramDescription = diagramDescMatch ? diagramDescMatch[1].trim() : undefined;

    const diagramSvgMatch = body.match(
      /^Diagram SVG:\s*\n?([\s\S]*?)(?=\n(?:Option\s+(?:Image|Base64|GIF)\s|Diagram Image:|Diagram Base64:|Diagram GIF:|Detailed Solution Description:)|(?![\s\S]))/im
    );
    const rawDiagramSvg = diagramSvgMatch ? diagramSvgMatch[1].trim() : undefined;

    const diagramImgMatch = body.match(
      /^Diagram\s+(?:Image|Base64|GIF):\s*\n?([\s\S]*?)(?=\n(?:Option\s+(?:Image|Base64|GIF)\s|Diagram SVG:|Detailed Solution Description:)|(?![\s\S]))/im
    );
    let explicitDiagramImg = diagramImgMatch ? diagramImgMatch[1].trim() : undefined;

    let diagramSvg: string | undefined;
    if (rawDiagramSvg) {
      if (/(?:<svg|&lt;svg)/i.test(rawDiagramSvg)) {
        diagramSvg = rawDiagramSvg;
      } else if (!explicitDiagramImg && normalizeMediaSource(rawDiagramSvg)) {
        explicitDiagramImg = rawDiagramSvg;
      }
    }

    const diagramImageUrl = resolveQuestionDiagramImage(
      portal.id,
      uniqueId,
      explicitDiagramImg,
      customMediaMap
    );

    const solutionMatch = body.match(
      /^Detailed Solution Description:\s*\n?([\s\S]*?)(?![\s\S])/im
    );
    const solutionText = solutionMatch
      ? solutionMatch[1].replace(/\n[-=]{5,}\s*$/, '').trim()
      : '';

    const keyParsed = normalizeAnswerKeyDetailed(answerKeyRaw, type, options, solutionText);

    const explicitSubFieldHeader = getLineField('Sub-Field');
    const subFieldFromHeaderLegend = headerCodeMaps.subFieldMap[decodedId.subFieldCode];
    const subFieldFromMap = portal.subFieldLabels[decodedId.subFieldCode];
    const subFieldFromTag = rawTags.find(
      (t) =>
        t.toLowerCase() !== field.toLowerCase() &&
        t.toLowerCase() !== 'demo question' &&
        t.toLowerCase() !== exam.toLowerCase() &&
        !/^(?:tifr(?:\s+gs)?|csir(?:\s+net)?|gate|jest|iit\s+jam)$/i.test(t)
    );
    const subField =
      explicitSubFieldHeader ||
      subFieldFromHeaderLegend ||
      subFieldFromMap ||
      subFieldFromTag ||
      decodedId.subFieldCode;

    const tags = rawTags.length > 0 ? rawTags : subField ? [subField] : [];

    records.push({
      uniqueId,
      decodedId,
      portalId: portal.id,
      sourceSheet: sourceSheetLabel,
      recordNumber,
      exam,
      year,
      field,
      fieldCode,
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

export interface UploadedTxtAnalysis {
  totalParsed: number;
  newQuestionsCount: number;
  duplicateCount: number;
  mcqCount: number;
  natCount: number;
  detectedExams: string[];
  detectedFields: string[];
  detectedSubFields: string[];
}

/**
 * Analyzes a user-uploaded `.txt` question bank file using the exact verbatim parser
 * and automatic categorization engine before saving it to IndexedDB.
 */
export function analyzeUploadedTxtSheet(
  rawText: string,
  portal: PortalDefinition,
  fileName: string,
  existingIds: Set<string>
): UploadedTxtAnalysis {
  const parsed = parseRawQuestionSheet(rawText, portal, fileName);
  const seenLocal = new Set<string>();
  const exams = new Set<string>();
  const fields = new Set<string>();
  const subFields = new Set<string>();
  let newQuestionsCount = 0;
  let duplicateCount = 0;
  let mcqCount = 0;
  let natCount = 0;

  for (const q of parsed) {
    if (existingIds.has(q.uniqueId) || seenLocal.has(q.uniqueId)) {
      duplicateCount++;
      continue;
    }
    seenLocal.add(q.uniqueId);
    newQuestionsCount++;
    if (q.type === 'NAT') natCount++;
    else mcqCount++;
    exams.add(q.exam);
    fields.add(q.field);
    subFields.add(q.subField);
  }

  return {
    totalParsed: parsed.length,
    newQuestionsCount,
    duplicateCount,
    mcqCount,
    natCount,
    detectedExams: Array.from(exams).sort(),
    detectedFields: Array.from(fields).sort(),
    detectedSubFields: Array.from(subFields).sort(),
  };
}

export interface BuildPortalBankOptions {
  extraSheets?: SheetSource[];
  customMediaMap?: CustomQuestionMediaMap;
}

/**
 * Parses all bundled + user-uploaded `.txt` sheets registered in a portal,
 * preserves every question & solution verbatim, builds an O(1) lookup Map,
 * constructs the active-only Field -> Sub-Field -> Tags hierarchy, and precomputes the fast searchIndex.
 */
export function buildParsedPortalBank(
  portal: PortalDefinition,
  options: BuildPortalBankOptions = {}
): ParsedPortalBank {
  const { extraSheets = [], customMediaMap } = options;
  const allSheets = [...portal.sheets, ...extraSheets];

  const questions: QuestionRecord[] = [];
  const questionMap = new Map<string, QuestionRecord>();
  const duplicates: DuplicateIdConflict[] = [];

  for (const sheet of allSheets) {
    const parsed = parseRawQuestionSheet(
      sheet.rawText,
      portal,
      sheet.label,
      customMediaMap
    );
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

  // Canonicalize subField names per (field, subFieldCode) for valid non-generic codes
  // so that even if a user-imported .txt sheet introduces a brand-new 3-letter SUBFIELD code
  // without a header legend, all questions sharing that code stay unified in ONE Sub-Field folder.
  const subFieldLabelVotes = new Map<string, Map<string, number>>();
  for (const q of questions) {
    if (q.decodedId.isValidFormat && q.subFieldCode && q.subFieldCode !== 'GEN') {
      const bucketKey = `${q.field}::${q.subFieldCode}`;
      let votes = subFieldLabelVotes.get(bucketKey);
      if (!votes) {
        votes = new Map();
        subFieldLabelVotes.set(bucketKey, votes);
      }
      votes.set(q.subField, (votes.get(q.subField) || 0) + 1);
    }
  }

  const canonicalSubFieldNames = new Map<string, string>();
  for (const [bucketKey, votes] of subFieldLabelVotes.entries()) {
    let bestName = '';
    let bestCount = -1;
    for (const [candidate, count] of votes.entries()) {
      if (count > bestCount) {
        bestCount = count;
        bestName = candidate;
      }
    }
    if (bestName) {
      canonicalSubFieldNames.set(bucketKey, bestName);
    }
  }

  for (const q of questions) {
    if (q.decodedId.isValidFormat && q.subFieldCode && q.subFieldCode !== 'GEN') {
      const canonical = canonicalSubFieldNames.get(`${q.field}::${q.subFieldCode}`);
      if (canonical) {
        q.subField = canonical;
      }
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

    const sfKey =
      q.decodedId.isValidFormat && q.subFieldCode && q.subFieldCode !== 'GEN'
        ? q.subFieldCode
        : `${q.subFieldCode}::${q.subField}`;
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
    console.warn('[QuestionBank] Duplicate Unique IDs skipped:', duplicates.length);
  }

  const searchIndex = buildQuestionSearchIndex(questions);

  return {
    portal,
    questions,
    questionMap,
    fields,
    stats,
    duplicates,
    searchIndex,
  };
}
