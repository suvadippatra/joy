import { memo, useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, Hash } from 'lucide-react';
import { QuestionRecord } from '../../types/questionBank';
import { MathText, QuestionDiagram, ZoomableImage } from './MathAndDiagramRenderer';
import { QuestionIdEyeToggle } from './QuestionIdEyeToggle';

interface QuestionCardProps {
  question: QuestionRecord;
  indexNumber?: number;
  forceExpanded?: boolean | null;
  activeTag?: string | null;
  onTagClick?: (tag: string) => void;
}

const INITIAL_VISIBLE_TAGS = 4;

export const QuestionCard = memo(function QuestionCard({
  question,
  indexNumber,
  forceExpanded = null,
  activeTag = null,
  onTagClick,
}: QuestionCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showAllTags, setShowAllTags] = useState(false);
  const [mobileTagsOpen, setMobileTagsOpen] = useState(false);

  useEffect(() => {
    if (forceExpanded !== null) {
      setExpanded(forceExpanded);
    }
  }, [forceExpanded]);

  const hasDiagram = Boolean(question.diagramSvg || question.diagramImageUrl);
  const visibleTags = showAllTags
    ? question.tags
    : question.tags.slice(0, INITIAL_VISIBLE_TAGS);
  const hiddenTagCount = Math.max(0, question.tags.length - INITIAL_VISIBLE_TAGS);

  return (
    <article className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 sm:p-4 transition-colors overflow-hidden">
      {/* Compact Unboxed Metadata Header */}
      <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-800/80 min-w-0">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0">
          {indexNumber !== undefined && (
            <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              Q{indexNumber}
            </span>
          )}
          <span className="font-semibold text-blue-700 dark:text-blue-400">{question.exam}</span>
          <span>&middot;</span>
          <span className="tabular-nums">{question.year}</span>
          <span className="hidden xs:inline sm:inline">&middot;</span>
          <span className="hidden xs:inline sm:inline truncate max-w-[160px] sm:max-w-none">
            {question.subField}
          </span>
          <span>&middot;</span>
          <span className="font-medium text-slate-700 dark:text-slate-300">{question.type}</span>
          <span className="hidden sm:inline">&middot;</span>
          <span className="hidden sm:inline tabular-nums">{question.marksAllottedLabel}</span>
        </div>
        <QuestionIdEyeToggle uniqueId={question.uniqueId} />
      </div>

      {/* Main Content + Side Utility Rail (Diagram, Answer Key Button, Hashtags) */}
      <div
        className={`mt-2.5 sm:mt-3 flex flex-col ${
          hasDiagram ? 'md:flex-row' : 'lg:flex-row'
        } gap-3 sm:gap-4 items-start min-w-0`}
      >
        {/* Left / Primary Column: Stem + MCQ Options or NAT Box */}
        <div className="flex-1 min-w-0 w-full space-y-2.5 sm:space-y-3 overflow-hidden">
          <div className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-100 leading-relaxed min-w-0 overflow-x-auto">
            <MathText text={question.questionText} />
          </div>

          {question.type === 'MCQ' && question.options.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
              {question.options.map((opt, optIdx) => {
                const accepted =
                  question.acceptedKeys && question.acceptedKeys.length > 0
                    ? question.acceptedKeys
                    : [question.answerKey];
                const isCorrectOpt =
                  expanded &&
                  accepted.some((k) => k.toLowerCase() === opt.label.toLowerCase());
                return (
                  <div
                    key={`${opt.label}-${optIdx}`}
                    className={`rounded-xl border px-2.5 sm:px-3 py-2 text-xs sm:text-sm flex items-start gap-2 transition-colors min-w-0 overflow-hidden ${
                      isCorrectOpt
                        ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 dark:border-emerald-600 text-slate-900 dark:text-slate-100'
                        : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span
                      className={`font-semibold uppercase shrink-0 tabular-nums ${
                        isCorrectOpt
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      ({opt.label})
                    </span>
                    <div className="min-w-0 flex-1 space-y-1.5 leading-relaxed overflow-x-auto">
                      {opt.text && <MathText text={opt.text} inline />}
                      {opt.imageUrl && (
                        <ZoomableImage
                          src={opt.imageUrl}
                          alt={`Option ${opt.label}`}
                          className="max-w-full max-h-40 rounded-lg border border-slate-200 dark:border-slate-700 bg-white p-1 object-contain"
                        />
                      )}
                    </div>
                    {isCorrectOpt && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-800 dark:text-slate-200">NAT:</span>{' '}
              {question.natInputSpec || 'Enter numerical value'}
            </div>
          )}
        </div>

        {/* Right Side Column (Desktop / Tablet-with-Diagram) or Bottom Compact Action Strip */}
        <aside
          className={`w-full shrink-0 flex flex-col gap-2 ${
            hasDiagram
              ? 'md:w-56 lg:w-64 md:border-l md:border-slate-100 dark:md:border-slate-800 md:pl-3.5'
              : 'lg:w-48 lg:border-l lg:border-slate-100 dark:lg:border-slate-800 lg:pl-3.5'
          }`}
        >
          {hasDiagram && (
            <QuestionDiagram
              svg={question.diagramSvg}
              imageUrl={question.diagramImageUrl}
              description={question.diagramDescription}
              compact
            />
          )}

          {/* Answer Button + Collapsible Tags Toggle */}
          <div className={`flex items-center gap-2 ${hasDiagram ? 'md:block' : 'lg:block'}`}>
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className={`flex-1 ${
                hasDiagram ? 'md:w-full' : 'lg:w-full'
              } inline-flex items-center justify-between gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors min-w-0 ${
                expanded
                  ? 'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-700 dark:hover:text-blue-300'
              }`}
            >
              <span className="truncate">
                {expanded
                  ? `Key: ${question.answerKeyRaw || question.answerKey}`
                  : 'Answer & Solution'}
              </span>
              {expanded ? (
                <ChevronUp className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
              )}
            </button>

            {question.tags.length > 0 && (
              <button
                type="button"
                onClick={() => setMobileTagsOpen((v) => !v)}
                className={`${
                  hasDiagram ? 'md:hidden' : 'lg:hidden'
                } inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-semibold border shrink-0 transition-colors tabular-nums ${
                  mobileTagsOpen
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300'
                }`}
                aria-label="Toggle question tags"
              >
                <Hash className="w-3 h-3" />
                <span>{question.tags.length}</span>
              </button>
            )}
          </div>

          {/* Tags: always visible on right rail, toggled via #N button when in bottom strip */}
          {question.tags.length > 0 && (
            <div
              className={`${mobileTagsOpen ? 'flex' : 'hidden'} ${
                hasDiagram ? 'md:flex' : 'lg:flex'
              } flex-wrap gap-1`}
            >
              {visibleTags.map((tag) => {
                const isActive = activeTag?.toLowerCase() === tag.toLowerCase();
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => onTagClick?.(tag)}
                    className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[11px] font-medium transition-colors text-left ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40'
                    }`}
                  >
                    <Hash className="w-2.5 h-2.5 opacity-70 shrink-0" />
                    <span className="truncate max-w-[165px]">{tag}</span>
                  </button>
                );
              })}
              {hiddenTagCount > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAllTags((prev) => !prev)}
                  className="px-1.5 py-0.5 rounded-md text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {showAllTags ? 'Less' : `+${hiddenTagCount}`}
                </button>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* Expandable Detailed Solution — Overflow Hardened */}
      {expanded && (
        <div className="mt-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 p-3 sm:p-3.5 space-y-1.5 overflow-hidden min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              Answer Key: {question.answerKeyRaw || question.answerKey}
            </span>
          </div>
          {question.solutionText && (
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed min-w-0 overflow-x-auto break-words">
              <MathText text={question.solutionText} />
            </div>
          )}
        </div>
      )}
    </article>
  );
});
