import { useState, useEffect, useCallback } from 'react';
import localforage from 'localforage';
import {
  ActiveExamSession,
  AttemptStats,
  MarkingScheme,
  MarkingSchemeMode,
  NtaQuestionStatus,
  QuestionBankAttempt,
  QuestionResponseEntry,
  TimerMode,
} from '../types/questionBank';

export const COMPACT_ATTEMPTS_TXT_KEY = 'qb_exam_attempts_compact_txt_v2';
const LEGACY_ATTEMPTS_STORAGE_KEY = 'qb_exam_attempts_v1';
const ATTEMPTS_CHANGE_EVENT = 'qb_attempts_changed';
const SESSION_PREFIX = 'qb_active_session_';

const STATUS_TO_CHAR: Record<NtaQuestionStatus, string> = {
  answered: 'A',
  not_answered: 'N',
  marked: 'M',
  answered_marked: 'R',
  not_visited: 'V',
};

const CHAR_TO_STATUS: Record<string, NtaQuestionStatus> = {
  A: 'answered',
  N: 'not_answered',
  M: 'marked',
  R: 'answered_marked',
  V: 'not_visited',
};

function enc(val: string | undefined | null): string {
  return encodeURIComponent(val ?? '');
}

function dec(val: string | undefined): string {
  if (!val) return '';
  try {
    return decodeURIComponent(val);
  } catch {
    return val;
  }
}

/**
 * Serializes all exam attempts into a single ultra-compact text file string.
 * Each line stores one attempt with questionId:userResponse:status:time tokens.
 */
export function serializeAttemptsToCompactTxt(attempts: QuestionBankAttempt[]): string {
  const header =
    '# CBTHUB_HISTORY_COMPACT_TXT_V2 | FORMAT: ID|PORTAL|TITLE|DATE|MODE|DUR|TIME|MARKS|STATS|FILTER|QID:ANS:ST:SEC;...';
  const lines = attempts.map((a) => {
    const m = a.markingScheme;
    const marksStr = `${m.correctMarks},${m.wrongMarks},${m.unattemptedMarks},${m.mode || 'fixed'},${m.natNegativeEnabled ? 1 : 0}`;
    const s = a.stats;
    const statsStr = [
      s.totalQuestions,
      s.attempted,
      s.correct,
      s.wrong,
      s.unattempted,
      s.score,
      s.maxScore,
      s.accuracy,
      s.avgTimeSeconds,
    ].join(',');

    const qTokens = a.questionIds
      .map((qid) => {
        const resp = a.responses[qid];
        const ans = resp && resp.answer !== null ? enc(resp.answer) : '';
        const st = resp ? STATUS_TO_CHAR[resp.status] || 'V' : 'V';
        const sec = resp ? Math.round(resp.timeSpentSeconds || 0) : 0;
        return `${enc(qid)}:${ans}:${st}:${sec}`;
      })
      .join(';');

    return [
      enc(a.id),
      enc(a.portalId),
      enc(a.portalName),
      enc(a.testTitle),
      enc(a.date),
      a.timerMode === 'stopwatch' ? 'S' : 'C',
      a.durationMinutes,
      Math.round(a.timeTakenSeconds || 0),
      marksStr,
      statsStr,
      enc(a.filterSummary),
      qTokens,
    ].join('\t');
  });

  return [header, ...lines].join('\n');
}

/**
 * Parses the single compact text string back into QuestionBankAttempt objects.
 */
