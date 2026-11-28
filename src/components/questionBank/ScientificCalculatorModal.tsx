import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, X } from 'lucide-react';

interface ScientificCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CalcState {
  display: string;
  firstOp: number | null;
  waitingForSecondOp: boolean;
  operator: string | null;
  memory: number;
  angleMode: 'deg' | 'rad';
}

const INITIAL_STATE: CalcState = {
  display: '0',
  firstOp: null,
  waitingForSecondOp: false,
  operator: null,
  memory: 0,
  angleMode: 'deg',
};

function performCalculation(op: string, first: number, second: number): number {
  switch (op) {
    case '+':
      return first + second;
    case '-':
      return first - second;
    case '*':
      return first * second;
    case '/':
      return first / second;
    case 'Mod':
      return first % second;
    case 'pow':
      return Math.pow(first, second);
    case 'yroot':
      return Math.pow(first, 1 / second);
    case 'logy':
      return Math.log(first) / Math.log(second);
    default:
      return second;
  }
}

function formatCalcResult(val: number): string {
  if (!Number.isFinite(val)) return 'Error';
  // Avoid floating point noise like 0.30000000000000004
  const rounded = Number(val.toPrecision(12));
  return String(rounded);
}

/**
 * Exact React port of the CBT Scientific Calculator (matches HTML test calculator layout & operations).
 * Draggable on desktop; cleanly responsive on narrow mobile screens without overflow.
 */
