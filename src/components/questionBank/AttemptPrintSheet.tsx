import { format } from 'date-fns';
import { QuestionBankAttempt } from '../../types/questionBank';
import { formatDurationSeconds, GradedQuestionResult } from '../../utils/questionBankScoring';
import { MathText } from './MathAndDiagramRenderer';
import { sanitizeSvgMarkup } from '../../utils/svgSanitizer';

interface AttemptPrintSheetProps {
  attempt: QuestionBankAttempt;
  results: GradedQuestionResult[];
  includeSolutions: boolean;
  includeUserResponses: boolean;
}

export function AttemptPrintSheet({
  attempt,
  results,
  includeSolutions,
  includeUserResponses,
}: AttemptPrintSheetProps) {
  return (
    <div className="qb-print-only text-slate-900 bg-white">
      {/* Header Summary */}
      <div className="border-b-2 border-slate-900 pb-3 mb-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              {attempt.portalName} &middot; Selective Exam Report
            </p>
            <h1 className="text-xl font-bold text-slate-900 mt-0.5">{attempt.testTitle}</h1>
            <p className="text-xs text-slate-600 mt-1">
              Date: {format(new Date(attempt.date), 'dd MMM yyyy, hh:mm a')} &middot;{' '}
              {attempt.stats.totalQuestions} Questions &middot; Time:{' '}
              {formatDurationSeconds(attempt.timeTakenSeconds)} ({attempt.timerMode})
            </p>
          </div>

          {includeUserResponses && (
            <div className="text-right text-xs tabular-nums shrink-0 border border-slate-300 rounded-lg px-3 py-2">
              <div className="font-bold text-sm">
                Score: {attempt.stats.score} / {attempt.stats.maxScore}
              </div>
              <div className="text-slate-700 mt-0.5">
                Accuracy: {attempt.stats.accuracy}% ({attempt.stats.correct}C / {attempt.stats.wrong}W /{' '}
                {attempt.stats.unattempted}U)
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Question Items */}
      <div className="space-y-5">
        {results.map((item, idx) => {
          const q = item.question;
          if (!q) {
            return (
              <div
                key={item.questionId}
                className="border border-slate-300 rounded-lg p-3 text-xs text-slate-600 break-inside-avoid"
              >
                Q{idx + 1}: Question record ({item.questionId}) is no longer present in bundled sheets.
              </div>
            );
          }

          return (
            <section
              key={item.questionId}
              className="border-b border-slate-300 pb-4 break-inside-avoid"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 mb-1.5">
                <div>
                  <strong className="text-slate-900">Q{idx + 1}.</strong> {q.exam} ({q.year}) &middot;{' '}
                  {q.field} / {q.subField} &middot; {q.type}
                </div>
                <span className="font-mono">{q.uniqueId}</span>
              </div>

              <div className={q.diagramSvg || q.diagramImageUrl ? 'flex items-start gap-4' : ''}>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] leading-relaxed text-slate-900">
                    <MathText text={q.questionText} />
                  </div>

                  {q.type === 'MCQ' && q.options.length > 0 && (
                    <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12px]">
                      {q.options.map((opt, optIdx) => (
                        <div key={`${opt.label}-${optIdx}`} className="flex items-start gap-1.5">
                          <span className="font-semibold">({opt.label})</span>
                          <div className="min-w-0 flex-1 space-y-1">
                            {opt.text && <MathText text={opt.text} inline />}
                            {opt.imageUrl && (
                              <img
                                src={opt.imageUrl}
                                alt={`Option ${opt.label}`}
                                className="max-w-full max-h-28 object-contain"
                              />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {(q.diagramImageUrl || q.diagramSvg) && (
                  <div className="w-44 shrink-0 border border-slate-200 rounded-lg p-1.5 bg-white">
                    {q.diagramImageUrl ? (
                      <img
                        src={q.diagramImageUrl}
                        alt={q.diagramDescription || 'Question figure'}
                        className="w-full max-h-40 object-contain"
                      />
                    ) : q.diagramSvg ? (
                      <div
                        className="qb-svg-container w-full [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-h-40"
                        aria-label={q.diagramDescription || 'Question figure'}
                        dangerouslySetInnerHTML={{
                          __html: sanitizeSvgMarkup(q.diagramSvg) || '',
                        }}
                      />
                    ) : null}
                  </div>
                )}
              </div>

              {(includeUserResponses || includeSolutions) && (
                <div className="mt-2.5 pt-2 border-t border-dashed border-slate-300 text-[12px] space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    {includeSolutions && (
                      <span>
                        <strong>Answer Key:</strong> {q.answerKeyRaw || q.answerKey}
                      </span>
                    )}
                    {includeUserResponses && (
                      <span>
                        <strong>Your Response:</strong>{' '}
                        {item.userAnswer ? item.userAnswer : 'Unattempted'} ({item.outcome.toUpperCase()},{' '}
                        {item.marksDelta > 0 ? `+${item.marksDelta}` : item.marksDelta} marks)
                      </span>
                    )}
                  </div>

                  {includeSolutions && q.solutionText && (
                    <div className="text-[12px] text-slate-800 leading-relaxed space-y-1">
                      <strong className="block">Solution:</strong>
                      <MathText text={q.solutionText} />
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
