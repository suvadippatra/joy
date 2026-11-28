import { AlertTriangle } from 'lucide-react';
import { DuplicateIdConflict } from '../../types/questionBank';

interface DuplicateIdAlertProps {
  duplicates: DuplicateIdConflict[];
}

export function DuplicateIdAlert({ duplicates }: DuplicateIdAlertProps) {
  if (!duplicates.length) return null;

  return (
    <div
      role="alert"
      className="rounded-xl border border-amber-300 dark:border-amber-700/80 bg-amber-50 dark:bg-amber-950/40 p-4 text-amber-950 dark:text-amber-100"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold">
            Duplicate Unique ID{duplicates.length > 1 ? 's' : ''} Detected ({duplicates.length})
          </h3>
          <div className="mt-2 space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {duplicates.map((dup, idx) => (
              <div
                key={`${dup.uniqueId}-${idx}`}
                className="text-xs font-mono tabular-nums bg-white/80 dark:bg-slate-900/60 border border-amber-200 dark:border-amber-800/60 rounded-lg px-2.5 py-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5"
              >
                <span className="font-bold text-amber-900 dark:text-amber-200">{dup.uniqueId}</span>
                <span className="font-sans text-amber-800 dark:text-amber-300">
                  kept from {dup.firstSheet} (Record #{dup.firstRecordNumber}) · skipped duplicate in{' '}
                  {dup.duplicateSheet} (Record #{dup.duplicateRecordNumber})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