export function parseAttemptsFromCompactTxt(rawTxt: string | null | undefined): QuestionBankAttempt[] {
  if (!rawTxt || typeof rawTxt !== 'string') return [];
  const lines = rawTxt
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));

  const parsed: QuestionBankAttempt[] = [];

  for (const line of lines) {
    const cols = line.split('\t');
    if (cols.length < 12) continue;

    const id = dec(cols[0]);
    const portalId = dec(cols[1]) || 'advanced-physics';
    const portalName = dec(cols[2]) || 'Advanced Physics';
    const testTitle = dec(cols[3]) || 'Custom Exam';
    const date = dec(cols[4]) || new Date().toISOString();
    const timerMode: TimerMode = cols[5] === 'S' ? 'stopwatch' : 'countdown';
    const durationMinutes = Number(cols[6]) || 30;
    const timeTakenSeconds = Number(cols[7]) || 0;

    const markParts = (cols[8] || '4,1,0,fixed,1').split(',');
    const cMarks = Number(markParts[0]);
    const wMarks = Number(markParts[1]);
    const uMarks = Number(markParts[2]);
    const mMode: MarkingSchemeMode =
      markParts[3] === 'per_question' ? 'per_question' : 'fixed';
    const natNeg = markParts[4] !== '0';

    const markingScheme: MarkingScheme = {
      mode: mMode,
      correctMarks: Number.isFinite(cMarks) ? cMarks : 4,
      wrongMarks: Number.isFinite(wMarks) ? wMarks : 1,
      unattemptedMarks: Number.isFinite(uMarks) ? uMarks : 0,
      natNegativeEnabled: natNeg,
    };

    const statParts = (cols[9] || '').split(',').map(Number);
    const filterSummary = dec(cols[10]);

    const questionIds: string[] = [];
    const responses: Record<string, QuestionResponseEntry> = {};

    const qTokens = (cols[11] || '').split(';').filter(Boolean);
    for (const token of qTokens) {
      const [rawQid, rawAns = '', rawSt = 'V', rawSec = '0'] = token.split(':');
      const qid = dec(rawQid);
      if (!qid) continue;
      questionIds.push(qid);
      const decodedAns = dec(rawAns);
      responses[qid] = {
        answer: decodedAns !== '' ? decodedAns : null,
        status: CHAR_TO_STATUS[rawSt] || 'not_visited',
        timeSpentSeconds: Number(rawSec) || 0,
      };
    }

    const stats: AttemptStats = {
      totalQuestions: Number.isFinite(statParts[0]) ? statParts[0] : questionIds.length,
      attempted: Number.isFinite(statParts[1]) ? statParts[1] : 0,
      correct: Number.isFinite(statParts[2]) ? statParts[2] : 0,
      wrong: Number.isFinite(statParts[3]) ? statParts[3] : 0,
      unattempted: Number.isFinite(statParts[4]) ? statParts[4] : 0,
      score: Number.isFinite(statParts[5]) ? statParts[5] : 0,
      maxScore: Number.isFinite(statParts[6])
        ? statParts[6]
        : questionIds.length * markingScheme.correctMarks,
      accuracy: Number.isFinite(statParts[7]) ? statParts[7] : 0,
      avgTimeSeconds: Number.isFinite(statParts[8]) ? statParts[8] : 0,
    };

    parsed.push({
      id,
      portalId,
      portalName,
      testTitle,
      date,
      timerMode,
      durationMinutes,
      timeTakenSeconds,
      markingScheme,
      questionIds,
      responses,
      stats,
      filterSummary,
    });
  }

  return parsed.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function loadAllAttemptsFromCompactStorage(): Promise<QuestionBankAttempt[]> {
  const compactTxt = await localforage.getItem<string>(COMPACT_ATTEMPTS_TXT_KEY);
  let attempts = parseAttemptsFromCompactTxt(compactTxt);

  // Automatic one-time migration from legacy verbose JSON array if present
  const legacy = await localforage.getItem<QuestionBankAttempt[]>(LEGACY_ATTEMPTS_STORAGE_KEY);
  if (Array.isArray(legacy) && legacy.length > 0) {
    const existingIds = new Set(attempts.map((a) => a.id));
    const merged = [...attempts];
    for (const item of legacy) {
      if (item && item.id && !existingIds.has(item.id)) {
        merged.push(item);
        existingIds.add(item.id);
      }
    }
    merged.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    await localforage.setItem(COMPACT_ATTEMPTS_TXT_KEY, serializeAttemptsToCompactTxt(merged));
    await localforage.removeItem(LEGACY_ATTEMPTS_STORAGE_KEY);
    attempts = merged;
  }

  return attempts;
}

