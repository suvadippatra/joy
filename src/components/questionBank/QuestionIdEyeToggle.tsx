import { useEffect, useState } from 'react';
import { Check, Eye, EyeOff } from 'lucide-react';

interface QuestionIdEyeToggleProps {
  uniqueId: string;
  className?: string;
}

/**
 * Minimalist right-side Eye toggle that reveals the Question's Unique ID on demand.
 * Shows inline on tablet/desktop and as a compact right-anchored chip on mobile so
 * headers stay clean and never wrap unexpectedly.
 */
export function QuestionIdEyeToggle({ uniqueId, className = '' }: QuestionIdEyeToggleProps) {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  // Reset visibility when navigating to a different question in exam mode
  useEffect(() => {
    setVisible(false);
    setCopied(false);
  }, [uniqueId]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(uniqueId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard API unavailable; text remains selectable via select-all
    }
  };

  return (
    <div className={`relative inline-flex items-center gap-1.5 shrink-0 ${className}`}>
      {visible && (
        <>
          {/* Tablet & Desktop: crisp inline monospace ID next to eye icon */}
          <button
            type="button"
            onClick={() => void handleCopy()}
            title="Click to copy Question ID"
            className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-md px-1.5 py-0.5 tabular-nums select-all hover:border-blue-400 dark:hover:border-blue-500 transition-colors"
          >
            <span>{uniqueId}</span>
            {copied && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />}
          </button>

          {/* Mobile: compact floating right-anchored ID badge so top bar never breaks */}
          <button
            type="button"
            onClick={() => void handleCopy()}
            title="Tap to copy Question ID"
            className="sm:hidden absolute right-0 top-full mt-1 z-30 inline-flex items-center gap-1 font-mono text-[10px] text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md px-2 py-0.5 shadow-md whitespace-nowrap tabular-nums select-all"
          >
            <span>{uniqueId}</span>
            {copied && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />}
          </button>
        </>
      )}

      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide Question ID' : 'Show Question ID'}
        aria-expanded={visible}
        title={visible ? 'Hide Question ID' : 'Show Question ID'}
        className={`inline-flex items-center justify-center w-6 h-6 rounded-md border transition-colors shrink-0 ${
          visible
            ? 'border-blue-400 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400'
            : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
      >
        {visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}
