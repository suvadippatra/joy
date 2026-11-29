import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Trash2, RotateCcw, X, Clock, Layers, AlertTriangle } from 'lucide-react';
import {
  RecycleBinSource,
  RecycledQuestionItem,
  getRecycleBinItems,
  restoreRecycleBinItem,
  deleteRecycleBinItemForever,
  emptyRecycleBin,
  subscribeRecycleBin,
  formatRemainingRetention,
} from '../../utils/questionRecycleBin';

interface RecycleBinModalProps<TPayload = unknown> {
  isOpen: boolean;
  onClose: () => void;
  source: RecycleBinSource;
  studioLabel: string;
  onRestoreItem: (item: RecycledQuestionItem<TPayload>) => void;
}

export function RecycleBinModal<TPayload = unknown>({
  isOpen,
  onClose,
  source,
  studioLabel,
  onRestoreItem,
}: RecycleBinModalProps<TPayload>) {
  const [items, setItems] = useState<RecycledQuestionItem<TPayload>[]>(() =>
    getRecycleBinItems<TPayload>(source)
  );
  const [confirmEmpty, setConfirmEmpty] = useState(false);

  useEffect(() => {
    const sync = () => {
      setItems(getRecycleBinItems<TPayload>(source));
    };
    sync();
    return subscribeRecycleBin(sync);
  }, [source, isOpen]);

  if (!isOpen) return null;

  const handleRestore = (id: string) => {
    const restored = restoreRecycleBinItem<TPayload>(id);
    if (restored) {
      onRestoreItem(restored);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Trash2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 truncate">
                {studioLabel} — Recycle Bin ({items.length})
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Deleted questions are retained in local storage for 7 days.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close Recycle Bin"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Item List */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-2.5">
          {items.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Trash2 className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                Recycle Bin is Empty
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                Questions removed from {studioLabel} will appear here for 7 days before permanent removal.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-bold">
                      <Layers className="w-3 h-3" />
                      {item.sectionName}
                    </span>
                    {item.questionType && (
                      <span className="px-1.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold">
                        {item.questionType}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold tabular-nums">
                      <Clock className="w-3 h-3" />
                      {formatRemainingRetention(item.expiresAt)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 line-clamp-2 break-words">
                    {item.previewText}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleRestore(item.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRecycleBinItemForever(item.id)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-700 transition-colors"
                    title="Delete Forever"
                    aria-label="Delete Forever"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex items-center justify-between gap-2">
          {items.length > 0 ? (
            confirmEmpty ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Empty all {items.length} items?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    emptyRecycleBin(source);
                    setConfirmEmpty(false);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                >
                  Yes, Empty
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmEmpty(false)}
                  className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmEmpty(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-100 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Empty Recycle Bin</span>
              </button>
            )
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
