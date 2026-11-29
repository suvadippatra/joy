import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Clock,
  Timer,
  LayoutGrid,
  PanelRightClose,
  PanelRightOpen,
  ChevronLeft,
  ChevronRight,
  Flag,
  RotateCcw,
  CheckCircle2,
  LogOut,
  Send,
  Calculator,
  Atom,
  Sun,
  Moon,
  Info,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { useTheme } from '../components/ThemeProvider';
import { useQuestionBank } from '../hooks/useQuestionBank';
import { areBundledSheetsLoaded } from '../data/questionBank/registry';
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
import { loadSavedPhysicsConstants } from '../data/questionBank/physicsConstants';
import { MathText, QuestionDiagram, ZoomableImage } from '../components/questionBank/MathAndDiagramRenderer';
import { QuestionIdEyeToggle } from '../components/questionBank/QuestionIdEyeToggle';
import { NatVirtualKeypad } from '../components/questionBank/NatVirtualKeypad';
import { NtaQuestionPalette } from '../components/questionBank/NtaQuestionPalette';
import { ScientificCalculatorModal } from '../components/questionBank/ScientificCalculatorModal';
import { PhysicsConstantsModal } from '../components/questionBank/PhysicsConstantsModal';
import { ExamInfoModal } from '../components/questionBank/ExamInfoModal';

const FONT_SCALE_LEVELS = [
  { label: 'A', stemClass: 'text-sm sm:text-[15px]', optClass: 'text-xs sm:text-sm' },
  { label: 'A+', stemClass: 'text-[15px] sm:text-base', optClass: 'text-sm sm:text-[15px]' },
  { label: 'A++', stemClass: 'text-base sm:text-lg', optClass: 'text-[15px] sm:text-base' },
  { label: 'A#', stemClass: 'text-lg sm:text-xl', optClass: 'text-base sm:text-lg' },
] as const;