export function ScientificCalculatorModal({
  isOpen,
  onClose,
}: ScientificCalculatorModalProps) {
  const [state, setState] = useState<CalcState>(INITIAL_STATE);
  const [showHelp, setShowHelp] = useState(false);

  // Desktop drag positioning
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!dragRef.current) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      const nextX = Math.max(
        8,
        Math.min(window.innerWidth - 260, dragRef.current.origX + (clientX - dragRef.current.startX))
      );
      const nextY = Math.max(
        8,
        Math.min(window.innerHeight - 100, dragRef.current.origY + (clientY - dragRef.current.startY))
      );
      setPos({ x: nextX, y: nextY });
    };
    const handleUp = () => {
      dragRef.current = null;
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchmove', handleMove, { passive: true });
    window.addEventListener('touchend', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const startDrag = (e: React.MouseEvent | React.TouchEvent) => {
    if (window.innerWidth < 640) return; // keep centered on small mobile
    const rect = panelRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    dragRef.current = {
      startX: clientX,
      startY: clientY,
      origX: rect.left,
      origY: rect.top,
    };
  };

  const calcInput = (digit: string) => {
    setState((prev) => {
      if (prev.display === 'Error') {
        return { ...prev, display: digit, waitingForSecondOp: false };
      }
      if (digit === '.' && prev.display.includes('.') && !prev.waitingForSecondOp) {
        return prev;
      }
      if (prev.waitingForSecondOp) {
        return {
          ...prev,
          display: digit === '.' ? '0.' : digit,
          waitingForSecondOp: false,
        };
      }
      return {
        ...prev,
        display: prev.display === '0' && digit !== '.' ? digit : prev.display + digit,
      };
    });
  };

  const calcClear = () => {
    setState((prev) => ({
      ...prev,
      display: '0',
      firstOp: null,
      waitingForSecondOp: false,
      operator: null,
    }));
  };

  const calcBackspace = () => {
    setState((prev) => ({
      ...prev,
      display: prev.display.length > 1 && prev.display !== 'Error' ? prev.display.slice(0, -1) : '0',
    }));
  };

  const calcNegate = () => {
    setState((prev) => {
      const val = parseFloat(prev.display);
      if (!Number.isFinite(val)) return prev;
      return { ...prev, display: String(-val) };
    });
  };

  const toggleAngle = (mode: 'deg' | 'rad') => {
    setState((prev) => ({ ...prev, angleMode: mode }));
  };

  const calcFunc = (func: string) => {
    setState((prev) => {
      const val = parseFloat(prev.display);
      if (!Number.isFinite(val)) return { ...prev, display: 'Error', waitingForSecondOp: true };
      const toRad = (v: number) => (prev.angleMode === 'deg' ? v * (Math.PI / 180) : v);
      const fromRad = (v: number) => (prev.angleMode === 'deg' ? v * (180 / Math.PI) : v);
      let res = 0;

      switch (func) {
        case 'sin':
          res = Math.sin(toRad(val));
          break;
        case 'cos':
          res = Math.cos(toRad(val));
          break;
        case 'tan':
          res = Math.tan(toRad(val));
          break;
        case 'asin':
          res = fromRad(Math.asin(val));
          break;
        case 'acos':
          res = fromRad(Math.acos(val));
          break;
        case 'atan':
          res = fromRad(Math.atan(val));
          break;
        case 'sinh':
          res = Math.sinh(val);
          break;
        case 'cosh':
          res = Math.cosh(val);
          break;
        case 'tanh':
          res = Math.tanh(val);
          break;
        case 'asinh':
          res = Math.asinh(val);
          break;
        case 'acosh':
          res = Math.acosh(val);
          break;
        case 'atanh':
          res = Math.atanh(val);
          break;
        case 'ln':
          res = Math.log(val);
          break;
        case 'log':
          res = Math.log10(val);
          break;
        case 'log2':
          res = Math.log2(val);
          break;
        case 'sq':
          res = val * val;
          break;
        case 'cube':
          res = val * val * val;
          break;
        case 'sqrt':
          res = Math.sqrt(val);
          break;
        case 'cbrt':
          res = Math.cbrt(val);
          break;
        case 'fact': {
          if (val < 0 || !Number.isInteger(val) || val > 170) {
            res = NaN;
          } else {
            res = 1;
            for (let i = 2; i <= val; i++) res *= i;
          }
          break;
        }
        case 'exp':
        case 'ex':
          res = Math.exp(val);
          break;
        case 'pow10':
          res = Math.pow(10, val);
          break;
        case 'abs':
          res = Math.abs(val);
          break;
        default:
          res = val;
      }

      return {
        ...prev,
        display: formatCalcResult(res),
        waitingForSecondOp: true,
      };
    });
  };

  const calcConst = (c: 'pi' | 'e') => {
    setState((prev) => ({
      ...prev,
      display: c === 'pi' ? String(Math.PI) : String(Math.E),
      waitingForSecondOp: true,
    }));
  };

  const calcDualOp = (nextOp: string) => {
    setState((prev) => {
      const inputValue = parseFloat(prev.display);
      if (!Number.isFinite(inputValue)) return prev;
      if (prev.operator && prev.waitingForSecondOp) {
        return { ...prev, operator: nextOp };
      }
      if (prev.firstOp == null) {
        return {
          ...prev,
          firstOp: inputValue,
          waitingForSecondOp: true,
          operator: nextOp,
        };
      }
      if (prev.operator) {
        const result = performCalculation(prev.operator, prev.firstOp, inputValue);
        return {
          ...prev,
          display: formatCalcResult(result),
          firstOp: Number.isFinite(result) ? result : null,
          waitingForSecondOp: true,
          operator: nextOp,
        };
      }
      return { ...prev, waitingForSecondOp: true, operator: nextOp };
    });
  };

  const calcEqual = () => {
    setState((prev) => {
      const inputValue = parseFloat(prev.display);
      if (prev.operator && prev.firstOp != null && Number.isFinite(inputValue)) {
        const result = performCalculation(prev.operator, prev.firstOp, inputValue);
        return {
          ...prev,
          display: formatCalcResult(result),
          firstOp: null,
          operator: null,
          waitingForSecondOp: true,
        };
      }
      return prev;
    });
  };

  const calcMem = (op: 'MC' | 'MR' | 'MS' | 'M+' | 'M-') => {
    setState((prev) => {
      const val = parseFloat(prev.display) || 0;
      switch (op) {
        case 'MC':
          return { ...prev, memory: 0 };
        case 'MR':
          return { ...prev, display: String(prev.memory), waitingForSecondOp: true };
        case 'MS':
          return { ...prev, memory: val };
        case 'M+':
          return { ...prev, memory: prev.memory + val };
        case 'M-':
          return { ...prev, memory: prev.memory - val };
      }
    });
  };

  const btnBase =
    'h-8 sm:h-9 px-0.5 text-[11px] sm:text-xs font-bold rounded border border-slate-400 dark:border-slate-600 select-none active:scale-95 transition-transform flex items-center justify-center';
  const btnNum = `${btnBase} bg-gradient-to-b from-white to-slate-200 dark:from-slate-700 dark:to-slate-800 text-slate-900 dark:text-slate-100 hover:brightness-95`;
  const btnDark = `${btnBase} bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700`;
  const btnRed = `${btnBase} bg-gradient-to-b from-white to-slate-200 dark:from-slate-700 dark:to-slate-800 text-rose-700 dark:text-rose-400 hover:brightness-95`;
  const btnBlue = `${btnBase} bg-gradient-to-b from-blue-50 to-blue-100 dark:from-blue-900/60 dark:to-blue-950 text-blue-700 dark:text-blue-300 border-blue-400 dark:border-blue-600`;

  const positionStyle: React.CSSProperties = pos
    ? { left: pos.x, top: pos.y }
    : {};

  return (
    <div
      ref={panelRef}
      style={positionStyle}
      className={`fixed z-50 w-[min(96vw,460px)] rounded-xl border border-slate-400 dark:border-slate-700 bg-slate-200 dark:bg-slate-900 shadow-2xl overflow-hidden ${
        pos ? '' : 'top-14 sm:top-16 right-2 sm:right-6'
      }`}
      role="dialog"
      aria-label="Scientific Calculator"
    >
      {/* Draggable Header (matches CBT blue header) */}
      <div
        onMouseDown={startDrag}
        onTouchStart={startDrag}
        className="bg-[#0056b3] dark:bg-blue-800 text-white px-3 py-2 flex items-center justify-between gap-2 select-none sm:cursor-move"
      >
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
          <span>Scientific Calculator</span>
          {state.operator && (
            <span className="px-1.5 py-0.5 rounded bg-white/20 text-[10px] font-mono">
              {state.operator}
            </span>
          )}
          {state.memory !== 0 && (
            <span className="px-1.5 py-0.5 rounded bg-amber-400/25 text-amber-100 text-[10px] font-mono">
              M
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={() => setShowHelp((v) => !v)}
            className="p-1 rounded-full hover:bg-white/15 transition-colors"
            title="Calculator Instructions"
            aria-label="Calculator Instructions"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/15 transition-colors"
            title="Close Calculator"
            aria-label="Close Calculator"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Help Instructions Overlay */}
      {showHelp && (
        <div className="p-3 bg-white dark:bg-slate-950 border-b border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 max-h-56 overflow-y-auto space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-blue-700 dark:text-blue-400">Calculator Instructions</h4>
            <button
              type="button"
              onClick={() => setShowHelp(false)}
              className="text-[11px] font-semibold text-blue-600 hover:underline"
            >
              Hide
            </button>
          </div>
          <ul className="list-disc pl-4 space-y-1">
            <li>Press <strong>C</strong> before starting a new calculation.</li>
            <li>Select <strong>Deg</strong> or <strong>Rad</strong> before trigonometric operations (default: Deg).</li>
            <li>Use <strong>MS / MR / M+ / M- / MC</strong> for memory totals.</li>
            <li>Unary operations (sin, cos, ln, √, x², n!) apply immediately to the displayed value.</li>
          </ul>
        </div>
      )}

      {/* Calculator Body (Exact CBT 2-panel scientific layout) */}
      <div className="p-2.5 space-y-1.5 bg-slate-200 dark:bg-slate-900">
        {/* Display Area */}
        <div className="bg-white dark:bg-slate-950 border border-slate-400 dark:border-slate-700 rounded px-2.5 py-1.5 flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase text-blue-700 dark:text-blue-400 shrink-0">
            {state.angleMode}
          </span>
          <input
            type="text"
            readOnly
            value={state.display}
            aria-label="Calculator display"
            className="w-full bg-transparent text-right font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 outline-none"
          />
        </div>

        {/* Top Control Row 1 */}
        <div className="grid grid-cols-6 gap-1">
          <button type="button" className={btnNum} onClick={() => calcInput('0')}>
            0
          </button>
          <button type="button" className={btnNum} onClick={() => calcDualOp('Mod')}>
            Mod
          </button>
          <button
            type="button"
            className={
              state.angleMode === 'deg'
                ? `${btnBase} bg-blue-600 text-white border-blue-700`
                : btnNum
            }
            onClick={() => toggleAngle('deg')}
          >
            Deg
          </button>
          <button
            type="button"
            className={
              state.angleMode === 'rad'
                ? `${btnBase} bg-blue-600 text-white border-blue-700`
                : btnNum
            }
            onClick={() => toggleAngle('rad')}
          >
            Rad
          </button>
          <button type="button" className={btnRed} onClick={() => calcMem('MC')}>
            MC
          </button>
          <button type="button" className={btnRed} onClick={() => calcMem('MR')}>
            MR
          </button>
        </div>

        {/* Top Control Row 2: Memory */}
        <div className="grid grid-cols-3 gap-1">
          <button type="button" className={btnRed} onClick={() => calcMem('MS')}>
            MS
          </button>
          <button type="button" className={btnRed} onClick={() => calcMem('M+')}>
            M+
          </button>
          <button type="button" className={btnRed} onClick={() => calcMem('M-')}>
            M-
          </button>
        </div>

        {/* Main Scientific + Numeric Split Body */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
          {/* Left Scientific Functions Panel (5 cols x 5 rows) */}
          <div className="grid grid-cols-5 gap-1">
            <button type="button" className={btnDark} onClick={() => calcFunc('sinh')}>sinh</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('cosh')}>cosh</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('tanh')}>tanh</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('exp')}>Exp</button>
            <button type="button" className={btnDark} onClick={() => calcInput('(')}>(</button>

            <button type="button" className={btnDark} onClick={() => calcFunc('asinh')}>sinh⁻¹</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('acosh')}>cosh⁻¹</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('atanh')}>tanh⁻¹</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('log2')}>log₂x</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('ln')}>ln</button>

            <button type="button" className={btnDark} onClick={() => calcConst('pi')}>π</button>
            <button type="button" className={btnDark} onClick={() => calcConst('e')}>e</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('fact')}>n!</button>
            <button type="button" className={btnDark} onClick={() => calcDualOp('logy')}>logᵧx</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('pow10')}>10ˣ</button>

            <button type="button" className={btnDark} onClick={() => calcFunc('sin')}>sin</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('cos')}>cos</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('tan')}>tan</button>
            <button type="button" className={btnDark} onClick={() => calcDualOp('pow')}>xʸ</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('cube')}>x³</button>

            <button type="button" className={btnDark} onClick={() => calcFunc('asin')}>sin⁻¹</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('acos')}>cos⁻¹</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('atan')}>tan⁻¹</button>
            <button type="button" className={btnDark} onClick={() => calcDualOp('yroot')}>ʸ√x</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('cbrt')}>∛</button>
          </div>

          {/* Right Numeric & Core Ops Panel (5 cols x 5 rows) */}
          <div className="grid grid-cols-5 gap-1">
            <button type="button" className={btnDark} onClick={() => calcInput(')')}>)</button>
            <button type="button" className={btnRed} onClick={calcBackspace}>←</button>
            <button type="button" className={btnRed} onClick={calcClear}>C</button>
            <button type="button" className={btnDark} onClick={calcNegate}>+/-</button>
            <button type="button" className={btnDark} onClick={() => calcFunc('sqrt')}>√</button>

            <button type="button" className={btnDark} onClick={() => calcFunc('log')}>log</button>
            <button type="button" className={btnNum} onClick={() => calcInput('7')}>7</button>
            <button type="button" className={btnNum} onClick={() => calcInput('8')}>8</button>
            <button type="button" className={btnNum} onClick={() => calcInput('9')}>9</button>
            <button type="button" className={btnNum} onClick={() => calcDualOp('/')}>/</button>

            <button type="button" className={btnDark} onClick={() => calcFunc('ex')}>eˣ</button>
            <button type="button" className={btnNum} onClick={() => calcInput('4')}>4</button>
            <button type="button" className={btnNum} onClick={() => calcInput('5')}>5</button>
            <button type="button" className={btnNum} onClick={() => calcInput('6')}>6</button>
            <button type="button" className={btnNum} onClick={() => calcDualOp('*')}>*</button>

            <button type="button" className={btnDark} onClick={() => calcFunc('sq')}>x²</button>
            <button type="button" className={btnNum} onClick={() => calcInput('1')}>1</button>
            <button type="button" className={btnNum} onClick={() => calcInput('2')}>2</button>
            <button type="button" className={btnNum} onClick={() => calcInput('3')}>3</button>
            <button type="button" className={btnNum} onClick={() => calcDualOp('-')}>-</button>

            <button type="button" className={btnDark} onClick={() => calcFunc('abs')}>|x|</button>
            <button type="button" className={btnNum} onClick={() => calcInput('0')}>0</button>
            <button type="button" className={btnNum} onClick={() => calcInput('.')}>.</button>
            <button type="button" className={btnBlue} onClick={calcEqual}>=</button>
            <button type="button" className={btnNum} onClick={() => calcDualOp('+')}>+</button>
          </div>
        </div>
      </div>
    </div>
  );
}
