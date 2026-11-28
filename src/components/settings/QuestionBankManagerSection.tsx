import React, { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  Database,
  Upload,
  FileText,
  Trash2,
  Download,
  Image as ImageIcon,
  Search,
  X,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { useQuestionBank } from '../../hooks/useQuestionBank';
import { analyzeUploadedTxtSheet } from '../../utils/questionBankParser';
import { searchQuestionBank } from '../../utils/questionBankSearch';
import {
  CustomQuestionMediaEntry,
  CustomTxtSheetRecord,
  deleteCustomTxtSheet,
  getQuestionBankStoreSnapshot,
  removeQuestionDiagramMedia,
  removeQuestionOptionMedia,
  saveCustomTxtSheet,
  setQuestionDiagramMedia,
  setQuestionOptionMedia,
  subscribeQuestionBankStore,
} from '../../utils/questionBankStorage';
import { validateAndEncodeImageFile } from '../../utils/mediaValidator';
import { ZoomableImage } from '../questionBank/MathAndDiagramRenderer';

type SectionTab = 'txt' | 'media';

function downloadRawTextFile(fileName: string, rawText: string) {
  const blob = new Blob([rawText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName.endsWith('.txt') ? fileName : `${fileName}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function QuestionBankManagerSection() {
  const portalId = 'advanced-physics';
  const bank = useQuestionBank(portalId);
  const store = useSyncExternalStore(
    subscribeQuestionBankStore,
    getQuestionBankStoreSnapshot,
    getQuestionBankStoreSnapshot
  );

  const [activeTab, setActiveTab] = useState<SectionTab>('txt');
  const [showBundledList, setShowBundledList] = useState(false);
  const [txtFeedback, setTxtFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [confirmDeleteSheetId, setConfirmDeleteSheetId] = useState<string | null>(null);
  const [isUploadingTxt, setIsUploadingTxt] = useState(false);

  // Secure Image / GIF manager state
  const [mediaQuery, setMediaQuery] = useState('');
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string>('diagram');
  const [mediaFeedback, setMediaFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);

  const txtInputRef = useRef<HTMLInputElement>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);

  const customSheets = useMemo(
    () => store.sheets.filter((s) => s.portalId === portalId),
    [store.sheets]
  );

  const customMediaEntries = useMemo(
    () =>
      (Object.entries(store.mediaMap) as Array<[string, CustomQuestionMediaEntry]>)
        .filter(([, entry]) => entry.portalId === portalId)
        .sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt)),
    [store.mediaMap]
  );

  // Count records per bundled sheet cleanly from bank.questions
  const bundledSheetCounts = useMemo(() => {
    const counts = new Map<string, number>();
    if (!bank) return counts;
    for (const q of bank.questions) {
      counts.set(q.sourceSheet, (counts.get(q.sourceSheet) || 0) + 1);
    }
    return counts;
  }, [bank]);

  const mediaSearchResults = useMemo(() => {
    if (!bank || !mediaQuery.trim()) return [];
    return searchQuestionBank(bank.searchIndex, mediaQuery, 8);
  }, [bank, mediaQuery]);

  const selectedQuestion = useMemo(() => {
    if (!bank || !selectedQuestionId) return null;
    return bank.questionMap.get(selectedQuestionId) || null;
  }, [bank, selectedQuestionId]);

  const handleTxtUploadChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !bank) return;

    setIsUploadingTxt(true);
    setTxtFeedback(null);

    try {
      const existingIds = new Set<string>(bank.questionMap.keys());
      let totalAdded = 0;
      let totalDuplicates = 0;
      let filesImported = 0;
      const allDetectedFields = new Set<string>();
      const allDetectedExams = new Set<string>();

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const rawText = await file.text();
        const analysis = analyzeUploadedTxtSheet(rawText, bank.portal, file.name, existingIds);

        if (analysis.totalParsed === 0) {
          setTxtFeedback({
            type: 'error',
            message: `"${file.name}" has no recognizable records (expected RECORD / Unique ID blocks).`,
          });
          continue;
        }

        const sheetRecord: CustomTxtSheetRecord = {
          id: `custom_txt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          portalId,
          fileName: file.name,
          label: `${file.name.replace(/\.txt$/i, '')} (${analysis.totalParsed} Qs)`,
          rawText,
          uploadedAt: new Date().toISOString(),
          questionCount: analysis.totalParsed,
          detectedExams: analysis.detectedExams,
          detectedFields: analysis.detectedFields,
          detectedSubFields: analysis.detectedSubFields,
          duplicateCount: analysis.duplicateCount,
        };

        await saveCustomTxtSheet(sheetRecord);
        filesImported++;
        totalAdded += analysis.newQuestionsCount;
        totalDuplicates += analysis.duplicateCount;
        analysis.detectedFields.forEach((f) => allDetectedFields.add(f));
        analysis.detectedExams.forEach((ex) => allDetectedExams.add(ex));
      }

      if (filesImported > 0) {
        const fieldSummary =
          allDetectedFields.size > 0
            ? Array.from(allDetectedFields).slice(0, 3).join(', ')
            : 'Auto-categorized';
        const dupNote = totalDuplicates > 0 ? ` · ${totalDuplicates} duplicate IDs skipped` : '';
        setTxtFeedback({
          type: 'success',
          message: `Imported ${filesImported} file(s): +${totalAdded} new questions (${fieldSummary})${dupNote}.`,
        });
      }
    } catch {
      setTxtFeedback({
        type: 'error',
        message: 'Failed to read or store uploaded .txt file.',
      });
    } finally {
      setIsUploadingTxt(false);
      if (txtInputRef.current) txtInputRef.current.value = '';
    }
  };

  const handleDeleteSheet = async (sheetId: string) => {
    setConfirmDeleteSheetId(null);
    await deleteCustomTxtSheet(sheetId);
    setTxtFeedback({
      type: 'success',
      message: 'Uploaded .txt sheet removed.',
    });
  };

  const handleMediaFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedQuestion) return;

    setIsUploadingMedia(true);
    setMediaFeedback(null);

    try {
      const validation = await validateAndEncodeImageFile(file);
      if ('error' in validation) {
        setMediaFeedback({ type: 'error', message: validation.error });
        return;
      }

      if (selectedSlot === 'diagram') {
        await setQuestionDiagramMedia(
          portalId,
          selectedQuestion.uniqueId,
          validation.dataUrl,
          file.name
        );
      } else {
        await setQuestionOptionMedia(
          portalId,
          selectedQuestion.uniqueId,
          selectedSlot,
          validation.dataUrl
        );
      }

      const sizeKb = Math.max(1, Math.round(validation.sizeBytes / 1024));
      const targetLabel =
        selectedSlot === 'diagram' ? 'Diagram' : `Option (${selectedSlot.toUpperCase()})`;
      setMediaFeedback({
        type: 'success',
        message: `Saved ${validation.mime.replace('image/', '').toUpperCase()} (${sizeKb} KB) to ${selectedQuestion.uniqueId} · ${targetLabel}.`,
      });
    } catch {
      setMediaFeedback({
        type: 'error',
        message: 'Failed to validate or save image.',
      });
    } finally {
      setIsUploadingMedia(false);
      if (mediaInputRef.current) mediaInputRef.current.value = '';
    }
  };

  if (!bank) return null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
      {/* Minimalist Card Header */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <Database className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <h2 className="text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-100 truncate">
            Question Bank Database
          </h2>
          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 tabular-nums shrink-0">
            {bank.stats.totalQuestions} Qs
          </span>
        </div>

        {/* Mode Switch: .txt Files | Images & GIFs */}
        <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-xs shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('txt')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-semibold transition-colors ${
              activeTab === 'txt'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>.txt Sheets</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('media')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-semibold transition-colors ${
              activeTab === 'media'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Images / GIFs</span>
          </button>
        </div>
      </div>

      {/* TAB 1: .txt Question Database Uploader & Sheet List */}
      {activeTab === 'txt' && (
        <div className="p-4 sm:p-5 space-y-4">
          {/* Upload Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 p-3.5 rounded-xl border border-dashed border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950/20">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                {bank.stats.fieldCount} Fields
              </span>
              <span>&middot;</span>
              <span>{bank.stats.subFieldCount} Sub-Fields</span>
              <span>&middot;</span>
              <span>{bank.stats.exams.length} Exams</span>
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={txtInputRef}
                type="file"
                accept=".txt,text/plain"
                multiple
                onChange={handleTxtUploadChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={isUploadingTxt}
                onClick={() => txtInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploadingTxt ? 'Importing...' : 'Upload .txt File'}</span>
              </button>
            </div>
          </div>

          {txtFeedback && (
            <div
              className={`flex items-center gap-2 p-3 rounded-xl text-xs ${
                txtFeedback.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                  : 'bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
              }`}
            >
              {txtFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span className="flex-1">{txtFeedback.message}</span>
              <button
                type="button"
                onClick={() => setTxtFeedback(null)}
                className="p-0.5 opacity-70 hover:opacity-100"
                aria-label="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Uploaded Custom .txt Sheets */}
          {customSheets.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Uploaded .txt Files ({customSheets.length})
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-700/60 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                {customSheets.map((sheet) => (
                  <div
                    key={sheet.id}
                    className="p-3 bg-white dark:bg-slate-900/40 flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {sheet.fileName}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold tabular-nums">
                          {sheet.questionCount} Qs
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {sheet.detectedExams.map((ex) => (
                          <span
                            key={`ex-${ex}`}
                            className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-[10px] font-semibold"
                          >
                            {ex}
                          </span>
                        ))}
                        {sheet.detectedFields.map((fld) => (
                          <span
                            key={`fld-${fld}`}
                            className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-medium"
                          >
                            {fld}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => downloadRawTextFile(sheet.fileName, sheet.rawText)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors"
                        title="Download .txt"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      {confirmDeleteSheetId === sheet.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDeleteSheet(sheet.id)}
                            className="px-2 py-1 rounded-lg bg-red-600 text-white text-[11px] font-semibold"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSheetId(null)}
                            className="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSheetId(sheet.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                          title="Delete uploaded .txt"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Collapsible Bundled .txt Source Sheets */}
          <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowBundledList((v) => !v)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
            >
              <span className="flex items-center gap-1.5">
                {showBundledList ? (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                )}
                <span>Bundled .txt Sheets ({bank.portal.sheets.length})</span>
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {bank.portal.sheets.reduce(
                  (sum, s) => sum + (bundledSheetCounts.get(s.label) || 0),
                  0
                )}{' '}
                Qs
              </span>
            </button>

            {showBundledList && (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {bank.portal.sheets.map((s) => {
                  const count = bundledSheetCounts.get(s.label) || 0;
                  return (
                    <div
                      key={s.id}
                      className="px-3.5 py-2.5 bg-white dark:bg-slate-900/30 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                          {s.label}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                          {s.id}.txt &middot; {count} Qs
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => downloadRawTextFile(`${s.id}.txt`, s.rawText)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors shrink-0"
                        title={`Download ${s.id}.txt`}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Secure Image & GIF Media Manager */}
      {activeTab === 'media' && (
        <div className="p-4 sm:p-5 space-y-4">
          {/* Fast Question Search Picker */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={mediaQuery}
                onChange={(e) => setMediaQuery(e.target.value)}
                placeholder="Search question by ID, exam, year, or text..."
                className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {mediaQuery && (
                <button
                  type="button"
                  onClick={() => setMediaQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {mediaQuery.trim() && (
              <div className="border border-slate-200 dark:border-slate-700 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto bg-white dark:bg-slate-900">
                {mediaSearchResults.length > 0 ? (
                  mediaSearchResults.map((q) => (
                    <button
                      key={q.uniqueId}
                      type="button"
                      onClick={() => {
                        setSelectedQuestionId(q.uniqueId);
                        setSelectedSlot('diagram');
                        setMediaQuery('');
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400 truncate">
                          {q.uniqueId}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
                          {q.exam} {q.year}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 truncate mt-0.5">
                        {q.questionText}
                      </p>
                    </button>
                  ))
                ) : (
                  <div className="px-3 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                    No matching questions found.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Active Selected Question Upload Controls */}
          {selectedQuestion && (
            <div className="p-3.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-mono font-bold text-indigo-700 dark:text-indigo-300 truncate">
                    {selectedQuestion.uniqueId}
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-200 line-clamp-2 mt-0.5">
                    {selectedQuestion.questionText}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedQuestionId(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 shrink-0"
                  aria-label="Close selection"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedSlot}
                  onChange={(e) => setSelectedSlot(e.target.value)}
                  aria-label="Target image slot"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  <option value="diagram">Diagram (Replaces SVG)</option>
                  {selectedQuestion.options.map((opt) => (
                    <option key={opt.label} value={opt.label}>
                      Option ({opt.label.toUpperCase()})
                    </option>
                  ))}
                </select>

                <input
                  ref={mediaInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                  onChange={handleMediaFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isUploadingMedia}
                  onClick={() => mediaInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploadingMedia ? 'Validating...' : 'Attach PNG / JPG / GIF'}</span>
                </button>
              </div>
            </div>
          )}

          {mediaFeedback && (
            <div
              className={`flex items-center gap-2 p-3 rounded-xl text-xs ${
                mediaFeedback.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                  : 'bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
              }`}
            >
              {mediaFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span className="flex-1">{mediaFeedback.message}</span>
              <button
                type="button"
                onClick={() => setMediaFeedback(null)}
                className="p-0.5 opacity-70 hover:opacity-100"
                aria-label="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Attached Custom Images & GIFs List */}
          {customMediaEntries.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Attached Images / GIFs ({customMediaEntries.length})
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                {customMediaEntries.map(([uid, entry]) => (
                  <div
                    key={uid}
                    className="p-3 bg-white dark:bg-slate-900/40 space-y-2"
                  >
                    <div className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-200 truncate">
                      {uid}
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {entry.diagramImageUrl && (
                        <div className="flex items-center gap-2 p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                          <ZoomableImage
                            src={entry.diagramImageUrl}
                            alt={`${uid} diagram`}
                            className="w-12 h-12 object-contain rounded bg-white"
                          />
                          <div className="pr-1">
                            <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                              Diagram
                            </div>
                            <button
                              type="button"
                              onClick={() => void removeQuestionDiagramMedia(uid)}
                              className="text-[10px] font-semibold text-red-500 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      )}

                      {entry.optionImages &&
                        (Object.entries(entry.optionImages) as Array<[string, string]>).map(([lbl, url]) => (
                          <div
                            key={`${uid}-opt-${lbl}`}
                            className="flex items-center gap-2 p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                          >
                            <ZoomableImage
                              src={url}
                              alt={`${uid} option ${lbl}`}
                              className="w-12 h-12 object-contain rounded bg-white"
                            />
                            <div className="pr-1">
                              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                                Opt ({lbl.toUpperCase()})
                              </div>
                              <button
                                type="button"
                                onClick={() => void removeQuestionOptionMedia(uid, lbl)}
                                className="text-[10px] font-semibold text-red-500 hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
