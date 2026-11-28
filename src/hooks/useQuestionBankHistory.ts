import { useState, useEffect, useCallback } from 'react';
import localforage from 'localforage';
import { ActiveExamSession, QuestionBankAttempt } from '../types/questionBank';

const ATTEMPTS_STORAGE_KEY = 'qb_exam_attempts_v1';
const ATTEMPTS_CHANGE_EVENT = 'qb_attempts_changed';
const SESSION_PREFIX = 'qb_active_session_';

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
      const stored = (await localforage.getItem<QuestionBankAttempt[]>(ATTEMPTS_STORAGE_KEY)) || [];
      const sorted = [...stored].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      setAllAttempts(sorted);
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
      const existing = (await localforage.getItem<QuestionBankAttempt[]>(ATTEMPTS_STORAGE_KEY)) || [];
      const filtered = existing.filter((a) => a.id !== attempt.id);
      const next = [attempt, ...filtered].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      await localforage.setItem(ATTEMPTS_STORAGE_KEY, next);
      setAllAttempts(next);
      window.dispatchEvent(new Event(ATTEMPTS_CHANGE_EVENT));
    } catch (e) {
      console.error('Failed to save Question Bank exam attempt:', e);
    }
  }, []);

  const deleteAttempt = useCallback(async (attemptId: string) => {
    try {
      const existing = (await localforage.getItem<QuestionBankAttempt[]>(ATTEMPTS_STORAGE_KEY)) || [];
      const next = existing.filter((a) => a.id !== attemptId);
      await localforage.setItem(ATTEMPTS_STORAGE_KEY, next);
      setAllAttempts(next);
      window.dispatchEvent(new Event(ATTEMPTS_CHANGE_EVENT));
    } catch (e) {
      console.error('Failed to delete Question Bank exam attempt:', e);
    }
  }, []);

  const clearPortalHistory = useCallback(async (targetPortalId?: string) => {
    try {
      if (!targetPortalId) {
        await localforage.removeItem(ATTEMPTS_STORAGE_KEY);
        setAllAttempts([]);
      } else {
        const existing = (await localforage.getItem<QuestionBankAttempt[]>(ATTEMPTS_STORAGE_KEY)) || [];
        const next = existing.filter((a) => a.portalId.toLowerCase() !== targetPortalId.toLowerCase());
        await localforage.setItem(ATTEMPTS_STORAGE_KEY, next);
        setAllAttempts(next);
      }
      window.dispatchEvent(new Event(ATTEMPTS_CHANGE_EVENT));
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
