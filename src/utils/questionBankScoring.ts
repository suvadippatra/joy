import {
  AttemptStats,
  DEFAULT_MARKING_SCHEME,
  FieldBreakdownStat,
  MarkingScheme,
  QuestionRecord,
  QuestionResponseEntry,
} from '../types/questionBank';

export type GradedOutcome = 'correct' | 'wrong' | 'unattempted';

export interface GradedQuestionResult {
  questionId: string;
  question?: QuestionRecord;
  userAnswer: string | null;
  outcome: GradedOutcome;
  marksDelta: number;
  maxMarks: number;
  timeSpentSeconds: number;
}

/**
 * Compares user answer against official Answer Key for both MCQ and NAT questions.
 * Handles numeric formatting equivalence for NAT (e.g., "9", "9.0", "+9", " 9.00 ").
 */
export function isResponseCorrect(question: QuestionRecord, userAnswer: string | null | undefined): boolean {
  if (userAnswer === null || userAnswer === undefined) return false;
  const cleanedUser = userAnswer.trim();
  if (!cleanedUser) return false;

  if (question.isDropped) {
    // Official dropped/bonus questions award credit when attempted
    return true;
  }

  if (question.type === 'MCQ') {
    const userToken = cleanedUser.replace(/[()]/g, '').trim().toLowerCase();
    const accepted =
      question.acceptedKeys && question.acceptedKeys.length > 0
        ? question.acceptedKeys
        : [question.answerKey];
    return accepted.some((k) => k.trim().toLowerCase() === userToken);
  }

  // NAT comparison: check numeric equivalence with small tolerance
  const expectedStr = question.answerKey.trim();
  const rangeMatch = expectedStr.match(/^(-?\d+(?:\.\d+)?)\s*(?:to|[-–])\s*(-?\d+(?:\.\d+)?)$/i);
  const userNum = Number(cleanedUser);

  if (rangeMatch && Number.isFinite(userNum)) {
    const lo = Number(rangeMatch[1]);
    const hi = Number(rangeMatch[2]);
    return userNum >= Math.min(lo, hi) - 1e-6 && userNum <= Math.max(lo, hi) + 1e-6;
  }

  const expectedNum = Number(expectedStr);
  if (Number.isFinite(userNum) && Number.isFinite(expectedNum)) {
    const tol = Math.max(1e-4, Math.abs(expectedNum) * 1e-4);
    return Math.abs(userNum - expectedNum) <= tol;
  }

  return cleanedUser.toLowerCase() === expectedStr.toLowerCase();
}

/**
 * Extensible per-question marks resolver.
 * Currently uses +4 / -1 default ('fixed' mode), ready for future per-question or exam-rule modes.
 */
export function getQuestionMarkingWeights(
  question: QuestionRecord | undefined,
  scheme: MarkingScheme = DEFAULT_MARKING_SCHEME
): { correctMarks: number; wrongMarks: number; unattemptedMarks: number } {
  if (scheme.mode === 'per_question' && question) {
    const correctMarks = question.marksAllotted || scheme.correctMarks;
    const wrongMarks =
      question.type === 'NAT' && !scheme.natNegativeEnabled
        ? 0
        : Number((correctMarks * 0.25).toFixed(2));
    return {
      correctMarks,
      wrongMarks,
      unattemptedMarks: scheme.unattemptedMarks,
    };
  }

  // Fixed scheme (+4 / -1 by default)
  const wrongMarks =
    question?.type === 'NAT' && !scheme.natNegativeEnabled ? 0 : scheme.wrongMarks;

  return {
    correctMarks: scheme.correctMarks,
    wrongMarks,
    unattemptedMarks: scheme.unattemptedMarks,
  };
}