export default function QuestionBankExam() {
  const { portalId = 'advanced-physics', sessionId = '' } = useParams<{
    portalId: string;
    sessionId: string;
  }>();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  const bank = useQuestionBank(portalId);
  const { saveAttempt } = useQuestionBankHistory(portalId);

  const [session] = useState<ActiveExamSession | null>(() => loadActiveExamSession(sessionId));

  const examConstants = useMemo(() => {
    if (session?.constants && session.constants.length > 0) {
      return session.constants;
    }
    return loadSavedPhysicsConstants().filter((c) => c.enabled !== false);
  }, [session?.constants]);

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
      return Math.max(0, savedProgress.currentIndex);
    }
    return 0;
  });

  useEffect(() => {
    if (questions.length > 0) {
      setCurrentIndex((prev) => Math.min(Math.max(0, prev), questions.length - 1));
    }
  }, [questions.length]);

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

  // Exam UI toolbar controls
  const [paletteOpenDesktop, setPaletteOpenDesktop] = useState(true);
  const [paletteOpenMobile, setPaletteOpenMobile] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [constantsOpen, setConstantsOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [fontScaleIdx, setFontScaleIdx] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    Boolean(typeof document !== 'undefined' && document.fullscreenElement)
  );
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

  // Sync fullscreen state & attempt auto-fullscreen on mount
  useEffect(() => {
    const syncFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFs);

    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {
        // Browsers may block non-gesture fullscreen; header toggle remains available
      });
    }

    return () => {
      document.removeEventListener('fullscreenchange', syncFs);
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    try {
      if (document.fullscreenElement) {
        void document.exitFullscreen?.().catch(() => {});
      } else if (document.documentElement.requestFullscreen) {
        void document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {
      // ignore
    }
  }, []);

  const exitFullscreenQuietly = useCallback(() => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        void document.exitFullscreen().catch(() => {});
      }
    } catch {
      // ignore
    }
  }, []);

  const finalizeExam = useCallback(async () => {
    if (hasSubmittedRef.current || !session || !bank) return;
    hasSubmittedRef.current = true;
    setSubmitting(true);
    exitFullscreenQuietly();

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
  }, [
    session,
    bank,
    questions,
    saveAttempt,
    navigate,
    portalId,
    progressStorageKey,
    exitFullscreenQuietly,
  ]);

  // Persist live exam progress so refresh never loses answers or timer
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

  // Master 1-second exam timer & per-question stopwatch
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

  // Auto-submit when countdown hits 00:00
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

  // Keyboard shortcuts: Left/Right arrows, a-d / 1-4 for MCQ options
  useEffect(() => {
    if (
      !session ||
      questions.length === 0 ||
      showSubmitModal ||
      showExitModal ||
      constantsOpen ||
      infoOpen
    ) {
      return;
    }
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
  }, [session, questions, currentIndex, showSubmitModal, showExitModal, constantsOpen, infoOpen]);

  if (session && bank && questions.length === 0 && !areBundledSheetsLoaded()) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-xs font-bold text-slate-600 dark:text-slate-300">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping" />
          <span>Loading exam questions...</span>
        </div>
      </div>
    );
  }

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
            onClick={() => navigate(`/bank/${portalId}/custom-test`, { replace: true })}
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
  const fontScale = FONT_SCALE_LEVELS[fontScaleIdx];
  const isLastQuestion = currentIndex === questions.length - 1;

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

  const iconBtnCls =
    'w-7 h-7 sm:w-8 sm:h-8 rounded-lg border border-slate-600 bg-slate-800/90 text-slate-100 hover:border-blue-400 hover:bg-slate-700 flex items-center justify-center shrink-0 transition-colors';
  const activeIconBtnCls =
    'w-7 h-7 sm:w-8 sm:h-8 rounded-lg border border-blue-400 bg-blue-600 text-white flex items-center justify-center shrink-0 transition-colors';

  return (
    <div className="h-dvh bg-slate-100 dark:bg-slate-950 flex flex-col overflow-hidden">
      {/* Top Institutional TCS iON Dark-Navy System Bar */}
      <header className="h-12 bg-[#1e293b] text-white border-b border-slate-700 px-2 sm:px-4 flex flex-nowrap items-center justify-between gap-1.5 shrink-0 z-40 overflow-x-auto no-scrollbar">
        {/* Left: Exit + Exam Title + Live Digital Timer */}
        <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2.5 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => setShowExitModal(true)}
            className={iconBtnCls}
            title="Exit Exam"
            aria-label="Exit Exam"
          >
            <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          <h1 className="hidden md:block text-xs sm:text-sm font-extrabold text-white truncate max-w-[200px] lg:max-w-[300px] whitespace-nowrap tracking-tight">
            {session.title}
          </h1>

          <div
            className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 h-7 sm:h-8 rounded-md border text-[11px] sm:text-xs font-extrabold font-mono tabular-nums whitespace-nowrap shrink-0 ${
              isCriticalTime
                ? 'bg-rose-600 border-rose-400 text-white animate-pulse'
                : isLowTime
                ? 'bg-amber-500 border-amber-300 text-slate-950'
                : 'bg-slate-900/90 border-slate-600 text-emerald-400'
            }`}
            title={session.timerMode === 'countdown' ? 'Time Left' : 'Elapsed Time'}
          >
            {session.timerMode === 'countdown' ? (
              <Timer className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Clock className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="hidden sm:inline text-[10px] font-sans font-bold uppercase tracking-wider text-slate-300">
              {session.timerMode === 'countdown' ? 'Time Left:' : 'Elapsed:'}
            </span>
            <span>
              {session.timerMode === 'countdown'
                ? formatDurationSeconds(remainingSeconds)
                : formatDurationSeconds(elapsedSeconds)}
            </span>
          </div>
        </div>

        {/* Right: All 7 Tools in One Non-Wrapping Strip */}
        <div className="flex flex-nowrap items-center gap-1 sm:gap-1.5 shrink-0">
          {/* 1. Scientific Calculator */}
          <button
            type="button"
            onClick={() => setCalcOpen((v) => !v)}
            className={calcOpen ? activeIconBtnCls : iconBtnCls}
            title="Scientific Calculator"
            aria-label="Scientific Calculator"
          >
            <Calculator className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          {/* 2. Physics Constants */}
          <button
            type="button"
            onClick={() => setConstantsOpen(true)}
            className={constantsOpen ? activeIconBtnCls : iconBtnCls}
            title="Physics Constants"
            aria-label="Physics Constants"
          >
            <Atom className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          {/* 3. Text Size Toggle */}
          <button
            type="button"
            onClick={() => setFontScaleIdx((prev) => (prev + 1) % FONT_SCALE_LEVELS.length)}
            className="h-7 sm:h-8 px-1.5 sm:px-2 rounded-lg border border-slate-600 bg-slate-800/90 text-slate-100 hover:border-blue-400 text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
            title="Adjust Text Size"
            aria-label="Adjust Text Size"
          >
            {fontScale.label}
          </button>

          {/* 4. Day / Night Theme Toggle */}
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={iconBtnCls}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Day/Night Mode"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-200" />
            )}
          </button>

          {/* 5. Exam Info */}
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            className={infoOpen ? activeIconBtnCls : iconBtnCls}
            title="Question Paper & Exam Info"
            aria-label="Exam Info"
          >
            <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          {/* 6. Fullscreen Enter / Exit */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className={isFullscreen ? activeIconBtnCls : iconBtnCls}
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
          </button>

          {/* 7. Hide / Show Question Palette (Desktop + Mobile) */}
          <button
            type="button"
            onClick={() => {
              if (window.innerWidth >= 1024) {
                setPaletteOpenDesktop((v) => !v);
              } else {
                setPaletteOpenMobile((v) => !v);
              }
            }}
            className={iconBtnCls}
            title="Show / Hide Question Palette"
            aria-label="Show or Hide Question Palette"
          >
            <span className="hidden lg:inline-flex">
              {paletteOpenDesktop ? (
                <PanelRightClose className="w-4 h-4" />
              ) : (
                <PanelRightOpen className="w-4 h-4" />
              )}
            </span>
            <span className="lg:hidden inline-flex">
              <LayoutGrid className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace (Locked Viewport Height) */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left/Center Question Console */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0 bg-white dark:bg-slate-900">
          {/* TCS iON Section & Question Metadata Sub-Header Bar */}
          <div className="shrink-0 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-5 py-2 flex flex-nowrap items-center justify-between gap-2 whitespace-nowrap overflow-x-auto no-scrollbar">
            <div className="flex flex-nowrap items-center gap-2 text-xs">
              <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#2563eb] text-white text-[11px] font-bold">
                {session.portalName || 'Physics'}
              </span>
              <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
                Question No. {currentIndex + 1} of {questions.length}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-700 text-[11px] font-bold text-slate-800 dark:text-slate-200">
                {currentQuestion.type}
              </span>
            </div>

            <div className="flex flex-nowrap items-center gap-2 text-xs font-semibold tabular-nums">
              <div className="flex flex-nowrap items-center gap-1.5 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                <span className="hidden md:inline text-[11px] text-slate-500 dark:text-slate-400">
                  Marks:
                </span>
                <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                  +{weights.correctMarks}
                </span>
                <span className="text-slate-300 dark:text-slate-600">|</span>
                <span className="text-rose-600 dark:text-rose-400 font-bold">
                  -{weights.wrongMarks}
                </span>
              </div>
              <QuestionIdEyeToggle uniqueId={currentQuestion.uniqueId} />
            </div>
          </div>

          {/* Independently Scrollable Question Stage */}
          <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-5">
            <div className="max-w-5xl mx-auto">
              {(() => {
                const hasDiagram = Boolean(
                  currentQuestion.diagramSvg || currentQuestion.diagramImageUrl
                );
                return (
                  <div
                    className={
                      hasDiagram
                        ? 'flex flex-col md:flex-row gap-5 items-start min-w-0'
                        : 'space-y-5 min-w-0'
                    }
                  >
                    <div
                      className={
                        hasDiagram
                          ? 'flex-1 min-w-0 space-y-5 w-full overflow-hidden'
                          : 'space-y-5 min-w-0 overflow-hidden'
                      }
                    >
                      <div
                        className={`${fontScale.stemClass} text-slate-900 dark:text-slate-100 leading-relaxed min-w-0 overflow-x-auto`}
                      >
                        <MathText text={currentQuestion.questionText} />
                      </div>

                      {/* Answer Input Area */}
                      <div className="pt-1">
                        {currentQuestion.type === 'MCQ' && currentQuestion.options.length > 0 ? (
                          <div
                            className={`grid grid-cols-1 ${
                              hasDiagram ? 'gap-2.5' : 'xl:grid-cols-2 gap-2.5'
                            }`}
                          >
                            {currentQuestion.options.map((opt, optIdx) => {
                              const isSelected =
                                currentEntry.answer?.toLowerCase() === opt.label.toLowerCase();
                              return (
                                <div
                                  key={`${opt.label}-${optIdx}`}
                                  role="button"
                                  tabIndex={0}
                                  onClick={() => updateCurrentAnswer(opt.label)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      updateCurrentAnswer(opt.label);
                                    }
                                  }}
                                  className={`w-full text-left rounded-xl border p-3 sm:p-3.5 flex items-start gap-3 transition-all cursor-pointer min-w-0 overflow-hidden ${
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
                                  <div
                                    className={`min-w-0 flex-1 space-y-1.5 ${fontScale.optClass} text-slate-800 dark:text-slate-100 leading-relaxed overflow-x-auto`}
                                  >
                                    {opt.text && <MathText text={opt.text} inline />}
                                    {opt.imageUrl && (
                                      <ZoomableImage
                                        src={opt.imageUrl}
                                        alt={`Option ${opt.label}`}
                                        className="max-w-full max-h-44 rounded-lg border border-slate-200 dark:border-slate-700 bg-white p-1 object-contain"
                                      />
                                    )}
                                  </div>
                                </div>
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
                      <div className="w-full md:w-64 lg:w-72 shrink-0 md:sticky md:top-2">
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

          {/* Pinned TCS iON Bottom Action Console Bar */}
          <footer className="shrink-0 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-2.5 sm:px-5 py-2.5">
            <div className="max-w-5xl mx-auto flex flex-nowrap items-center justify-between gap-1.5 whitespace-nowrap">
              <div className="flex flex-nowrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleMarkAndNext}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-2 rounded-lg border border-violet-300 dark:border-violet-700 bg-violet-50 dark:bg-violet-950/40 text-violet-800 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-900/50 text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Flag className="w-3.5 h-3.5 shrink-0" />
                  <span>Mark for Review</span>
                  <span className="hidden sm:inline">&amp; Next</span>
                </button>

                <button
                  type="button"
                  onClick={handleClearResponse}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>Clear</span>
                  <span className="hidden md:inline">Response</span>
                </button>
              </div>

              <div className="flex flex-nowrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => navigateToQuestion(currentIndex - 1)}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:border-blue-400 transition-colors"
                  aria-label="Previous Question"
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">Previous</span>
                </button>

                {isLastQuestion ? (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setShowSubmitModal(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition-colors shadow-xs"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" />
                    <span>Submit</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSaveAndNext}
                    className="inline-flex items-center gap-1 px-3 sm:px-4 py-2 rounded-lg bg-[#2563eb] hover:bg-blue-700 text-white text-xs sm:text-sm font-bold transition-colors shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                    <span>Save &amp; Next</span>
                    <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  </button>
                )}
              </div>
            </div>
          </footer>
        </main>

        {/* Collapsible Right NTA Palette (with Submit button in palette footer) */}
        <NtaQuestionPalette
          questionIds={questions.map((q) => q.uniqueId)}
          responses={responses}
          currentIndex={currentIndex}
          onSelect={navigateToQuestion}
          isOpenDesktop={paletteOpenDesktop}
          onCloseDesktop={() => setPaletteOpenDesktop(false)}
          isOpenMobile={paletteOpenMobile}
          onCloseMobile={() => setPaletteOpenMobile(false)}
          onRequestSubmit={() => setShowSubmitModal(true)}
          submitting={submitting}
        />
      </div>

      {/* Scientific Calculator Floating Panel (Exact CBT HTML Calculator) */}
      <ScientificCalculatorModal isOpen={calcOpen} onClose={() => setCalcOpen(false)} />

      {/* Physics Constants Reference Modal */}
      <PhysicsConstantsModal
        isOpen={constantsOpen}
        onClose={() => setConstantsOpen(false)}
        constants={examConstants}
      />

      {/* Exam Information Modal */}
      <ExamInfoModal
        isOpen={infoOpen}
        onClose={() => setInfoOpen(false)}
        session={session}
        totalQuestions={questions.length}
        answeredCount={summaryCounts.answered}
        markedCount={summaryCounts.marked}
        unattemptedCount={summaryCounts.unattempted}
        elapsedSeconds={elapsedSeconds}
      />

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
                  exitFullscreenQuietly();
                  clearActiveExamSession(session.sessionId);
                  try {
                    sessionStorage.removeItem(progressStorageKey);
                  } catch {
                    // ignore
                  }
                  navigate(`/bank/${portalId}/custom-test`, { replace: true });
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
