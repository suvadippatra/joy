export type QuestionType = 'MCQ' | 'NAT';

export interface QuestionOption {
  label: string; // e.g., 'a', 'b', 'c', 'd'
  text: string;
}

export interface DecodedUniqueId {
  raw: string;
  examCode: string;      // e.g., 'DEMO'
  yearMonth: string;     // e.g., '202600'
  fieldCode: string;     // e.g., 'CM', 'MP', 'GA'
  subFieldCode: string;  // e.g., 'BMC', 'CMP', 'STR'
  typeCode: QuestionType;
  marksTenths: number;   // e.g., 35 => 3.5
  sequence: string;      // e.g., '00001'
  isValidFormat: boolean;
}

export interface QuestionRecord {
  uniqueId: string;
  decodedId: DecodedUniqueId;
  portalId: string;
  sourceSheet: string;
  recordNumber: number;
  exam: string;
  year: number;
  field: string;
  fieldCode: string;
  subField: string;
  subFieldCode: string;
  type: QuestionType;
  marksAllotted: number;
  marksAllottedLabel: string;
  answerKey: string;         // Normalized: 'a' | 'b' | 'c' | 'd' for MCQ, or numeric string for NAT
  answerKeyRaw: string;      // Original string from sheet e.g. '(b)' or '9'
  natInputSpec?: string;
  tags: string[];            // Without leading '#', e.g. ['Basic Mechanics', 'Drag & Damping Forces']
  questionText: string;
  options: QuestionOption[];
  diagramDescription?: string;
  diagramSvg?: string;       // Sanitized raw SVG markup
  diagramImageUrl?: string;  // Optional raster/local image path for future sheets
  solutionText: string;
}

export interface DuplicateIdConflict {
  uniqueId: string;
  firstSheet: string;
  firstRecordNumber: number;
  duplicateSheet: string;
  duplicateRecordNumber: number;
}

export interface SheetSource {
  id: string;
  label: string;
  rawText: string;
}

export interface PortalDefinition {
  id: string;
  name: string;
  shortName: string;
  categoryLabel: string;
  description: string;
  accentFrom: string;
  accentTo: string;
  subFieldLabels: Record<string, string>;
  sheets: SheetSource[];
}

export interface SubFieldNode {
  code: string;
  name: string;
  field: string;
  questionCount: number;
  mcqCount: number;
  natCount: number;
  tags: { name: string; count: number }[];
}

export interface FieldNode {
  name: string;
  code: string;
  questionCount: number;
  mcqCount: number;
  natCount: number;
  subFields: SubFieldNode[];
}

export interface PortalStats {
  totalQuestions: number;
  fieldCount: number;
  subFieldCount: number;
  mcqCount: number;
  natCount: number;
  diagramCount: number;
  exams: { name: string; count: number }[];
  years: { year: number; count: number }[];
  topTags: { name: string; count: number }[];
}

export interface ParsedPortalBank {
  portal: PortalDefinition;
  questions: QuestionRecord[];
  questionMap: Map<string, QuestionRecord>;
  fields: FieldNode[];
  stats: PortalStats;
  duplicates: DuplicateIdConflict[];
}

export type MarkingSchemeMode = 'fixed' | 'per_question';

export interface MarkingScheme {
  mode: MarkingSchemeMode;
  correctMarks: number;      // Default: 4
  wrongMarks: number;        // Default: 1 (positive magnitude subtracted on wrong answer)
  unattemptedMarks: number;  // Default: 0
  natNegativeEnabled: boolean; // Future-ready toggle; follows default scheme when fixed
}

export const DEFAULT_MARKING_SCHEME: MarkingScheme = {
  mode: 'fixed',
  correctMarks: 4,
  wrongMarks: 1,
  unattemptedMarks: 0,
  natNegativeEnabled: true,
};

export type TimerMode = 'countdown' | 'stopwatch';

export type NtaQuestionStatus =
  | 'not_visited'
  | 'not_answered'
  | 'answered'
  | 'marked'
  | 'answered_marked';

export interface ActiveExamSession {
  sessionId: string;
  portalId: string;
  portalName: string;
  title: string;
  createdAt: string;
  timerMode: TimerMode;
  durationMinutes: number; // Used for countdown (and reference target in stopwatch)
  markingScheme: MarkingScheme;
  questionIds: string[];
  filterSummary: string;
}

export interface QuestionResponseEntry {
  answer: string | null; // 'a'|'b'|'c'|'d' for MCQ, string value for NAT
  status: NtaQuestionStatus;
  timeSpentSeconds: number;
}

export interface FieldBreakdownStat {
  field: string;
  total: number;
  correct: number;
  wrong: number;
  unattempted: number;
  score: number;
  maxScore: number;
  accuracy: number;
}

export interface AttemptStats {
  score: number;
  maxScore: number;
  correct: number;
  wrong: number;
  unattempted: number;
  attempted: number;
  totalQuestions: number;
  accuracy: number;
  avgTimeSeconds: number;
}

export interface QuestionBankAttempt {
  id: string;
  portalId: string;
  portalName: string;
  testTitle: string;
  date: string;
  timerMode: TimerMode;
  durationMinutes: number;
  timeTakenSeconds: number;
  markingScheme: MarkingScheme;
  filterSummary: string;
  questionIds: string[];
  responses: Record<string, QuestionResponseEntry>;
  stats: AttemptStats;
}
