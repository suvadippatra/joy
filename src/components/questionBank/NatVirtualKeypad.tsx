import { Delete, RotateCcw } from 'lucide-react';

interface NatVirtualKeypadProps {
  value: string;
  onChange: (next: string) => void;
  specHint?: string;
}

const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '-', '0', '.'];

export function NatVirtualKeypad({ value, onChange, specHint }: NatVirtualKeypadProps) {
  const handleKeyPress = (key: string) => {
    if (key === '.') {
      if (value.includes('.')) return;
      onChange(value === '' || value === '-' ? `${value}0.` : `${value}.`);
      return;
    }
    if (key === '-') {
      if (value.startsWith('-')) {
        onChange(value.slice(1));
      } else {
        onChange(`-${value}`);
      }
      return;
    }
    if (value.length >= 16) return;
    onChange(value + key);
  };

  const handleBackspace = () => {
    onChange(value.slice(0, -1));
  };

  const handleInputChange = (raw: string) => {
    const cleaned = raw.replace(/[^0-9.-]/g, '');
    // Prevent multiple decimals or misplaced minus
    let normalized = '';
    let hasDot = false;
    for (let i = 0; i < cleaned.length; i++) {
      const ch = cleaned[i];
      if (ch === '-') {
        if (i === 0) normalized += ch;
      } else if (ch === '.') {
        if (!hasDot) {
          hasDot = true;
          normalized += ch;
        }
      } else {
        normalized += ch;
      }
    }
    onChange(normalized.slice(0, 16));
  };

  return (
    <div className="max-w-xs space-y-3">
      {specHint && (
        <div className="text-xs text-slate-600 dark:text-slate-400">
          {specHint}
        </div>
      )}

      <input
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(e) => handleInputChange(e.target.value)}
        placeholder="Enter numerical answer"
        aria-label="Numerical answer input"
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono text-base font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      />

      <div className="grid grid-cols-3 gap-2">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => handleKeyPress(key)}
            className="h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:border-blue-400 text-slate-900 dark:text-slate-100 font-mono font-semibold text-base tabular-nums transition-colors active:scale-95"
          >
            {key}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleBackspace}
          className="h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
        >
          <Delete className="w-4 h-4" />
          <span>Backspace</span>
        </button>
        <button
          type="button"
          onClick={() => onChange('')}
          className="h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-700 dark:hover:text-rose-300 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear</span>
        </button>
      </div>
    </div>
  );
}
