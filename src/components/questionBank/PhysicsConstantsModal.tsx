import { useState, useMemo } from 'react';
import { Atom, Search, X } from 'lucide-react';
import { PhysicsConstant } from '../../types/questionBank';
import { MathText } from './MathAndDiagramRenderer';

interface PhysicsConstantsModalProps {
  isOpen: boolean;
  onClose: () => void;
  constants: PhysicsConstant[];
}

export function PhysicsConstantsModal({
  isOpen,
  onClose,
  constants,
}: PhysicsConstantsModalProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const active = constants.filter((c) => c.enabled !== false);
    const q = query.trim().toLowerCase();
    if (!q) return active;
    return active.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q) ||
        c.unit.toLowerCase().includes(q) ||
        c.value.toLowerCase().includes(q)
    );
  }, [constants, query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs">
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-2xl w-full max-h-[84vh] flex flex-col shadow-2xl overflow-hidden"
        role="dialog"
        aria-label="Physics Constants Reference"
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Atom className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
              Physical Constants
            </h2>
            <span className="text-xs text-slate-400 tabular-nums">({filtered.length})</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close constants"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800/80">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search constant name, symbol, or unit..."
              className="w-full pl-8 pr-7 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Constants Table */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No matching physical constants.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((c) => {
                const valueDisplay = c.value.includes('$') ? c.value : `$${c.value}$`;
                return (
                  <div
                    key={c.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-10 text-center font-semibold text-blue-700 dark:text-blue-400 shrink-0">
                        <MathText text={c.symbol} inline />
                      </span>
                      <span className="text-slate-700 dark:text-slate-200 truncate">
                        {c.name}
                      </span>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        <MathText text={valueDisplay} inline />
                      </span>
                      {c.unit && (
                        <span className="ml-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {c.unit}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
