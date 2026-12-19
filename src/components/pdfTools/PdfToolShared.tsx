import React, { useState, useRef } from 'react';
import {
  Upload,
  FileText,
  Download,
  Trash2,
  Eye,
  PlusCircle,
  ChevronLeft,
  ChevronRight,
  X,
  Cpu,
  Check,
} from 'lucide-react';
import { PdfInspectInfo, PdfOutputArtifact, PdfRamFile } from '../../types/pdfTools';
import { formatByteSize, inspectPdfBytes, renderPdfPagePreview } from '../../utils/pdfToolsEngine';

export interface ActivePdfFile {
  name: string;
  bytes: Uint8Array;
  info: PdfInspectInfo;
}

interface PdfSingleFilePickerProps {
  activeFile: ActivePdfFile | null;
  onSelectFile: (file: ActivePdfFile | null) => void;
  sessionFiles: PdfRamFile[];
  accentColor?: string;
}

export const PdfSingleFilePicker: React.FC<PdfSingleFilePickerProps> = ({
  activeFile,
  onSelectFile,
  sessionFiles,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleRawFile = async (f: File) => {
    setLoading(true);
    try {
      const buf = await f.arrayBuffer();
      const bytes = new Uint8Array(buf);
      const info = await inspectPdfBytes(bytes);
      onSelectFile({ name: f.name, bytes, info });
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleLoadFromRam = async (ramFile: PdfRamFile) => {
    setLoading(true);
    try {
      const copy = ramFile.bytes.slice(0);
      const info = await inspectPdfBytes(copy);
      onSelectFile({ name: ramFile.name, bytes: copy, info });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-2.5">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleRawFile(f);
        }}
      />

      {!activeFile ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          className="w-full min-w-0 flex items-center justify-between gap-2.5 px-3.5 sm:px-4 py-3.5 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 bg-slate-50/70 dark:bg-slate-800/40 transition-colors text-left"
        >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-lg bg-indigo-600/10 dark:bg-indigo-400/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Upload className="w-4 h-4" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
              {loading ? 'Reading PDF in RAM…' : 'Select PDF File (RAM-Only)'}
            </span>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-indigo-600 text-white shrink-0 whitespace-nowrap">
            Browse
          </span>
        </button>
      ) : (
        <div className="w-full min-w-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0 flex-1">
            <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate max-w-full sm:max-w-xs">
              {activeFile.name}
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 max-w-full truncate">
              {activeFile.info.pageCount}p · {activeFile.info.widthMm}×{activeFile.info.heightMm}mm ·{' '}
              {formatByteSize(activeFile.bytes.byteLength)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {activeFile.info.pageCount > 0 && (
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-indigo-500"
                title="Preview Pages"
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Preview</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 whitespace-nowrap"
            >
              Change
            </button>
            <button
              type="button"
              onClick={() => onSelectFile(null)}
              className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
              title="Unload from RAM"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {sessionFiles.length > 0 && (
        <div className="w-full max-w-full min-w-0 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0 whitespace-nowrap">
            <Cpu className="w-3 h-3" /> RAM Buffer:
          </span>
          {sessionFiles.map((rf) => (
            <button
              key={rf.id}
              type="button"
              onClick={() => handleLoadFromRam(rf)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/70 hover:bg-indigo-100 shrink-0 whitespace-nowrap"
            >
              <span className="truncate max-w-[130px]">{rf.name}</span>
              <span className="opacity-70">({rf.pageCount}p)</span>
            </button>
          ))}
        </div>
      )}

      {previewOpen && activeFile && (
        <PdfPagePreviewModal
          bytes={activeFile.bytes}
          filename={activeFile.name}
          totalPages={activeFile.info.pageCount}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </div>
  );
};

interface PdfPagePreviewModalProps {
  bytes: Uint8Array;
  filename: string;
  totalPages: number;
  invert?: boolean;
  onClose: () => void;
}

export const PdfPagePreviewModal: React.FC<PdfPagePreviewModalProps> = ({
  bytes,
  filename,
  totalPages,
  invert = false,
  onClose,
}) => {
  const [pageNum, setPageNum] = useState(1);
  const [imgUrl, setImgUrl] = useState<string>('');
  const [busy, setBusy] = useState(false);

  React.useEffect(() => {
    let cancelled = false;
    setBusy(true);
    renderPdfPagePreview(bytes, pageNum, 1.35, invert)
      .then((res) => {
        if (!cancelled) setImgUrl(res.dataUrl);
      })
      .catch(() => {
        if (!cancelled) setImgUrl('');
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [bytes, pageNum, invert]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-3">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {filename}
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              Page {pageNum} / {totalPages}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={pageNum <= 1}
              onClick={() => setPageNum((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={pageNum >= totalPages}
              onClick={() => setPageNum((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-rose-500/10 text-slate-500 hover:text-rose-500 ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-slate-100/80 dark:bg-slate-950/60">
          {busy ? (
            <span className="text-xs font-bold text-slate-500">Rendering page {pageNum}…</span>
          ) : imgUrl ? (
            <img
              src={imgUrl}
              alt={`Page ${pageNum}`}
              className="max-h-[72vh] w-auto rounded-lg shadow-md border border-slate-200 dark:border-slate-800"
            />
          ) : (
            <span className="text-xs text-rose-500">Preview unavailable</span>
          )}
        </div>
      </div>
    </div>
  );
};

interface PdfOutputListProps {
  artifacts: PdfOutputArtifact[];
  sourceToolLabel: string;
  onSaveToRam?: (file: PdfRamFile) => void;
  onClearOutputs: () => void;
}

export const PdfOutputList: React.FC<PdfOutputListProps> = ({
  artifacts,
  sourceToolLabel,
  onSaveToRam,
  onClearOutputs,
}) => {
  const [names, setNames] = useState<Record<string, string>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [previewItem, setPreviewItem] = useState<PdfOutputArtifact | null>(null);

  if (artifacts.length === 0) return null;

  const triggerDownload = (item: PdfOutputArtifact) => {
    const customName = (names[item.id] ?? item.filename).trim() || item.filename;
    if (item.dataUrl) {
      const a = document.createElement('a');
      a.href = item.dataUrl;
      a.download = customName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }
    if (item.bytes) {
      const blob = new Blob([item.bytes.slice(0)], { type: item.mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = customName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }
  };

  const handleKeepInRam = (item: PdfOutputArtifact) => {
    if (!item.bytes || !onSaveToRam) return;
    const customName = (names[item.id] ?? item.filename).trim() || item.filename;
    onSaveToRam({
      id: `ram-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: customName,
      bytes: item.bytes.slice(0),
      pageCount: item.pageCount || 1,
      sizeBytes: item.sizeBytes,
      sourceTool: sourceToolLabel,
      createdAt: Date.now(),
    });
    setSavedIds((prev) => ({ ...prev, [item.id]: true }));
  };

  return (
    <div className="w-full min-w-0 mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          RAM Output ({artifacts.length})
        </span>
        <button
          type="button"
          onClick={onClearOutputs}
          className="text-[11px] font-bold text-slate-500 hover:text-rose-500 shrink-0"
        >
          Clear Outputs
        </button>
      </div>

      <div className="space-y-2 w-full min-w-0">
        {artifacts.map((item) => {
          const currentName = names[item.id] ?? item.filename;
          const isPdf = item.mimeType === 'application/pdf' && Boolean(item.bytes);

          return (
            <div
              key={item.id}
              className="w-full min-w-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-800/50"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1 w-full sm:w-auto">
                {item.dataUrl && item.mimeType.startsWith('image/') && (
                  <img
                    src={item.dataUrl}
                    alt={item.label}
                    className="w-9 h-9 object-cover rounded border border-slate-300 dark:border-slate-700 shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                      {item.label}
                    </span>
                    {item.metaBadge && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 shrink-0">
                        {item.metaBadge}
                      </span>
                    )}
                    <span className="text-[10px] font-semibold text-slate-500 shrink-0">
                      {formatByteSize(item.sizeBytes)}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={currentName}
                    onChange={(e) => setNames((p) => ({ ...p, [item.id]: e.target.value }))}
                    aria-label="Output filename"
                    className="mt-1 w-full min-w-0 sm:max-w-xs text-xs font-mono px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {isPdf && item.pageCount && item.pageCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-500"
                    title="Preview Output PDF"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                )}
                {isPdf && onSaveToRam && (
                  <button
                    type="button"
                    onClick={() => handleKeepInRam(item)}
                    disabled={savedIds[item.id]}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 hover:border-indigo-500 disabled:opacity-60 whitespace-nowrap"
                    title="Send to RAM Buffer for chaining into another PDF tool"
                  >
                    {savedIds[item.id] ? (
                      <>
                        <Check className="w-3 h-3" /> In RAM
                      </>
                    ) : (
                      <>
                        <PlusCircle className="w-3 h-3" /> +RAM
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => triggerDownload(item)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {previewItem && previewItem.bytes && (
        <PdfPagePreviewModal
          bytes={previewItem.bytes}
          filename={names[previewItem.id] ?? previewItem.filename}
          totalPages={previewItem.pageCount || 1}
          onClose={() => setPreviewItem(null)}
        />
      )}
    </div>
  );
};
