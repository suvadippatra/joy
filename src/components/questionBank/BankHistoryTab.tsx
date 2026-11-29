import { useState, useRef, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import {
  FileText,
  FileCode2,
  Printer,
  RotateCcw,
  Trash2,
  Clock,
  Timer,
  CheckCircle2,
  Search,
  X,
  Download,
  Upload,
} from 'lucide-react';
import {
  ActiveExamSession,
  ParsedPortalBank,
  QuestionBankAttempt,
  QuestionRecord,
} from '../../types/questionBank';
import { formatDurationSeconds } from '../../utils/questionBankScoring';
import {
  getRawHistoryCompactTxt,
  importRawHistoryCompactTxt,
  saveActiveExamSession,
} from '../../hooks/useQuestionBankHistory';
import { DirectExportModal, DirectExportMode } from './DirectExportModal';
import { ensureBundledSheetsLoaded, getParsedPortalBank } from '../../data/questionBank/registry';

interface BankHistoryTabProps {
  portalId: string;
  bank?: ParsedPortalBank | null;
  attempts: QuestionBankAttempt[];
  onDeleteAttempt: (attemptId: string) => Promise<void>;
  onGoToBuilder: () => void;
}

export function BankHistoryTab({
  portalId,
  bank,
  attempts,
  onDeleteAttempt,
  onGoToBuilder,
}: BankHistoryTabProps) {
  const navigate = useNavigate();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportModalMode, setExportModalMode] = useState<DirectExportMode>('qp');
  const [exportQuestions, setExportQuestions] = useState<QuestionRecord[]>([]);
  const [exportAttempt, setExportAttempt] = useState<QuestionBankAttempt | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const txtFileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredAttempts = searchQuery.trim()
    ? attempts.filter((a) => {
        const hay = `${a.testTitle} ${a.filterSummary} ${a.timerMode}`.toLowerCase();
        return hay.includes(searchQuery.trim().toLowerCase());
      })
    : attempts;

  const avgAccuracy =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.stats.accuracy, 0) / attempts.length)
      : 0;
  const bestScore =
    attempts.length > 0
      ? Math.max(...attempts.map((a) => a.stats.score))
      : 0;

  const handleRetake = (attempt: QuestionBankAttempt) => {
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
    navigate(`/bank/${portalId}/exam/${sessionId}`);
  };

  const handleOpenExportForAttempt = async (
    attempt: QuestionBankAttempt,
    mode: DirectExportMode
  ) => {
    const targetPortalId = attempt.portalId || portalId;
    await ensureBundledSheetsLoaded();
    const resolvedBank = getParsedPortalBank(targetPortalId) || bank;
    if (!resolvedBank) {
      setStatusMessage('Question bank data could not be loaded for export.');
      setTimeout(() => setStatusMessage(null), 4000);
      return;
    }
    const resolved: QuestionRecord[] = [];
    for (const qid of attempt.questionIds) {
      const q = resolvedBank.questionMap.get(qid);
      if (q) resolved.push(q);
    }
    if (resolved.length === 0) {
      setStatusMessage('None of the questions from this attempt were found in the current database.');
      setTimeout(() => setStatusMessage(null), 4000);
      return;
    }
    setExportQuestions(resolved);
    setExportAttempt(attempt);
    setExportModalMode(mode);
    setExportModalOpen(true);
  };

  const handleDownloadCompactHistoryTxt = async () => {
    const rawTxt = await getRawHistoryCompactTxt();
    const blob = new Blob([rawTxt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cbthub_exam_history_${format(new Date(), 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportCompactHistoryTxt = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const count = await importRawHistoryCompactTxt(text, true);
      setStatusMessage(`Imported ${count} attempt${count === 1 ? '' : 's'} from history text file.`);
      setTimeout(() => setStatusMessage(null), 4000);
    } catch {
      setStatusMessage('Failed to import history text file.');
      setTimeout(() => setStatusMessage(null), 4000);
    }
  };

  if (attempts.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3">
        <p className="text-base font-bold text-slate-900 dark:text-slate-100">
          No exam attempts recorded yet
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onGoToBuilder}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
          >
            Create Your First Custom Test
          </button>
          <button
            type="button"
            onClick={() => txtFileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import History (.txt)</span>
          </button>
          <input
            ref={txtFileInputRef}
            type="file"
            accept=".txt,text/plain"
            onChange={handleImportCompactHistoryTxt}
            className="hidden"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Compact Summary Strip + Compact .txt Backup & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-4 py-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm tabular-nums">
          <span className="text-slate-600 dark:text-slate-400">
            Attempts: <strong className="text-slate-900 dark:text-slate-100">{attempts.length}</strong>
          </span>
          <span className="text-slate-600 dark:text-slate-400">
            Avg Accuracy: <strong className="text-emerald-600 dark:text-emerald-400">{avgAccuracy}%</strong>
          </span>
          <span className="text-slate-600 dark:text-slate-400">
            Best Score: <strong className="text-blue-600 dark:text-blue-400">{bestScore}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCompactHistoryTxt}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-blue-400 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
            title="Download all history attempts in one compact text file"
          >
            <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>History .txt</span>
          </button>

          <button
            type="button"
            onClick={() => txtFileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-blue-400 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
            title="Import compact history text file"
          >
            <Upload className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Import .txt</span>
          </button>
          <input
            ref={txtFileInputRef}
            type="file"
            accept=".txt,text/plain"
            onChange={handleImportCompactHistoryTxt}
            className="hidden"
          />

          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search exam history..."
              className="w-full pl-8 pr-7 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear history search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/70 px-4 py-2.5 text-xs font-semibold text-blue-800 dark:text-blue-200">
          {statusMessage}
        </div>
      )}

      {/* Attempt List */}
      <div className="space-y-3">
        {filteredAttempts.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            No exam attempts match "{searchQuery}".
          </div>
        ) : (
          filteredAttempts.map((attempt) => {
            const isConfirming = confirmDeleteId === attempt.id;
            return (
              <div
                key={attempt.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                      {attempt.testTitle}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                      {attempt.timerMode === 'countdown' ? (
                        <Timer className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      <span className="capitalize">{attempt.timerMode}</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>{format(new Date(attempt.date), 'dd MMM yyyy, hh:mm a')}</span>
                    <span>&middot;</span>
                    <span className="font-semibold text-blue-700 dark:text-blue-400">
                      Score: {attempt.stats.score} / {attempt.stats.maxScore}
                    </span>
                    <span>&middot;</span>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {attempt.stats.accuracy}% Accuracy
                    </span>
                    <span>&middot;</span>
                    <span>
                      {attempt.stats.correct}C / {attempt.stats.wrong}W / {attempt.stats.unattempted}U
                    </span>
                    <span>&middot;</span>
                    <span>Time: {formatDurationSeconds(attempt.timeTakenSeconds)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate(`/bank/${attempt.portalId || portalId}/attempt/${attempt.id}`)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Analysis</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenExportForAttempt(attempt, 'qp')}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-400 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                    title="Download Printable Question Paper (English)"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>QP</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenExportForAttempt(attempt, 'cbt')}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-400 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                    title="Download Standalone CBT HTML Exam"
                  >
                    <FileCode2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>HTML</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(`/bank/${attempt.portalId || portalId}/attempt/${attempt.id}?print=1`)}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-400 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                    title="Print Attempt Response Sheet"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRetake(attempt)}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-400 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retake</span>
                  </button>

                  {isConfirming ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeleteAttempt(attempt.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(attempt.id)}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-700 transition-colors"
                      aria-label="Delete attempt"
                      title="Delete attempt"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {exportAttempt && (
        <DirectExportModal
          isOpen={exportModalOpen}
          onClose={() => setExportModalOpen(false)}
          mode={exportModalMode}
          questions={exportQuestions}
          defaultTitle={exportAttempt.testTitle}
          defaultSubtitle={exportAttempt.portalName}
          defaultDurationMinutes={exportAttempt.durationMinutes}
          defaultCorrectMarks={exportAttempt.markingScheme.correctMarks}
          defaultWrongMarks={exportAttempt.markingScheme.wrongMarks}
        />
      )}
    </div>
  );
}