export function gradeQuestionBankAttempt(
  questionIds: string[],
  responses: Record<string, QuestionResponseEntry>,
  questionMap: Map<string, QuestionRecord>,
  scheme: MarkingScheme = DEFAULT_MARKING_SCHEME,
  totalTimeTakenSeconds = 0
): {
  results: GradedQuestionResult[];
  stats: AttemptStats;
  fieldBreakdown: FieldBreakdownStat[];
  subFieldBreakdown: FieldBreakdownStat[];
} {
  const results: GradedQuestionResult[] = [];
  let score = 0;
  let maxScore = 0;
  let correct = 0;
  let wrong = 0;
  let unattempted = 0;

  const fieldMap = new Map<string, FieldBreakdownStat>();
  const subFieldMap = new Map<string, FieldBreakdownStat>();

  const accumulateBucket = (
    map: Map<string, FieldBreakdownStat>,
    label: string,
    outcome: GradedOutcome,
    marksDelta: number,
    maxMarks: number
  ) => {
    let bucket = map.get(label);
    if (!bucket) {
      bucket = {
        field: label,
        total: 0,
        correct: 0,
        wrong: 0,
        unattempted: 0,
        score: 0,
        maxScore: 0,
        accuracy: 0,
      };
      map.set(label, bucket);
    }
    bucket.total++;
    bucket.maxScore += maxMarks;
    bucket.score += marksDelta;
    if (outcome === 'correct') bucket.correct++;
    else if (outcome === 'wrong') bucket.wrong++;
    else bucket.unattempted++;
  };

  for (const qId of questionIds) {
    const question = questionMap.get(qId);
    const entry = responses[qId];
    const userAnswer = entry?.answer !== undefined ? entry.answer : null;
    const timeSpentSeconds = entry?.timeSpentSeconds || 0;
    const weights = getQuestionMarkingWeights(question, scheme);

    maxScore += weights.correctMarks;

    let outcome: GradedOutcome = 'unattempted';
    let marksDelta = weights.unattemptedMarks;

    if (userAnswer !== null && userAnswer.trim() !== '') {
      if (question && isResponseCorrect(question, userAnswer)) {
        outcome = 'correct';
        marksDelta = weights.correctMarks;
        correct++;
      } else {
        outcome = 'wrong';
        marksDelta = -weights.wrongMarks;
        wrong++;
      }
    } else {
      unattempted++;
    }

    score += marksDelta;

    results.push({
      questionId: qId,
      question,
      userAnswer,
      outcome,
      marksDelta,
      maxMarks: weights.correctMarks,
      timeSpentSeconds,
    });

    accumulateBucket(
      fieldMap,
      question?.field || 'Unknown Field',
      outcome,
      marksDelta,
      weights.correctMarks
    );
    accumulateBucket(
      subFieldMap,
      question?.subField || 'General',
      outcome,
      marksDelta,
      weights.correctMarks
    );
  }

  const attempted = correct + wrong;
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const avgTimeSeconds =
    questionIds.length > 0 ? Math.round(totalTimeTakenSeconds / questionIds.length) : 0;

  const finalizeBuckets = (map: Map<string, FieldBreakdownStat>): FieldBreakdownStat[] =>
    Array.from(map.values()).map((fb) => {
      const bucketAttempted = fb.correct + fb.wrong;
      return {
        ...fb,
        score: Number(fb.score.toFixed(2)),
        maxScore: Number(fb.maxScore.toFixed(2)),
        accuracy: bucketAttempted > 0 ? Math.round((fb.correct / bucketAttempted) * 100) : 0,
      };
    });

  return {
    results,
    stats: {
      score: Number(score.toFixed(2)),
      maxScore: Number(maxScore.toFixed(2)),
      correct,
      wrong,
      unattempted,
      attempted,
      totalQuestions: questionIds.length,
      accuracy,
      avgTimeSeconds,
    },
    fieldBreakdown: finalizeBuckets(fieldMap),
    subFieldBreakdown: finalizeBuckets(subFieldMap),
  };
}

export function formatDurationSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
