import { useState, useEffect } from 'react';
import { X, Download, Printer, FileCode2, FileText, Loader2 } from 'lucide-react';
import { QuestionRecord } from '../../types/questionBank';
import {
  exportQuestionsToCBTHTML,
  exportQuestionsToPrintableQP,
} from '../../utils/directExamExporter';

export type DirectExportMode = 'qp' | 'cbt';

interface DirectExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: DirectExportMode;
  questions: QuestionRecord[];
  defaultTitle: string;
  defaultSubtitle?: string;
  defaultDurationMinutes?: number;
  defaultCorrectMarks?: number;
  defaultWrongMarks?: number;
}

export function DirectExportModal({
  isOpen,
  onClose,
  mode,
  questions,
  defaultTitle,
  defaultSubtitle = 'Advanced Physics',
  defaultDurationMinutes = 60,
  defaultCorrectMarks = 4,
  defaultWrongMarks = 1,
}: DirectExportModalProps) {
  const [heading, setHeading] = useState(
    mode === 'qp' ? 'Department of Physics' : 'National Testing Agency'
  );
  const [examTitle, setExamTitle] = useState(defaultTitle);
  const [subtitle, setSubtitle] = useState(defaultSubtitle);
  const [durationInput, setDurationInput] = useState(String(defaultDurationMinutes));
  const [correctMarksInput, setCorrectMarksInput] = useState(String(defaultCorrectMarks));
  const [wrongMarksInput, setWrongMarksInput] = useState(String(defaultWrongMarks));
  const [columns, setColumns] = useState<1 | 2>(2);
  const [includeAnswerKey, setIncludeAnswerKey] = useState(true);
  const [includeSolutions, setIncludeSolutions] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setHeading(mode === 'qp' ? 'Department of Physics' : 'National Testing Agency');
    setExamTitle(defaultTitle || 'Advanced Physics Test');
    setSubtitle(defaultSubtitle || 'Advanced Physics');
    setDurationInput(String(defaultDurationMinutes || 60));
    setCorrectMarksInput(String(defaultCorrectMarks || 4));
    setWrongMarksInput(String(defaultWrongMarks ?? 1));
  }, [
    isOpen,
    mode,
    defaultTitle,
    defaultSubtitle,
    defaultDurationMinutes,
    defaultCorrectMarks,
    defaultWrongMarks,
  ]);

  if (!isOpen) return null;

  const durationMinutes = Math.max(1, parseInt(durationInput, 10) || 60);
  const correctMarks = Math.max(1, parseFloat(correctMarksInput) || 4);
  const wrongMarks = Math.max(0, parseFloat(wrongMarksInput) || 0);

  const handleDownloadQP = async (action: 'download-pdf' | 'download-html' | 'print-pdf') => {
    if (questions.length === 0 || busyAction) return;
    setBusyAction(action);
    try {
      await exportQuestionsToPrintableQP(
        questions,
        {
          institutionHeading: heading.trim(),
          examTitle: examTitle.trim() || 'Advanced Physics Question Paper',
          subtitle: subtitle.trim(),
          durationMinutes,
          correctMarks,
          wrongMarks,
          columns,
          includeAnswerKey,
          includeSolutions,
        },
        action
      );
      if (action === 'download-pdf' || action === 'download-html') {
        onClose();
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadCBT = async () => {
    if (questions.length === 0 || busyAction) return;
    setBusyAction('cbt-html');
    try {
      await exportQuestionsToCBTHTML(questions, {
        agencyHeading: heading.trim() || 'National Testing Agency',
        examTitle: examTitle.trim() || 'Advanced Physics CBT Exam',
        sectionTitle: subtitle.trim() || 'Advanced Physics',
        durationMinutes,
        correctMarks,
        wrongMarks,
      });
      onClose();
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {mode === 'qp' ? (
              <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            ) : (
              <FileCode2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            )}
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {mode === 'qp'
                ? `Export Question Paper PDF (${questions.length} Questions)`
                : `Export Standalone CBT HTML (${questions.length} Questions)`}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5 text-xs">
          <div>
            <label className="block font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              {mode === 'qp' ? 'Heading / Institution Name' : 'Header / Conducting Agency'}
            </label>
            <input
              type="text"
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              placeholder={mode === 'qp' ? 'Department of Physics' : 'National Testing Agency'}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Exam Title
            </label>
            <input
              type="text"
              value={examTitle}
              onChange={(e) => setExamTitle(e.target.value)}
              placeholder="Advanced Physics Mock Exam"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              {mode === 'qp' ? 'Subtitle / Paper Name' : 'Section Name'}
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Advanced Physics"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Time (Min)
              </label>
              <input
                type="number"
                min={1}
                max={600}
                value={durationInput}
                onChange={(e) => setDurationInput(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Correct (+)
              </label>
              <input
                type="number"
                min={1}
                step="0.5"
                value={correctMarksInput}
                onChange={(e) => setCorrectMarksInput(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Wrong (-)
              </label>
              <input
                type="number"
                min={0}
                step="0.25"
                value={wrongMarksInput}
                onChange={(e) => setWrongMarksInput(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {mode === 'qp' && (
            <div className="pt-1 space-y-2.5 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Page Layout (Pure English)
                </span>
                <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5">
                  <button
                    type="button"
                    onClick={() => setColumns(1)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      columns === 1
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    1-Column A4
                  </button>
                  <button
                    type="button"
                    onClick={() => setColumns(2)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      columns === 2
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    2-Column Compact
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none text-slate-700 dark:text-slate-200 font-medium">
                  <input
                    type="checkbox"
                    checked={includeAnswerKey}
                    onChange={(e) => setIncludeAnswerKey(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>Include Answer Key</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer select-none text-slate-700 dark:text-slate-200 font-medium">
                  <input
                    type="checkbox"
                    checked={includeSolutions}
                    onChange={(e) => setIncludeSolutions(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>Include Solutions</span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="shrink-0 px-5 py-3.5 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2">
          {mode === 'qp' ? (
            <>
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => handleDownloadQP('download-html')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                title="Download standalone printable HTML file"
              >
                {busyAction === 'download-html' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FileCode2 className="w-3.5 h-3.5 text-slate-500" />
                )}
                <span>HTML</span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => handleDownloadQP('print-pdf')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 text-slate-800 dark:text-slate-100 text-xs font-bold transition-colors"
              >
                {busyAction === 'print-pdf' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Printer className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                )}
                <span>Print</span>
              </button>
              <button
                type="button"
                disabled={Boolean(busyAction)}
                onClick={() => handleDownloadQP('download-pdf')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors shadow-xs"
              >
                {busyAction === 'download-pdf' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>Download PDF</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={handleDownloadCBT}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-xs"
            >
              {busyAction === 'cbt-html' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>Download CBT HTML Exam</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
