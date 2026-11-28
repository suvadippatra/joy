import { useState } from 'react';
import { Atom, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { PhysicsConstant } from '../../types/questionBank';
import { DEFAULT_PHYSICS_CONSTANTS } from '../../data/questionBank/physicsConstants';

interface PhysicsConstantsEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  constants: PhysicsConstant[];
  onChange: (next: PhysicsConstant[]) => void;
}

export function PhysicsConstantsEditorModal({
  isOpen,
  onClose,
  constants,
  onChange,
}: PhysicsConstantsEditorModalProps) {
  const [newSymbol, setNewSymbol] = useState('');
  const [newName, setNewName] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newUnit, setNewUnit] = useState('');

  if (!isOpen) return null;

  const updateRow = (id: string, patch: Partial<PhysicsConstant>) => {
    onChange(constants.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const removeRow = (id: string) => {
    onChange(constants.filter((c) => c.id !== id));
  };

  const handleAdd = () => {
    const name = newName.trim();
    const symbol = newSymbol.trim();
    const value = newValue.trim();
    if (!name || !value) return;
    const item: PhysicsConstant = {
      id: `custom-${Date.now()}`,
      name,
      symbol: symbol || name.slice(0, 3),
      value,
      unit: newUnit.trim(),
      enabled: true,
    };
    onChange([...constants, item]);
    setNewSymbol('');
    setNewName('');
    setNewValue('');
    setNewUnit('');
  };

  const handleReset = () => {
    onChange(DEFAULT_PHYSICS_CONSTANTS.map((c) => ({ ...c })));
  };

  const enabledCount = constants.filter((c) => c.enabled !== false).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs">
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-3xl w-full max-h-[86vh] flex flex-col shadow-2xl overflow-hidden"
        role="dialog"
        aria-label="Edit Physics Constants"
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Atom className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
              Edit Exam Constants
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              ({enabledCount}/{constants.length} active)
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-blue-400"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Defaults</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close constants editor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Editable List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
          {constants.map((c) => {
            const active = c.enabled !== false;
            return (
              <div
                key={c.id}
                className={`grid grid-cols-12 gap-1.5 items-center rounded-xl border p-2 transition-colors ${
                  active
                    ? 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40'
                    : 'border-slate-200/60 dark:border-slate-800/50 opacity-55'
                }`}
              >
                <div className="col-span-1 flex justify-center">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => updateRow(c.id, { enabled: e.target.checked })}
                    aria-label={`Enable ${c.name}`}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>
                <input
                  type="text"
                  value={c.symbol}
                  onChange={(e) => updateRow(c.id, { symbol: e.target.value })}
                  placeholder="$c$"
                  aria-label="Symbol"
                  className="col-span-2 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  value={c.name}
                  onChange={(e) => updateRow(c.id, { name: e.target.value })}
                  placeholder="Constant name"
                  aria-label="Name"
                  className="col-span-4 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  value={c.value}
                  onChange={(e) => updateRow(c.id, { value: e.target.value })}
                  placeholder="Value"
                  aria-label="Value"
                  className="col-span-2 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  value={c.unit}
                  onChange={(e) => updateRow(c.id, { unit: e.target.value })}
                  placeholder="Unit"
                  aria-label="Unit"
                  className="col-span-2 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300"
                />
                <div className="col-span-1 flex justify-center">
                  <button
                    type="button"
                    onClick={() => removeRow(c.id)}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                    aria-label={`Remove ${c.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Custom Constant Footer */}
        <div className="px-3 sm:px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-2.5">
          <div className="grid grid-cols-12 gap-1.5 items-center">
            <input
              type="text"
              value={newSymbol}
              onChange={(e) => setNewSymbol(e.target.value)}
              placeholder="Symbol ($R_\infty$)"
              className="col-span-3 sm:col-span-2 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Constant name"
              className="col-span-5 sm:col-span-4 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              placeholder="Value (1.097e7)"
              className="col-span-4 sm:col-span-3 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value)}
              placeholder="Unit (m⁻¹)"
              className="col-span-8 sm:col-span-2 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={handleAdd}
              disabled={!newName.trim() || !newValue.trim()}
              className="col-span-4 sm:col-span-1 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-semibold flex items-center justify-center"
              title="Add Constant"
              aria-label="Add Constant"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
