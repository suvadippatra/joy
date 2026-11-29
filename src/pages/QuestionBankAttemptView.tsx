import { useState, useMemo, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import {
  Printer,
  RotateCcw,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Clock,
  History,
  Search,
  X,
  FileText,
  FileCode2,
  Download,
  Loader2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import Header from '../components/Header';
import { useQuestionBank } from '../hooks/useQuestionBank';
import { areBundledSheetsLoaded } from '../data/questionBank/registry';
import {
  saveActiveExamSession,
  useQuestionBankHistory,
} from '../hooks/useQuestionBankHistory';
import {
  formatDurationSeconds,
  GradedOutcome,
  gradeQuestionBankAttempt,
} from '../utils/questionBankScoring';
import { ActiveExamSession, QuestionRecord } from '../types/questionBank';
import { MathText, QuestionDiagram, ZoomableImage } from '../components/questionBank/MathAndDiagramRenderer';
import { QuestionIdEyeToggle } from '../components/questionBank/QuestionIdEyeToggle';
import { AttemptPrintSheet } from '../components/questionBank/AttemptPrintSheet';
import { DirectExportModal, DirectExportMode } from '../components/questionBank/DirectExportModal';
import { downloadElementAsPdf } from '../utils/pdfDocumentExporter';

type ReviewFilter = 'all' | GradedOutcome;

export default function QuestionBankAttemptView() {
  const { portalId = 'advanced-physics', attemptId = '' } = useParams<{
    portalId: string;
    attemptId: string;
  }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const bank = useQuestionBank(portalId);
  const { getAttemptById, loading } = useQuestionBankHistory(portalId);

  const attempt = getAttemptById(attemptId);

  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [breakdownScope, setBreakdownScope] = useState<'auto' | 'field' | 'subField'>('auto');
  const [includeSolutionsInPrint, setIncludeSolutionsInPrint] = useState(true);
  const [includeResponsesInPrint, setIncludeResponsesInPrint] = useState(true);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportModalMode, setExportModalMode] = useState<DirectExportMode>('qp');
  const [downloadingReportPdf, setDownloadingReportPdf] = useState(false);

  const handleBack = useCallback(() => {
    navigate(`/bank/${portalId}/history`);
  }, [navigate, portalId]);

  const graded = useMemo(() => {
    if (!attempt || !bank) return null;
    return gradeQuestionBankAttempt(
      attempt.questionIds,
      attempt.responses,
      bank.questionMap,
      attempt.markingScheme,
      attempt.timeTakenSeconds
    );
  }, [attempt, bank]);

  const attemptQuestions = useMemo(() => {
    if (!graded) return [];
    const list: QuestionRecord[] = [];
    for (const r of graded.results) {
      if (r.question) list.push(r.question);
    }
    return list;
  }, [graded]);

  const handlePrint = useCallback(() => {
    document.body.classList.add('qb-printing');
    const cleanup = () => {
      document.body.classList.remove('qb-printing');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(cleanup, 1200);
    }, 80);
  }, []);

  const handleDownloadReportPdf = useCallback(async () => {
    if (downloadingReportPdf || !attempt) return;
    const sheetEl = document.querySelector('.qb-print-only') as HTMLElement | null;
    if (!sheetEl) {
      handlePrint();
      return;
    }
    setDownloadingReportPdf(true);
    try {
      const safeTitle = (attempt.testTitle || 'Exam_Report')
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .replace(/_+/g, '_');
      await downloadElementAsPdf(sheetEl, `${safeTitle}_Report.pdf`);
    } finally {
      setDownloadingReportPdf(false);
    }
  }, [downloadingReportPdf, attempt, handlePrint]);

  const isWaitingForSheets = Boolean(
    attempt && bank && bank.questions.length === 0 && !areBundledSheetsLoaded()
  );

  // Auto-trigger print if navigated with ?print=1
  useEffect(() => {
    if (!loading && !isWaitingForSheets && attempt && graded && searchParams.get('print') === '1') {
      setSearchParams({}, { replace: true });
      handlePrint();
    }
  }, [loading, isWaitingForSheets, attempt, graded, searchParams, setSearchParams, handlePrint]);

  const handleRetake = () => {
    if (!attempt) return;
    const sessionId = `qb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const session: ActiveExamSession = {
      sessionId,
      portalId: attempt.portalId,
      portalName: attempt.portalName,
      title: attempt.testTitle,
      createdAt: new Date().toISOString(),
      timerMode: attempt.timerMode,
      durationMinutes: attempt.durationMinutes,
      markingScheme: attempt.markingScheme,
      questionIds: attempt.questionIds,
      filterSummary: attempt.filterSummary,
    };
    saveActiveExamSession(session);
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        void document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {
      // ignore
    }
    navigate(`/bank/${portalId}/exam/${sessionId}`);
  };

  if (loading || isWaitingForSheets) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Header title="Exam Analysis" showBack onBack={() => navigate(`/bank/${portalId}/history`)} />
        <main className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </main>
      </div>
    );
  }

  if (!attempt || !bank || !graded) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Header title="Exam Analysis" showBack onBack={() => navigate(`/bank/${portalId}/history`)} />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 max-w-md text-center space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Attempt Record Not Found
            </h2>
            <button
              type="button"
              onClick={() => navigate(`/bank/${portalId}/history`)}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
            >
              Back to Exam History
            </button>
          </div>
        </main>
      </div>
    );
  }

  const filteredResults = graded.results.filter((r) => {
    if (reviewFilter !== 'all' && r.outcome !== reviewFilter) return false;
    const term = searchQuery.trim().toLowerCase();
    if (!term) return true;
    const q = r.question;
    if (!q) return r.questionId.toLowerCase().includes(term);
    return (
      q.questionText.toLowerCase().includes(term) ||
      q.uniqueId.toLowerCase().includes(term) ||
      q.field.toLowerCase().includes(term) ||
      q.subField.toLowerCase().includes(term) ||
      q.tags.some((t) => t.toLowerCase().includes(term)) ||
      q.options.some((o) => o.text.toLowerCase().includes(term))
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <div className="qb-screen-only flex-1 flex flex-col">
        <Header
          title="Exam Analysis & Solutions"
          showBack
          onBack={handleBack}
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Top Title & Action Bar */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                {attempt.testTitle}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span>{attempt.portalName}</span>
                <span>&middot;</span>
                <span>{format(new Date(attempt.date), 'dd MMM yyyy, hh:mm a')}</span>
                <span>&middot;</span>
                <span className="capitalize">{attempt.timerMode} mode</span>
                <span>&middot;</span>
                <span>
                  +{attempt.markingScheme.correctMarks} / -{attempt.markingScheme.wrongMarks}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setExportModalMode('qp');
                  setExportModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-400 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors"
              >
                <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Download QP PDF</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setExportModalMode('cbt');
                  setExportModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-400 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors"
              >
                <FileCode2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Export CBT HTML</span>
              </button>

              <button
                type="button"
                disabled={downloadingReportPdf}
                onClick={handleDownloadReportPdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                {downloadingReportPdf ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>Report PDF</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-400 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors"
              >
                <Printer className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Print Report</span>
              </button>

              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-400 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake</span>
              </button>

              <button
                type="button"
                onClick={() => navigate(`/bank/${portalId}/history`)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold"
              >
                <History className="w-4 h-4" />
                <span>History</span>
              </button>
            </div>
          </section>

          {/* Print Configuration Bar */}
          <div className="flex flex-wrap items-center gap-4 px-1 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Print Options:</span>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeSolutionsInPrint}
                onChange={(e) => setIncludeSolutionsInPrint(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Include Answer Keys &amp; Detailed Solutions</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeResponsesInPrint}
                onChange={(e) => setIncludeResponsesInPrint(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Include Score Summary &amp; My Responses</span>
            </label>
          </div>

          {/* Performance KPI Cards */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Score</div>
              <div className="mt-1 text-2xl font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                {graded.stats.score}{' '}
                <span className="text-sm font-semibold text-slate-400">
                  / {graded.stats.maxScore}
                </span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Accuracy</div>
              <div className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {graded.stats.accuracy}%
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Correct / Wrong / Skipped
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-bold tabular-nums">
                <span className="text-emerald-600 dark:text-emerald-400">
                  {graded.stats.correct}
                </span>
                <span className="text-slate-300 dark:text-slate-700 mx-1">/</span>
                <span className="text-rose-600 dark:text-rose-400">{graded.stats.wrong}</span>
                <span className="text-slate-300 dark:text-slate-700 mx-1">/</span>
                <span className="text-slate-500 dark:text-slate-400">
                  {graded.stats.unattempted}
                </span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Time Taken
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                {formatDurationSeconds(attempt.timeTakenSeconds)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                Avg {graded.stats.avgTimeSeconds}s / question
              </div>
            </div>
          </section>

          {/* Field / Sub-Field Performance Breakdown */}
          {graded.fieldBreakdown.length > 0 && (() => {
            const effectiveScope =
              breakdownScope === 'auto'
                ? graded.fieldBreakdown.length <= 1 && graded.subFieldBreakdown.length > 1
                  ? 'subField'
                  : 'field'
                : breakdownScope;
            const activeBreakdown =
              effectiveScope === 'subField' ? graded.subFieldBreakdown : graded.fieldBreakdown;

            return (
              <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {effectiveScope === 'subField' ? 'Sub-Field Breakdown' : 'Field-Wise Breakdown'}
                  </h3>

                  {graded.subFieldBreakdown.length > 1 && (
                    <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setBreakdownScope('field')}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                          effectiveScope === 'field'
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        By Field ({graded.fieldBreakdown.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setBreakdownScope('subField')}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                          effectiveScope === 'subField'
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        By Sub-Field ({graded.subFieldBreakdown.length})
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  <div className="lg:col-span-6 h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={activeBreakdown}
                        margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                        <XAxis
                          dataKey="field"
                          tick={{ fontSize: 10 }}
                          tickFormatter={(v: string) => (v.length > 14 ? `${v.slice(0, 13)}…` : v)}
                        />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="correct" name="Correct" fill="#10b981" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="wrong" name="Wrong" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                        <Bar
                          dataKey="unattempted"
                          name="Unattempted"
                          fill="#94a3b8"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="lg:col-span-6 overflow-x-auto max-h-60 overflow-y-auto">
                    <table className="w-full text-left text-xs tabular-nums">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                          <th className="py-2 pr-3 font-semibold">
                            {effectiveScope === 'subField' ? 'Sub-Field' : 'Field'}
                          </th>
                          <th className="py-2 px-2 font-semibold text-right">C / W / U</th>
                          <th className="py-2 px-2 font-semibold text-right">Score</th>
                          <th className="py-2 pl-2 font-semibold text-right">Accuracy</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {activeBreakdown.map((fb) => (
                          <tr key={fb.field}>
                            <td className="py-2.5 pr-3 font-semibold text-slate-800 dark:text-slate-200">
                              {fb.field}
                            </td>
                            <td className="py-2.5 px-2 text-right text-slate-600 dark:text-slate-300">
                              {fb.correct} / {fb.wrong} / {fb.unattempted}
                            </td>
                            <td className="py-2.5 px-2 text-right font-semibold text-blue-600 dark:text-blue-400">
                              {fb.score}/{fb.maxScore}
                            </td>
                            <td className="py-2.5 pl-2 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                              {fb.accuracy}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            );
          })()}

          {/* Questions & Detailed Solutions Review */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Questions &amp; Solutions Review
              </h3>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search questions, #tags..."
                    className="w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-xs">
                  {(
                    [
                      { id: 'all', label: `All (${graded.results.length})` },
                      { id: 'correct', label: `Correct (${graded.stats.correct})` },
                      { id: 'wrong', label: `Wrong (${graded.stats.wrong})` },
                      { id: 'unattempted', label: `Skipped (${graded.stats.unattempted})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setReviewFilter(tab.id)}
                      className={`px-2.5 py-1 rounded-md font-semibold tabular-nums transition-colors ${
                        reviewFilter === tab.id
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3.5">
              {filteredResults.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    No matching questions found.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setReviewFilter('all');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                  >
                    Show All Questions
                  </button>
                </div>
              ) : (
                filteredResults.map((item) => {
                const originalIndex = graded.results.findIndex(
                  (r) => r.questionId === item.questionId
                );
                const q = item.question;

                if (!q) {
                  return (
                    <div
                      key={item.questionId}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 text-sm text-slate-500"
                    >
                      Question {originalIndex + 1} ({item.questionId}) is no longer available in
                      bundled sheets.
                    </div>
                  );
                }

                return (
                  <article
                    key={item.questionId}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 sm:p-5 space-y-3.5 overflow-hidden"
                  >
                    {/* Header Metadata */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-500 dark:text-slate-400">
                        <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                          Q{originalIndex + 1}
                        </span>
                        <span className="font-semibold text-blue-700 dark:text-blue-400">
                          {q.exam} ({q.year})
                        </span>
                        <span>&middot;</span>
                        <span>
                          {q.field} / {q.subField}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 tabular-nums font-semibold">
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-normal">
                          <Clock className="w-3.5 h-3.5" />
                          {formatDurationSeconds(item.timeSpentSeconds)}
                        </span>

                        {item.outcome === 'correct' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="w-4 h-4" />
                            Correct (+{item.marksDelta})
                          </span>
                        ) : item.outcome === 'wrong' ? (
                          <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                            <XCircle className="w-4 h-4" />
                            Wrong ({item.marksDelta})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                            <MinusCircle className="w-4 h-4" />
                            Skipped (0)
                          </span>
                        )}

                        <QuestionIdEyeToggle uniqueId={q.uniqueId} />
                      </div>
                    </div>

                    {/* Question Stem + Options (Left) & Side Diagram (Right) */}
                    {(() => {
                      const hasDiagram = Boolean(q.diagramSvg || q.diagramImageUrl);
                      return (
                        <div className={hasDiagram ? 'flex flex-col md:flex-row gap-4 items-start min-w-0' : 'space-y-3 min-w-0'}>
                          <div className={hasDiagram ? 'flex-1 min-w-0 space-y-3 w-full overflow-hidden' : 'space-y-3 min-w-0 overflow-hidden'}>
                            <div className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-100 leading-relaxed min-w-0 cbt-no-vscroll">
                              <MathText text={q.questionText} />
                            </div>

                            {q.type === 'MCQ' && q.options.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {q.options.map((opt, optIdx) => {
                                  const accepted =
                                    q.acceptedKeys && q.acceptedKeys.length > 0
                                      ? q.acceptedKeys
                                      : [q.answerKey];
                                  const isKey = accepted.some(
                                    (k) => k.toLowerCase() === opt.label.toLowerCase()
                                  );
                                  const isUser =
                                    item.userAnswer?.toLowerCase() === opt.label.toLowerCase();
                                  let cls =
                                    'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-200';
                                  if (isKey) {
                                    cls =
                                      'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30 dark:border-emerald-600 text-slate-900 dark:text-slate-100';
                                  } else if (isUser && !isKey) {
                                    cls =
                                      'border-rose-500 bg-rose-50/80 dark:bg-rose-950/30 dark:border-rose-600 text-slate-900 dark:text-slate-100';
                                  }
                                  return (
                                    <div
                                      key={`${opt.label}-${optIdx}`}
                                      className={`rounded-xl border px-3 py-2.5 text-xs sm:text-sm flex items-center gap-2.5 min-w-0 overflow-hidden ${cls}`}
                                    >
                                      <span className="font-bold uppercase shrink-0">({opt.label})</span>
                                      <div className="min-w-0 flex-1 space-y-1.5 cbt-no-vscroll py-0.5">
                                        {opt.text && <MathText text={opt.text} inline />}
                                        {opt.imageUrl && (
                                          <ZoomableImage
                                            src={opt.imageUrl}
                                            alt={`Option ${opt.label}`}
                                            className="max-w-full max-h-40 rounded-lg border border-slate-200 dark:border-slate-700 bg-white p-1 object-contain"
                                          />
                                        )}
                                      </div>
                                      {isKey && (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                      )}
                                      {isUser && !isKey && (
                                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {hasDiagram && (
                            <div className="w-full md:w-56 lg:w-64 shrink-0">
                              <QuestionDiagram
                                svg={q.diagramSvg}
                                imageUrl={q.diagramImageUrl}
                                description={q.diagramDescription}
                                compact
                              />
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Answer Summary & Full Solution */}
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 p-3.5 sm:p-4 space-y-2 overflow-hidden min-w-0">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          Answer Key: {q.answerKeyRaw || q.answerKey}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300">
                          Your Answer:{' '}
                          <strong className="font-mono">
                            {item.userAnswer ? item.userAnswer : 'Unattempted'}
                          </strong>
                        </span>
                      </div>

                      {q.solutionText && (
                        <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed pt-1 min-w-0 cbt-no-vscroll break-words">
                          <MathText text={q.solutionText} />
                        </div>
                      )}
                    </div>
                  </article>
                );
              }))}
            </div>
          </section>
        </main>
      </div>

      {/* Dedicated Print Sheet */}
      <AttemptPrintSheet
        attempt={attempt}
        results={graded.results}
        includeSolutions={includeSolutionsInPrint}
        includeUserResponses={includeResponsesInPrint}
      />

      <DirectExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        mode={exportModalMode}
        questions={attemptQuestions}
        defaultTitle={attempt.testTitle}
        defaultSubtitle={attempt.portalName}
        defaultDurationMinutes={attempt.durationMinutes}
        defaultCorrectMarks={attempt.markingScheme.correctMarks}
        defaultWrongMarks={attempt.markingScheme.wrongMarks}
      />
    </div>
  );
}