export async function saveAllAttemptsToCompactStorage(
  attempts: QuestionBankAttempt[]
): Promise<void> {
  const sorted = [...attempts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const compactTxt = serializeAttemptsToCompactTxt(sorted);
  await localforage.setItem(COMPACT_ATTEMPTS_TXT_KEY, compactTxt);
  window.dispatchEvent(new Event(ATTEMPTS_CHANGE_EVENT));
}

export async function getRawHistoryCompactTxt(): Promise<string> {
  const attempts = await loadAllAttemptsFromCompactStorage();
  return serializeAttemptsToCompactTxt(attempts);
}

export async function importRawHistoryCompactTxt(
  rawTxt: string,
  merge = true
): Promise<number> {
  const incoming = parseAttemptsFromCompactTxt(rawTxt);
  if (!merge) {
    await saveAllAttemptsToCompactStorage(incoming);
    return incoming.length;
  }
  const existing = await loadAllAttemptsFromCompactStorage();
  const map = new Map<string, QuestionBankAttempt>();
  for (const a of existing) map.set(a.id, a);
  for (const a of incoming) map.set(a.id, a);
  const combined = Array.from(map.values());
  await saveAllAttemptsToCompactStorage(combined);
  return incoming.length;
}

export function saveActiveExamSession(session: ActiveExamSession): void {
  try {
    sessionStorage.setItem(SESSION_PREFIX + session.sessionId, JSON.stringify(session));
  } catch (e) {
    console.error('Failed to store active Question Bank exam session:', e);
  }
}

export function loadActiveExamSession(sessionId: string): ActiveExamSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_PREFIX + sessionId);
    if (!raw) return null;
    return JSON.parse(raw) as ActiveExamSession;
  } catch {
    return null;
  }
}

export function clearActiveExamSession(sessionId: string): void {
  try {
    sessionStorage.removeItem(SESSION_PREFIX + sessionId);
  } catch {
    // ignore
  }
}

export function useQuestionBankHistory(portalId?: string) {
  const [allAttempts, setAllAttempts] = useState<QuestionBankAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAttempts = useCallback(async () => {
    try {
      const stored = await loadAllAttemptsFromCompactStorage();
      setAllAttempts(stored);
    } catch (e) {
      console.error('Failed to load Question Bank exam history:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAttempts();
    const handler = () => loadAttempts();
    window.addEventListener(ATTEMPTS_CHANGE_EVENT, handler);
    return () => window.removeEventListener(ATTEMPTS_CHANGE_EVENT, handler);
  }, [loadAttempts]);

  const attempts = portalId
    ? allAttempts.filter((a) => a.portalId.toLowerCase() === portalId.toLowerCase())
    : allAttempts;

  const saveAttempt = useCallback(async (attempt: QuestionBankAttempt) => {
    try {
      const existing = await loadAllAttemptsFromCompactStorage();
      const filtered = existing.filter((a) => a.id !== attempt.id);
      const next = [attempt, ...filtered].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      await saveAllAttemptsToCompactStorage(next);
      setAllAttempts(next);
    } catch (e) {
      console.error('Failed to save Question Bank exam attempt:', e);
    }
  }, []);

  const deleteAttempt = useCallback(async (attemptId: string) => {
    try {
      const existing = await loadAllAttemptsFromCompactStorage();
      const next = existing.filter((a) => a.id !== attemptId);
      await saveAllAttemptsToCompactStorage(next);
      setAllAttempts(next);
    } catch (e) {
      console.error('Failed to delete Question Bank exam attempt:', e);
    }
  }, []);

  const clearPortalHistory = useCallback(async (targetPortalId?: string) => {
    try {
      if (!targetPortalId) {
        await localforage.removeItem(COMPACT_ATTEMPTS_TXT_KEY);
        await localforage.removeItem(LEGACY_ATTEMPTS_STORAGE_KEY);
        setAllAttempts([]);
        window.dispatchEvent(new Event(ATTEMPTS_CHANGE_EVENT));
      } else {
        const existing = await loadAllAttemptsFromCompactStorage();
        const next = existing.filter(
          (a) => a.portalId.toLowerCase() !== targetPortalId.toLowerCase()
        );
        await saveAllAttemptsToCompactStorage(next);
        setAllAttempts(next);
      }
    } catch (e) {
      console.error('Failed to clear Question Bank history:', e);
    }
  }, []);

  const getAttemptById = useCallback(
    (attemptId: string): QuestionBankAttempt | undefined => {
      return allAttempts.find((a) => a.id === attemptId);
    },
    [allAttempts]
  );

  return {
    attempts,
    allAttempts,
    loading,
    saveAttempt,
    deleteAttempt,
    clearPortalHistory,
    getAttemptById,
    refresh: loadAttempts,
  };
}
