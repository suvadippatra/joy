import { X, Send } from 'lucide-react';
import { NtaQuestionStatus, QuestionResponseEntry } from '../../types/questionBank';

interface NtaQuestionPaletteProps {
  questionIds: string[];
  responses: Record<string, QuestionResponseEntry>;
  currentIndex: number;
  onSelect: (index: number) => void;
  isOpenDesktop?: boolean;
  onCloseDesktop?: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  onRequestSubmit?: () => void;
  submitting?: boolean;
}

export function getStatusButtonClass(status: NtaQuestionStatus, isCurrent: boolean): string {
  const ring = isCurrent
    ? 'ring-2 ring-offset-2 ring-blue-600 dark:ring-blue-400 dark:ring-offset-slate-900'
    : '';

  switch (status) {
    case 'answered':
      return `bg-emerald-600 text-white border-emerald-700 rounded-t-xl rounded-b-sm ${ring}`;
    case 'not_answered':
      return `bg-rose-600 text-white border-rose-700 rounded-b-xl rounded-t-sm ${ring}`;
    case 'marked':
      return `bg-violet-600 text-white border-violet-700 rounded-full ${ring}`;
    case 'answered_marked':
      return `bg-violet-700 text-white border-emerald-400 rounded-full relative ${ring}`;
    case 'not_visited':
    default:
      return `bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 rounded-lg ${ring}`;
  }
}

export function NtaQuestionPalette({
  questionIds,
  responses,
  currentIndex,
  onSelect,
  isOpenDesktop = true,
  onCloseDesktop,
  isOpenMobile = false,
  onCloseMobile,
  onRequestSubmit,
  submitting = false,
}: NtaQuestionPaletteProps) {
  const counts: Record<NtaQuestionStatus, number> = {
    not_visited: 0,
    not_answered: 0,
    answered: 0,
    marked: 0,
    answered_marked: 0,
  };

  for (const qId of questionIds) {
    const st = responses[qId]?.status || 'not_visited';
    counts[st]++;
  }

  const renderContent = (mode: 'desktop' | 'mobile') => (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-l border-slate-300 dark:border-slate-800">
      {/* Top Palette Header */}
      <div className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800/90 border-b border-slate-300 dark:border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
            C
          </div>
          <div className="min-w-0">
            <h2 className="text-xs font-extrabold text-slate-900 dark:text-slate-100 truncate">
              Candidate Console
            </h2>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
              {questionIds.length} Questions Total
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={mode === 'desktop' ? onCloseDesktop : onCloseMobile}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
          aria-label="Hide palette"
          title="Hide Palette"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Dual-Coded NTA Status Legend */}
      <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px] text-slate-700 dark:text-slate-300 bg-slate-50/60 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 shrink-0 flex items-center justify-center font-bold tabular-nums bg-emerald-600 text-white rounded-t-lg rounded-b-sm shadow-2xs">
            {counts.answered}
          </span>
          <span className="font-medium">Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 shrink-0 flex items-center justify-center font-bold tabular-nums bg-rose-600 text-white rounded-b-lg rounded-t-sm shadow-2xs">
            {counts.not_answered}
          </span>
          <span className="font-medium">Not Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 shrink-0 flex items-center justify-center font-bold tabular-nums bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-md">
            {counts.not_visited}
          </span>
          <span className="font-medium">Not Visited</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 shrink-0 flex items-center justify-center font-bold tabular-nums bg-violet-600 text-white rounded-full shadow-2xs">
            {counts.marked}
          </span>
          <span className="font-medium">Marked</span>
        </div>
        <div className="col-span-2 flex items-center gap-2">
          <span className="w-6 h-6 shrink-0 relative flex items-center justify-center font-bold tabular-nums bg-violet-700 text-white rounded-full shadow-2xs">
            {counts.answered_marked}
            <span className="w-2 h-2 rounded-full bg-emerald-400 absolute -bottom-0.5 -right-0.5 border border-white dark:border-slate-900" />
          </span>
          <span className="font-medium">Answered &amp; Marked for Review</span>
        </div>
      </div>

      {/* TCS iON Section Banner */}
      <div className="px-3.5 py-1.5 bg-[#2563eb] text-white text-[11px] font-bold tracking-wide uppercase">
        Choose a Question
      </div>

      {/* Number Grid */}
      <div className="flex-1 overflow-y-auto p-3.5 bg-blue-50/30 dark:bg-slate-900/80">
        <div className="grid grid-cols-5 gap-2">
          {questionIds.map((qId, idx) => {
            const st = responses[qId]?.status || 'not_visited';
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={qId}
                type="button"
                onClick={() => {
                  onSelect(idx);
                  if (mode === 'mobile') onCloseMobile?.();
                }}
                className={`h-9 border text-xs font-bold tabular-nums flex items-center justify-center transition-transform active:scale-95 ${getStatusButtonClass(
                  st,
                  isCurrent
                )}`}
                aria-label={`Question ${idx + 1}, status ${st.replace('_', ' ')}`}
              >
                {idx + 1}
                {st === 'answered_marked' && (
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 absolute -bottom-0.5 -right-0.5 border border-white dark:border-slate-900" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit Test Button at Bottom of Palette */}
      {onRequestSubmit && (
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950/80">
          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              if (mode === 'mobile') onCloseMobile?.();
              onRequestSubmit();
            }}
            className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-xs"
          >
            <Send className="w-4 h-4" />
            <span>Submit Exam</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Locked Sidebar (Collapsible) */}
      {isOpenDesktop && (
        <aside className="hidden lg:block w-76 xl:w-80 shrink-0 h-full">
          {renderContent('desktop')}
        </aside>
      )}

      {/* Mobile Slide-Over Drawer */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end bg-slate-950/50 backdrop-blur-xs"
          onClick={onCloseMobile}
        >
          <div
            className="w-80 max-w-[85vw] h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderContent('mobile')}
          </div>
        </div>
      )}
    </>
  );
}
