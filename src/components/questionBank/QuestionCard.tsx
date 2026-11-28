import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, Hash } from 'lucide-react';
import { QuestionRecord } from '../../types/questionBank';
import { MathText, QuestionDiagram } from './MathAndDiagramRenderer';

interface QuestionCardProps {
  question: QuestionRecord;
  indexNumber?: number;
  forceExpanded?: boolean | null;
  activeTag?: string | null;
  onTagClick?: (tag: string) => void;
}

const INITIAL_VISIBLE_TAGS = 4;

export function QuestionCard({
  question,
  indexNumber,
  forceExpanded = null,
  activeTag = null,
  onTagClick,
}: QuestionCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showAllTags, setShowAllTags] = useState(false);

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
    <article className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 sm:p-4 transition-colors">
      {/* Compact Unboxed Metadata Header */}
      <div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 pb-2.5 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0">
          {indexNumber !== undefined && (
            <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              Q{indexNumber}
            </span>
          )}
          <span className="font-semibold text-blue-700 dark:text-blue-400">{question.exam}</span>
          <span>&middot;</span>
          <span className="tabular-nums">{question.year}</span>
          <span>&middot;</span>
          <span className="truncate">{question.subField}</span>
          <span>&middot;</span>
          <span className="font-medium text-slate-700 dark:text-slate-300">{question.type}</span>
          <span>&middot;</span>
          <span className="tabular-nums">{question.marksAllottedLabel}</span>
        </div>
        <span
          className="font-mono text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500 tabular-nums select-all shrink-0"
          title="Unique Question ID"
        >
          {question.uniqueId}
        </span>
      </div>

      {/* Main Content + Side Utility Rail (Diagram, Answer Key Button, Hashtags) */}
      <div className="mt-3 flex flex-col md:flex-row gap-4 items-start">
        {/* Left / Primary Column: Stem + MCQ Options or NAT Box */}
        <div className="flex-1 min-w-0 w-full space-y-3">
          <div className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-100 leading-relaxed">
            <MathText text={question.questionText} />
          </div>

          {question.type === 'MCQ' && question.options.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {question.options.map((opt) => {
                const accepted =
                  question.acceptedKeys && question.acceptedKeys.length > 0
                    ? question.acceptedKeys
                    : [question.answerKey];
                const isCorrectOpt =
                  expanded &&
                  accepted.some((k) => k.toLowerCase() === opt.label.toLowerCase());
                return (
                  <div
                    key={opt.label}
                    className={`rounded-xl border px-3 py-2 text-xs sm:text-sm flex items-start gap-2 transition-colors ${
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
                    <div className="min-w-0 flex-1 space-y-1.5 leading-relaxed">
                      {opt.text && <MathText text={opt.text} inline />}
                      {opt.imageUrl && (
                        <img
                          src={opt.imageUrl}
                          alt={`Option ${opt.label}`}
                          className="max-w-full max-h-40 rounded-lg border border-slate-200 dark:border-slate-700 bg-white p-1 object-contain"
                          loading="lazy"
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

        {/* Right Side Column: Diagram (without description) + Answer Button + Compact Tags */}
        <aside
          className={`w-full ${
            hasDiagram ? 'md:w-56 lg:w-64' : 'md:w-48 lg:w-52'
          } shrink-0 md:border-l md:border-slate-100 dark:md:border-slate-800 md:pl-3.5 flex flex-col gap-2.5`}
        >
          {hasDiagram && (
            <QuestionDiagram
              svg={question.diagramSvg}
              imageUrl={question.diagramImageUrl}
              description={question.diagramDescription}
              compact
            />
          )}

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className={`w-full inline-flex items-center justify-between gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              expanded
                ? 'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-700 dark:hover:text-blue-300'
            }`}
          >
            <span>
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
            <div className="flex flex-wrap gap-1">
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

      {/* Expandable Detailed Solution */}
      {expanded && (
        <div className="mt-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 p-3.5 space-y-1.5">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Answer Key: {question.answerKeyRaw || question.answerKey}
          </div>
          {question.solutionText && (
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <MathText text={question.solutionText} />
            </div>
          )}
        </div>
      )}
    </article>
  );
}
