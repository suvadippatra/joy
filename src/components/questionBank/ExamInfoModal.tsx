import { Info, X } from 'lucide-react';
import { ActiveExamSession } from '../../types/questionBank';
import { formatDurationSeconds } from '../../utils/questionBankScoring';

interface ExamInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: ActiveExamSession;
  totalQuestions: number;
  answeredCount: number;
  markedCount: number;
  unattemptedCount: number;
  elapsedSeconds: number;
}

export function ExamInfoModal({
  isOpen,
  onClose,
  session,
  totalQuestions,
  answeredCount,
  markedCount,
  unattemptedCount,
  elapsedSeconds,
}: ExamInfoModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs">
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-5 space-y-4 shadow-2xl"
        role="dialog"
        aria-label="Exam Information"
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
              Exam Information
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close exam info"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5 text-xs sm:text-sm">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Title
            </div>
            <div className="font-bold text-slate-900 dark:text-slate-100">{session.title}</div>
          </div>

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Scope
            </div>
            <div className="text-slate-700 dark:text-slate-300">{session.filterSummary}</div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1 tabular-nums">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Marking Scheme</div>
              <div className="font-bold text-slate-900 dark:text-slate-100">
                +{session.markingScheme.correctMarks} / -{session.markingScheme.wrongMarks}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Timer Mode</div>
              <div className="font-bold text-slate-900 dark:text-slate-100 capitalize">
                {session.timerMode} ({session.durationMinutes}m)
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 pt-1 text-center tabular-nums">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {totalQuestions}
              </div>
              <div className="text-[10px] text-slate-500">Total</div>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-2">
              <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                {answeredCount}
              </div>
              <div className="text-[10px] text-emerald-700 dark:text-emerald-300">Answered</div>
            </div>
            <div className="rounded-xl bg-violet-50 dark:bg-violet-950/40 p-2">
              <div className="text-sm font-bold text-violet-700 dark:text-violet-400">
                {markedCount}
              </div>
              <div className="text-[10px] text-violet-700 dark:text-violet-300">Marked</div>
            </div>
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-2">
              <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {unattemptedCount}
              </div>
              <div className="text-[10px] text-slate-500">Left</div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1 tabular-nums">
            <span>Time Elapsed</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
              {formatDurationSeconds(elapsedSeconds)}
            </span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
          Shortcuts: ← / → navigate questions · A–D or 1–4 select MCQ options.
        </div>
      </div>
    </div>
  );
}
