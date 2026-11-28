import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Clock,
  Timer,
  Grid,
  ChevronLeft,
  ChevronRight,
  Flag,
  RotateCcw,
  CheckCircle2,
  LogOut,
  Send,
} from 'lucide-react';
import { useQuestionBank } from '../hooks/useQuestionBank';
import {
  clearActiveExamSession,
  loadActiveExamSession,
  useQuestionBankHistory,
} from '../hooks/useQuestionBankHistory';
import {
  ActiveExamSession,
  NtaQuestionStatus,
  QuestionBankAttempt,
  QuestionRecord,
  QuestionResponseEntry,
} from '../types/questionBank';
import {
  formatDurationSeconds,
  getQuestionMarkingWeights,
  gradeQuestionBankAttempt,
} from '../utils/questionBankScoring';
import { MathText, QuestionDiagram } from '../components/questionBank/MathAndDiagramRenderer';
import { NatVirtualKeypad } from '../components/questionBank/NatVirtualKeypad';
import { NtaQuestionPalette } from '../components/questionBank/NtaQuestionPalette';

export default function QuestionBankExam() {
  const { portalId = 'advanced-physics', sessionId = '' } = useParams<{
    portalId: string;
    sessionId: string;
  }>();
  const navigate = useNavigate();

  const bank = useQuestionBank(portalId);
  const { saveAttempt } = useQuestionBankHistory(portalId);

  const [session] = useState<ActiveExamSession | null>(() => loadActiveExamSession(sessionId));

  const questions: QuestionRecord[] = useMemo(() => {
    if (!session || !bank) return [];
    return session.questionIds
      .map((id) => bank.questionMap.get(id))
      .filter((q): q is QuestionRecord => Boolean(q));
  }, [session, bank]);

  const progressStorageKey = `qb_active_progress_${sessionId}`;

  const [savedProgress] = useState<{
    currentIndex?: number;
    elapsedSeconds?: number;
    responses?: Record<string, QuestionResponseEntry>;
  } | null>(() => {
    try {
      const raw = sessionStorage.getItem(progressStorageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    if (savedProgress && typeof savedProgress.currentIndex === 'number') {
      return Math.min(Math.max(0, savedProgress.currentIndex), Math.max(0, questions.length - 1));
    }
    return 0;
  });

  const [responses, setResponses] = useState<Record<string, QuestionResponseEntry>>(() => {
    if (!session) return {};
    if (savedProgress?.responses) {
      return savedProgress.responses;
    }
    const init: Record<string, QuestionResponseEntry> = {};
    session.questionIds.forEach((qId, idx) => {
      init[qId] = {
        answer: null,
        status: idx === 0 ? 'not_answered' : 'not_visited',
        timeSpentSeconds: 0,
      };
    });
    return init;
  });

  const [elapsedSeconds, setElapsedSeconds] = useState<number>(() =>
    savedProgress && typeof savedProgress.elapsedSeconds === 'number'
      ? Math.max(0, savedProgress.elapsedSeconds)
      : 0
  );
  const [paletteOpenMobile, setPaletteOpenMobile] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const hasSubmittedRef = useRef(false);
  const responsesRef = useRef(responses);
  responsesRef.current = responses;
  const elapsedRef = useRef(elapsedSeconds);
  elapsedRef.current = elapsedSeconds;
  const currentQuestionId = questions[currentIndex]?.uniqueId;
  const currentQuestionIdRef = useRef(currentQuestionId);
  currentQuestionIdRef.current = currentQuestionId;

  const totalCountdownSeconds = session ? session.durationMinutes * 60 : 0;
  const remainingSeconds = Math.max(0, totalCountdownSeconds - elapsedSeconds);

  const finalizeExam = useCallback(async () => {
    if (hasSubmittedRef.current || !session || !bank) return;
    hasSubmittedRef.current = true;
    setSubmitting(true);

    const activeIds = questions.map((q) => q.uniqueId);
    const finalResponses = responsesRef.current;
    const totalTimeTaken = elapsedRef.current;

    const { stats } = gradeQuestionBankAttempt(
      activeIds,
      finalResponses,
      bank.questionMap,
      session.markingScheme,
      totalTimeTaken
    );

    const attemptId = `qba-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const attempt: QuestionBankAttempt = {
      id: attemptId,
      portalId: session.portalId,
      portalName: session.portalName,
      testTitle: session.title,
      date: new Date().toISOString(),
      timerMode: session.timerMode,
      durationMinutes: session.durationMinutes,
      timeTakenSeconds: totalTimeTaken,
      markingScheme: session.markingScheme,
      filterSummary: session.filterSummary,
      questionIds: activeIds,
      responses: finalResponses,
      stats,
    };

    await saveAttempt(attempt);
    clearActiveExamSession(session.sessionId);
    try {
      sessionStorage.removeItem(progressStorageKey);
    } catch {
      // ignore
    }
    navigate(`/bank/${portalId}/attempt/${attemptId}`, { replace: true });
  }, [session, bank, questions, saveAttempt, navigate, portalId, progressStorageKey]);

  // Persist live exam progress so browser refresh never loses answers or timer
  useEffect(() => {
    if (!session || hasSubmittedRef.current) return;
    try {
      sessionStorage.setItem(
        progressStorageKey,
        JSON.stringify({ currentIndex, elapsedSeconds, responses })
      );
    } catch {
      // ignore quota errors
    }
  }, [session, progressStorageKey, currentIndex, elapsedSeconds, responses]);

  // Master 1-second exam timer & per-question stopwatch (pure state updates only)
  useEffect(() => {
    if (!session || questions.length === 0) return;

    const timer = window.setInterval(() => {
      if (hasSubmittedRef.current) return;

      setElapsedSeconds((prev) => prev + 1);

      const activeQId = currentQuestionIdRef.current;
      if (activeQId) {
        setResponses((prev) => {
          const existing = prev[activeQId] || {
            answer: null,
            status: 'not_answered' as NtaQuestionStatus,
            timeSpentSeconds: 0,
          };
          return {
            ...prev,
            [activeQId]: {
              ...existing,
              timeSpentSeconds: existing.timeSpentSeconds + 1,
            },
          };
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [session, questions.length]);

  // Clean auto-submit effect when countdown reaches 00:00
  useEffect(() => {
    if (
      session &&
      session.timerMode === 'countdown' &&
      elapsedSeconds >= session.durationMinutes * 60 &&
      !hasSubmittedRef.current
    ) {
      elapsedRef.current = session.durationMinutes * 60;
      void finalizeExam();
    }
  }, [elapsedSeconds, session, finalizeExam]);

  const navigateToQuestion = (targetIdx: number) => {
    if (targetIdx < 0 || targetIdx >= questions.length) return;
    const targetId = questions[targetIdx].uniqueId;
    setResponses((prev) => {
      const existing = prev[targetId];
      if (!existing || existing.status === 'not_visited') {
        return {
          ...prev,
          [targetId]: {
            answer: existing?.answer ?? null,
            status: 'not_answered',
            timeSpentSeconds: existing?.timeSpentSeconds ?? 0,
          },
        };
      }
      return prev;
    });
    setCurrentIndex(targetIdx);
  };

  const updateCurrentAnswer = (nextAnswer: string | null) => {
    if (!currentQuestionId) return;
    const hasVal = nextAnswer !== null && nextAnswer.trim() !== '';
    setResponses((prev) => {
      const existing = prev[currentQuestionId] || {
        answer: null,
        status: 'not_answered' as NtaQuestionStatus,
        timeSpentSeconds: 0,
      };
      let nextStatus: NtaQuestionStatus = existing.status;
      if (existing.status === 'marked' || existing.status === 'answered_marked') {
        nextStatus = hasVal ? 'answered_marked' : 'marked';
      } else {
        nextStatus = hasVal ? 'answered' : 'not_answered';
      }
      return {
        ...prev,
        [currentQuestionId]: {
          ...existing,
          answer: hasVal ? nextAnswer : null,
          status: nextStatus,
        },
      };
    });
  };

  const handleSaveAndNext = () => {
    if (!currentQuestionId) return;
    setResponses((prev) => {
      const existing = prev[currentQuestionId] || {
        answer: null,
        status: 'not_answered' as NtaQuestionStatus,
        timeSpentSeconds: 0,
      };
      const hasVal = existing.answer !== null && existing.answer.trim() !== '';
      return {
        ...prev,
        [currentQuestionId]: {
          ...existing,
          status: hasVal ? 'answered' : 'not_answered',
        },
      };
    });
    if (currentIndex < questions.length - 1) {
      navigateToQuestion(currentIndex + 1);
    }
  };

  const handleMarkAndNext = () => {
    if (!currentQuestionId) return;
    setResponses((prev) => {
      const existing = prev[currentQuestionId] || {
        answer: null,
        status: 'not_answered' as NtaQuestionStatus,
        timeSpentSeconds: 0,
      };
      const hasVal = existing.answer !== null && existing.answer.trim() !== '';
      return {
        ...prev,
        [currentQuestionId]: {
          ...existing,
          status: hasVal ? 'answered_marked' : 'marked',
        },
      };
    });
    if (currentIndex < questions.length - 1) {
      navigateToQuestion(currentIndex + 1);
    }
  };

  const handleClearResponse = () => {
    if (!currentQuestionId) return;
    setResponses((prev) => {
      const existing = prev[currentQuestionId];
      return {
        ...prev,
        [currentQuestionId]: {
          answer: null,
          status: 'not_answered',
          timeSpentSeconds: existing?.timeSpentSeconds ?? 0,
        },
      };
    });
  };

  // Desktop keyboard shortcuts: Left/Right arrows for question navigation, a-d for MCQ options
  useEffect(() => {
    if (!session || questions.length === 0 || showSubmitModal || showExitModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight' && currentIndex < questions.length - 1) {
        e.preventDefault();
        navigateToQuestion(currentIndex + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        e.preventDefault();
        navigateToQuestion(currentIndex - 1);
      } else {
        const activeQ = questions[currentIndex];
        if (activeQ?.type === 'MCQ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const keyLower = e.key.toLowerCase();
          if (activeQ.options.some((o) => o.label.toLowerCase() === keyLower)) {
            updateCurrentAnswer(keyLower);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session, questions, currentIndex, showSubmitModal, showExitModal]);

  if (!session || !bank || questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 max-w-md w-full text-center space-y-4">
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Exam Session Unavailable
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            This live exam session has expired or was already submitted.
          </p>
          <button
            type="button"
            onClick={() => navigate(`/bank/${portalId}?tab=builder`, { replace: true })}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
          >
            Return to Test Builder
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const currentEntry = responses[currentQuestion.uniqueId] || {
    answer: null,
    status: 'not_answered' as NtaQuestionStatus,
    timeSpentSeconds: 0,
  };
  const weights = getQuestionMarkingWeights(currentQuestion, session.markingScheme);

  const summaryCounts = questions.reduce(
    (acc, q) => {
      const entry = responses[q.uniqueId];
      const hasAnswer = Boolean(entry?.answer && entry.answer.trim() !== '');
      if (hasAnswer) acc.answered++;
      else acc.unattempted++;
      if (entry?.status === 'marked' || entry?.status === 'answered_marked') acc.marked++;
      return acc;
    },
    { answered: 0, unattempted: 0, marked: 0 }
  );

  const isLowTime = session.timerMode === 'countdown' && remainingSeconds <= 300;
  const isCriticalTime = session.timerMode === 'countdown' && remainingSeconds <= 60;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Top NTA Exam Header */}
      <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-5 flex items-center justify-between gap-2 sticky top-0 z-40">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setShowExitModal(true)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            title="Exit Exam"
            aria-label="Exit Exam"
          >
            <LogOut className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
              {session.title}
            </h1>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
              {session.portalName} &middot; Q{currentIndex + 1} of {questions.length}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Live Countdown / Stopwatch Display */}
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold font-mono tabular-nums ${
              isCriticalTime
                ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300'
                : isLowTime
                ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
            }`}
            title={session.timerMode === 'countdown' ? 'Time Remaining' : 'Elapsed Time'}
          >
            {session.timerMode === 'countdown' ? (
              <Timer className="w-4 h-4 shrink-0" />
            ) : (
              <Clock className="w-4 h-4 shrink-0" />
            )}
            <span>
              {session.timerMode === 'countdown'
                ? formatDurationSeconds(remainingSeconds)
                : formatDurationSeconds(elapsedSeconds)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setPaletteOpenMobile(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
            aria-label="Open Question Palette"
          >
            <Grid className="w-4 h-4" />
            <span className="hidden sm:inline">Palette</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 flex min-h-0">
        {/* Left/Center Question Stage */}
        <main className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
            {/* Unboxed Question Header Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  Question {currentIndex + 1}
                </span>
                <span>&middot;</span>
                <span className="font-semibold text-blue-700 dark:text-blue-400">
                  {currentQuestion.exam} ({currentQuestion.year})
                </span>
                <span>&middot;</span>
                <span>
                  {currentQuestion.field} / {currentQuestion.subField}
                </span>
                <span>&middot;</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {currentQuestion.type}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold tabular-nums">
                <span className="text-emerald-700 dark:text-emerald-400">
                  +{weights.correctMarks}
                </span>
                <span className="text-slate-300 dark:text-slate-700">/</span>
                <span className="text-rose-600 dark:text-rose-400">
                  -{weights.wrongMarks}
                </span>
              </div>
            </div>

            {/* Question Stem & Side Diagram */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
              {(() => {
                const hasDiagram = Boolean(
                  currentQuestion.diagramSvg || currentQuestion.diagramImageUrl
                );
                return (
                  <div className={hasDiagram ? 'flex flex-col md:flex-row gap-4 items-start' : 'space-y-4'}>
                    <div className={hasDiagram ? 'flex-1 min-w-0 space-y-4 w-full' : 'space-y-4'}>
                      <div className="text-[15px] sm:text-base text-slate-900 dark:text-slate-100 leading-relaxed">
                        <MathText text={currentQuestion.questionText} />
                      </div>

                      {/* Answer Input Area */}
                      <div className="pt-1">
                        {currentQuestion.type === 'MCQ' && currentQuestion.options.length > 0 ? (
                          <div
                            className={`grid grid-cols-1 ${
                              hasDiagram ? 'gap-2' : 'xl:grid-cols-2 gap-2.5'
                            }`}
                          >
                            {currentQuestion.options.map((opt) => {
                              const isSelected =
                                currentEntry.answer?.toLowerCase() === opt.label.toLowerCase();
                              return (
                                <button
                                  key={opt.label}
                                  type="button"
                                  onClick={() => updateCurrentAnswer(opt.label)}
                                  className={`w-full text-left rounded-xl border p-3 sm:p-3.5 flex items-start gap-3 transition-all ${
                                    isSelected
                                      ? 'border-blue-600 bg-blue-50/80 dark:bg-blue-950/40 dark:border-blue-500 ring-1 ring-blue-600/30'
                                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 hover:border-blue-400 dark:hover:border-blue-600'
                                  }`}
                                >
                                  <span
                                    className={`w-6 h-6 rounded-full border text-xs font-bold uppercase flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                      isSelected
                                        ? 'bg-blue-600 border-blue-600 text-white'
                                        : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300'
                                    }`}
                                  >
                                    {opt.label}
                                  </span>
                                  <div className="min-w-0 flex-1 text-sm sm:text-[15px] text-slate-800 dark:text-slate-100 leading-relaxed">
                                    <MathText text={opt.text} inline />
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <NatVirtualKeypad
                            value={currentEntry.answer || ''}
                            onChange={(val) => updateCurrentAnswer(val)}
                            specHint={currentQuestion.natInputSpec}
                          />
                        )}
                      </div>
                    </div>

                    {hasDiagram && (
                      <div className="w-full md:w-64 lg:w-72 shrink-0 md:sticky md:top-20">
                        <QuestionDiagram
                          svg={currentQuestion.diagramSvg}
                          imageUrl={currentQuestion.diagramImageUrl}
                          description={currentQuestion.diagramDescription}
                          compact
                        />
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Sticky Bottom NTA Action Bar */}
          <footer className="sticky bottom-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-3 sm:px-6 py-3">
            <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => navigateToQuestion(currentIndex - 1)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-blue-400 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Previous</span>
                </button>

                <button
                  type="button"
                  onClick={handleClearResponse}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleMarkAndNext}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-violet-300 dark:border-violet-700 bg-violet-50 dark:bg-violet-950/40 text-violet-800 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-900/50 text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Mark &amp; Next</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveAndNext}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {currentIndex === questions.length - 1 ? 'Save Answer' : 'Save & Next'}
                  </span>
                  {currentIndex < questions.length - 1 && <ChevronRight className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </footer>
        </main>

        {/* Right NTA Palette */}
        <NtaQuestionPalette
          questionIds={questions.map((q) => q.uniqueId)}
          responses={responses}
          currentIndex={currentIndex}
          onSelect={navigateToQuestion}
          isOpenMobile={paletteOpenMobile}
          onCloseMobile={() => setPaletteOpenMobile(false)}
        />
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-5 shadow-2xl">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Submit Exam?
            </h2>

            <div className="grid grid-cols-3 gap-2.5 text-center tabular-nums">
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3">
                <div className="text-xl font-bold text-emerald-700 dark:text-emerald-400">
                  {summaryCounts.answered}
                </div>
                <div className="text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
                  Answered
                </div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-3">
                <div className="text-xl font-bold text-slate-800 dark:text-slate-100">
                  {summaryCounts.unattempted}
                </div>
                <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Unattempted
                </div>
              </div>
              <div className="rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 p-3">
                <div className="text-xl font-bold text-violet-700 dark:text-violet-400">
                  {summaryCounts.marked}
                </div>
                <div className="text-[11px] font-medium text-violet-800 dark:text-violet-300">
                  Marked
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Resume Exam
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void finalizeExam()}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
              >
                {submitting ? 'Grading...' : 'Confirm & Submit'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exit Confirmation Modal */}
      {showExitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Leave Active Exam?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Leaving without submitting will discard your current unsubmitted responses.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowExitModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Stay in Exam
              </button>
              <button
                type="button"
                onClick={() => {
                  clearActiveExamSession(session.sessionId);
                  try {
                    sessionStorage.removeItem(progressStorageKey);
                  } catch {
                    // ignore
                  }
                  navigate(`/bank/${portalId}?tab=builder`, { replace: true });
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold"
              >
                Discard &amp; Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
