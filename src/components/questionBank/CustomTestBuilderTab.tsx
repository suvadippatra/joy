import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Play,
  RotateCcw,
  Timer,
  Clock,
  Shuffle,
  ListOrdered,
  AlertCircle,
  Hash,
  Atom,
  FileText,
  FileCode2,
  CheckSquare,
  Square,
  Search,
} from 'lucide-react';
import {
  ActiveExamSession,
  DEFAULT_MARKING_SCHEME,
  ParsedPortalBank,
  PhysicsConstant,
  QuestionRecord,
  QuestionType,
  TimerMode,
} from '../../types/questionBank';
import { saveActiveExamSession } from '../../hooks/useQuestionBankHistory';
import {
  loadSavedPhysicsConstants,
  savePhysicsConstants,
} from '../../data/questionBank/physicsConstants';
import { PhysicsConstantsEditorModal } from './PhysicsConstantsEditorModal';
import { ExplorerTestPreset } from './BankExplorerTab';
import { DirectExportModal, DirectExportMode } from './DirectExportModal';

interface CustomTestBuilderTabProps {
  bank: ParsedPortalBank;
  initialPreset?: ExplorerTestPreset | null;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function CustomTestBuilderTab({ bank, initialPreset }: CustomTestBuilderTabProps) {
  const navigate = useNavigate();
  const draftStorageKey = `qb_custom_test_draft_${bank.portal.id}`;

  const savedDraft = useMemo(() => {
    if (initialPreset) return null;
    try {
      const raw = sessionStorage.getItem(draftStorageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [draftStorageKey, initialPreset]);

  const [selectedFields, setSelectedFields] = useState<string[]>(
    initialPreset?.fields || savedDraft?.selectedFields || []
  );
  const [selectedSubFieldCodes, setSelectedSubFieldCodes] = useState<string[]>(
    initialPreset?.subFieldCodes || savedDraft?.selectedSubFieldCodes || []
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    initialPreset?.tags || savedDraft?.selectedTags || []
  );
  const [selectedExams, setSelectedExams] = useState<string[]>(
    initialPreset?.exams || savedDraft?.selectedExams || []
  );
  const [selectedYears, setSelectedYears] = useState<number[]>(
    initialPreset?.years || savedDraft?.selectedYears || []
  );
  const [questionType, setQuestionType] = useState<'ALL' | QuestionType>(
    savedDraft?.questionType || 'ALL'
  );

  const [selectionMode, setSelectionMode] = useState<'auto' | 'manual'>(
    savedDraft?.selectionMode || 'auto'
  );
  const [manualPickedIds, setManualPickedIds] = useState<string[]>(
    savedDraft?.manualPickedIds || []
  );
  const [manualSearchQuery, setManualSearchQuery] = useState<string>('');
  const [manualVisibleLimit, setManualVisibleLimit] = useState<number>(40);

  const [requestedCountInput, setRequestedCountInput] = useState<string>(
    savedDraft?.requestedCountInput || '20'
  );
  const [timerMode, setTimerMode] = useState<TimerMode>(
    savedDraft?.timerMode || 'countdown'
  );
  const [durationMinutesInput, setDurationMinutesInput] = useState<string>(
    savedDraft?.durationMinutesInput || '45'
  );
  const [randomizeOrder, setRandomizeOrder] = useState<boolean>(
    savedDraft?.randomizeOrder ?? true
  );
  const [customTitle, setCustomTitle] = useState<string>(savedDraft?.customTitle || '');
  const [subFieldSearch, setSubFieldSearch] = useState<string>('');
  const [tagSearch, setTagSearch] = useState<string>('');
  const [physicsConstants, setPhysicsConstants] = useState<PhysicsConstant[]>(() =>
    loadSavedPhysicsConstants()
  );
  const [constantsModalOpen, setConstantsModalOpen] = useState(false);

  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportModalMode, setExportModalMode] = useState<DirectExportMode>('qp');
  const [exportTargetQuestions, setExportTargetQuestions] = useState<QuestionRecord[]>([]);

  // Persist builder work-in-progress to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(
        draftStorageKey,
        JSON.stringify({
          selectedFields,
          selectedSubFieldCodes,
          selectedTags,
          selectedExams,
          selectedYears,
          questionType,
          selectionMode,
          manualPickedIds,
          requestedCountInput,
          timerMode,
          durationMinutesInput,
          randomizeOrder,
          customTitle,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [
    draftStorageKey,
    selectedFields,
    selectedSubFieldCodes,
    selectedTags,
    selectedExams,
    selectedYears,
    questionType,
    selectionMode,
    manualPickedIds,
    requestedCountInput,
    timerMode,
    durationMinutesInput,
    randomizeOrder,
    customTitle,
  ]);

  const handleConstantsChange = (next: PhysicsConstant[]) => {
    setPhysicsConstants(next);
    savePhysicsConstants(next);
  };

  const activeConstantsCount = physicsConstants.filter((c) => c.enabled !== false).length;

  const parsedRequested = parseInt(requestedCountInput, 10);
  const requestedCount = Number.isFinite(parsedRequested) && parsedRequested > 0 ? parsedRequested : 1;
  const parsedDuration = parseInt(durationMinutesInput, 10);
  const durationMinutes = Number.isFinite(parsedDuration) && parsedDuration > 0 ? parsedDuration : 30;

  // Apply incoming preset from Explorer or PYQs page when changed
  useEffect(() => {
    if (!initialPreset) return;
    setSelectedFields(initialPreset.fields || []);
    setSelectedSubFieldCodes(initialPreset.subFieldCodes || []);
    setSelectedTags(initialPreset.tags || []);
    setSelectedExams(initialPreset.exams || []);
    setSelectedYears(initialPreset.years || []);
  }, [initialPreset]);

  // Available sub-fields scoped to selected fields (or all populated sub-fields)
  const visibleSubFields = useMemo(() => {
    const sourceFields =
      selectedFields.length > 0
        ? bank.fields.filter((f) => selectedFields.includes(f.name))
        : bank.fields;
    const all = sourceFields.flatMap((f) => f.subFields);
    const qLower = subFieldSearch.trim().toLowerCase();
    if (!qLower) return all;
    return all.filter(
      (sf) => sf.name.toLowerCase().includes(qLower) || sf.code.toLowerCase().includes(qLower)
    );
  }, [bank.fields, selectedFields, subFieldSearch]);

  // Available tags scoped to selected fields/sub-fields
  const availableTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const q of bank.questions) {
      if (selectedFields.length > 0 && !selectedFields.includes(q.field)) continue;
      if (selectedSubFieldCodes.length > 0 && !selectedSubFieldCodes.includes(q.subFieldCode)) {
        continue;
      }
      for (const tag of q.tags) {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      }
    }
    const qLower = tagSearch.trim().toLowerCase();
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .filter((t) => !qLower || t.name.toLowerCase().includes(qLower))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [bank.questions, selectedFields, selectedSubFieldCodes, tagSearch]);

  // Matching question pool
  const matchingPool = useMemo(() => {
    return bank.questions.filter((q) => {
      if (selectedFields.length > 0 && !selectedFields.includes(q.field)) return false;
      if (selectedSubFieldCodes.length > 0 && !selectedSubFieldCodes.includes(q.subFieldCode)) {
        return false;
      }
      if (
        selectedTags.length > 0 &&
        !selectedTags.some((tag) => q.tags.some((qt) => qt.toLowerCase() === tag.toLowerCase()))
      ) {
        return false;
      }
      if (selectedExams.length > 0 && !selectedExams.includes(q.exam)) return false;
      if (selectedYears.length > 0 && !selectedYears.includes(q.year)) return false;
      if (questionType !== 'ALL' && q.type !== questionType) return false;
      return true;
    });
  }, [
    bank.questions,
    selectedFields,
    selectedSubFieldCodes,
    selectedTags,
    selectedExams,
    selectedYears,
    questionType,
  ]);

  const manualFilteredPool = useMemo(() => {
    const qLower = manualSearchQuery.trim().toLowerCase();
    if (!qLower) return matchingPool;
    return matchingPool.filter(
      (q) =>
        q.questionText.toLowerCase().includes(qLower) ||
        q.uniqueId.toLowerCase().includes(qLower) ||
        q.subField.toLowerCase().includes(qLower) ||
        q.tags.some((t) => t.toLowerCase().includes(qLower))
    );
  }, [matchingPool, manualSearchQuery]);

  const manualPickedQuestions = useMemo(() => {
    const idSet = new Set(manualPickedIds);
    return bank.questions.filter((q) => idSet.has(q.uniqueId));
  }, [bank.questions, manualPickedIds]);

  const availableCount = matchingPool.length;
  const autoEffectiveCount = Math.min(Math.max(1, requestedCount || 1), availableCount);
  const effectiveCount =
    selectionMode === 'manual' ? manualPickedQuestions.length : autoEffectiveCount;
  const exceedsStock =
    selectionMode === 'auto' && availableCount > 0 && requestedCount > availableCount;

  const autoGeneratedTitle = useMemo(() => {
    const parts: string[] = [];
    if (selectedSubFieldCodes.length === 1) {
      const sf = visibleSubFields.find((s) => s.code === selectedSubFieldCodes[0]);
      if (sf) parts.push(sf.name);
    } else if (selectedFields.length === 1) {
      parts.push(selectedFields[0]);
    } else if (selectedFields.length > 1) {
      parts.push(`${selectedFields.length} Physics Fields`);
    } else {
      parts.push(bank.portal.name);
    }

    if (selectedTags.length === 1) {
      parts.push(`#${selectedTags[0]}`);
    }
    if (questionType !== 'ALL') {
      parts.push(questionType);
    }
    return `${parts.join(' · ')} (${effectiveCount}Q)`;
  }, [
    bank.portal.name,
    selectedFields,
    selectedSubFieldCodes,
    selectedTags,
    questionType,
    visibleSubFields,
    effectiveCount,
  ]);

  const filterSummary = useMemo(() => {
    if (selectionMode === 'manual') {
      return `Manual Selection (${manualPickedQuestions.length} Questions)`;
    }
    const tokens: string[] = [];
    if (selectedFields.length > 0) tokens.push(selectedFields.join(', '));
    if (selectedSubFieldCodes.length > 0) {
      const names = selectedSubFieldCodes
        .map((code) => bank.portal.subFieldLabels[code] || code)
        .slice(0, 3);
      tokens.push(names.join(', '));
    }
    if (selectedTags.length > 0) tokens.push(selectedTags.map((t) => `#${t}`).slice(0, 3).join(' '));
    if (selectedExams.length > 0) tokens.push(selectedExams.join(', '));
    if (selectedYears.length > 0) tokens.push(selectedYears.join(', '));
    if (questionType !== 'ALL') tokens.push(`${questionType} only`);
    return tokens.length > 0 ? tokens.join(' · ') : 'Full Bank Selection';
  }, [
    selectionMode,
    manualPickedQuestions.length,
    bank.portal.subFieldLabels,
    selectedFields,
    selectedSubFieldCodes,
    selectedTags,
    selectedExams,
    selectedYears,
    questionType,
  ]);

  const toggleString = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const toggleNumber = (list: number[], value: number, setter: (next: number[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleToggleField = (fieldName: string) => {
    const nextFields = selectedFields.includes(fieldName)
      ? selectedFields.filter((f) => f !== fieldName)
      : [...selectedFields, fieldName];
    setSelectedFields(nextFields);
    if (nextFields.length > 0) {
      const allowedCodes = new Set(
        bank.fields
          .filter((f) => nextFields.includes(f.name))
          .flatMap((f) => f.subFields.map((sf) => sf.code))
      );
      setSelectedSubFieldCodes((prev) => prev.filter((c) => allowedCodes.has(c)));
    }
  };

  const handleResetFilters = () => {
    setSelectedFields([]);
    setSelectedSubFieldCodes([]);
    setSelectedTags([]);
    setSelectedExams([]);
    setSelectedYears([]);
    setQuestionType('ALL');
    setTagSearch('');
  };

  const resolveActiveQuestions = (): QuestionRecord[] => {
    if (selectionMode === 'manual') {
      const base = manualPickedQuestions;
      return randomizeOrder ? shuffleArray(base) : base;
    }
    if (availableCount === 0) return [];
    const orderedPool = randomizeOrder ? shuffleArray(matchingPool) : matchingPool;
    return orderedPool.slice(0, autoEffectiveCount);
  };

  const handleStartExam = () => {
    const picked = resolveActiveQuestions();
    if (picked.length === 0) return;
    const sessionId = `qb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const session: ActiveExamSession = {
      sessionId,
      portalId: bank.portal.id,
      portalName: bank.portal.name,
      title: customTitle.trim() || autoGeneratedTitle,
      createdAt: new Date().toISOString(),
      timerMode,
      durationMinutes: Math.max(1, Number(durationMinutes) || 30),
      markingScheme: { ...DEFAULT_MARKING_SCHEME },
      questionIds: picked.map((q) => q.uniqueId),
      filterSummary,
      constants: physicsConstants.filter((c) => c.enabled !== false),
    };

    saveActiveExamSession(session);
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        void document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {
      // ignore browsers blocking fullscreen
    }
    navigate(`/bank/${bank.portal.id}/exam/${sessionId}`);
  };

  const handleOpenExport = (mode: DirectExportMode) => {
    const picked = resolveActiveQuestions();
    if (picked.length === 0) return;
    setExportTargetQuestions(picked);
    setExportModalMode(mode);
    setExportModalOpen(true);
  };

  const toggleManualPick = (uniqueId: string) => {
    setManualPickedIds((prev) =>
      prev.includes(uniqueId) ? prev.filter((id) => id !== uniqueId) : [...prev, uniqueId]
    );
  };

  const handleSelectAllFiltered = () => {
    const allFilteredIds = manualFilteredPool.map((q) => q.uniqueId);
    setManualPickedIds((prev) => Array.from(new Set([...prev, ...allFilteredIds])));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left 7 Columns: Multi-Dimensional Filters & Manual Question Picker */}
      <div className="lg:col-span-7 space-y-4">
        {/* Selection Mode Switcher */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Selection Mode
            </span>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5">
            <button
              type="button"
              onClick={() => setSelectionMode('auto')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                selectionMode === 'auto'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Auto Pick by Count ({autoEffectiveCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectionMode('manual');
                if (manualPickedIds.length === 0 && matchingPool.length > 0) {
                  setManualPickedIds(
                    matchingPool.slice(0, autoEffectiveCount).map((q) => q.uniqueId)
                  );
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                selectionMode === 'manual'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Choose Questions ({manualPickedIds.length})
            </button>
          </div>
        </section>

        {/* Fields Filter */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Physics Fields</h3>
            {(selectedFields.length > 0 ||
              selectedSubFieldCodes.length > 0 ||
              selectedTags.length > 0 ||
              selectedExams.length > 0 ||
              selectedYears.length > 0 ||
              questionType !== 'ALL') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {bank.fields.map((field) => {
              const active = selectedFields.includes(field.name);
              return (
                <button
                  key={field.name}
                  type="button"
                  onClick={() => handleToggleField(field.name)}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium border transition-colors ${
                    active
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400'
                  }`}
                >
                  {field.name}{' '}
                  <span
                    className={`tabular-nums text-xs ${
                      active ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    ({field.questionCount})
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Sub-Fields Filter */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Sub-Fields{' '}
              <span className="text-xs font-normal text-slate-400 tabular-nums">
                ({selectedSubFieldCodes.length > 0 ? `${selectedSubFieldCodes.length} selected` : visibleSubFields.length})
              </span>
            </h3>
            <input
              type="text"
              value={subFieldSearch}
              onChange={(e) => setSubFieldSearch(e.target.value)}
              placeholder="Search sub-fields..."
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 w-44 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1">
            {visibleSubFields.map((sf) => {
              const active = selectedSubFieldCodes.includes(sf.code);
              return (
                <button
                  key={`${sf.field}::${sf.code}::${sf.name}`}
                  type="button"
                  title={`${sf.field} · ${sf.code}`}
                  onClick={() => toggleString(selectedSubFieldCodes, sf.code, setSelectedSubFieldCodes)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                  }`}
                >
                  {sf.name}{' '}
                  <span
                    className={`tabular-nums ${
                      active ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    ({sf.questionCount})
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Hashtag Tags Filter */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Hashtag Topics</h3>
            <input
              type="text"
              value={tagSearch}
              onChange={(e) => setTagSearch(e.target.value)}
              placeholder="Filter #tags..."
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 w-40 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
            {availableTags.slice(0, 45).map((tag) => {
              const active = selectedTags.includes(tag.name);
              return (
                <button
                  key={tag.name}
                  type="button"
                  onClick={() => toggleString(selectedTags, tag.name, setSelectedTags)}
                  className={`inline-flex items-center gap-0.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                  }`}
                >
                  <Hash className="w-3 h-3 opacity-70" />
                  <span>{tag.name}</span>
                  <span
                    className={`ml-0.5 tabular-nums ${
                      active ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    ({tag.count})
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Exam, Year & Question Type */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Exam Source
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {bank.stats.exams.map((ex) => {
                const active = selectedExams.includes(ex.name);
                return (
                  <button
                    key={ex.name}
                    type="button"
                    onClick={() => toggleString(selectedExams, ex.name, setSelectedExams)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {ex.name} ({ex.count})
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Year
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {bank.stats.years.map((yr) => {
                const active = selectedYears.includes(yr.year);
                return (
                  <button
                    key={yr.year}
                    type="button"
                    onClick={() => toggleNumber(selectedYears, yr.year, setSelectedYears)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border tabular-nums transition-colors ${
                      active
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {yr.year} ({yr.count})
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Question Type
            </h4>
            <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5">
              {(['ALL', 'MCQ', 'NAT'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setQuestionType(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    questionType === t
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Manual Question Picker List */}
        {selectionMode === 'manual' && (
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Choose Questions
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold tabular-nums">
                  {manualPickedIds.length} chosen
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSelectAllFiltered}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                >
                  Select Filtered ({manualFilteredPool.length})
                </button>
                <button
                  type="button"
                  onClick={() => setManualPickedIds([])}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Clear Chosen
                </button>
              </div>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={manualSearchQuery}
                onChange={(e) => setManualSearchQuery(e.target.value)}
                placeholder="Search question text, ID, or sub-field..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
              {manualFilteredPool.slice(0, manualVisibleLimit).map((q) => {
                const isSelected = manualPickedIds.includes(q.uniqueId);
                return (
                  <button
                    key={q.uniqueId}
                    type="button"
                    onClick={() => toggleManualPick(q.uniqueId)}
                    className={`w-full text-left px-3 py-2.5 flex items-start gap-2.5 transition-colors ${
                      isSelected
                        ? 'bg-blue-50/70 dark:bg-blue-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {q.exam} {q.year}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                          {q.subField}
                        </span>
                        <span className="text-slate-400 font-mono">{q.uniqueId}</span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200 line-clamp-2">
                        {q.questionText.replace(/\$/g, '')}
                      </p>
                    </div>
                  </button>
                );
              })}
              {manualFilteredPool.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-400">
                  No questions match your search or filter.
                </div>
              )}
            </div>

            {manualFilteredPool.length > manualVisibleLimit && (
              <button
                type="button"
                onClick={() => setManualVisibleLimit((prev) => prev + 50)}
                className="w-full py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Show More ({manualFilteredPool.length - manualVisibleLimit} remaining)
              </button>
            )}
          </section>
        )}
      </div>

      {/* Right 5 Columns: Exam Configuration, Direct Exports & Launch Card */}
      <aside className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-5 lg:sticky lg:top-20">
        {/* Live Stock Counter */}
        <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
          <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {selectionMode === 'manual' ? 'Manually Chosen Questions' : 'Matching Question Pool'}
          </span>
          <span
            className={`text-2xl font-bold tabular-nums ${
              effectiveCount > 0
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {selectionMode === 'manual' ? manualPickedQuestions.length : availableCount}
          </span>
        </div>

        {/* Question Count + Stock Guard (only in Auto mode) */}
        {selectionMode === 'auto' && (
          <div className="space-y-2">
            <label
              htmlFor="qb-count-input"
              className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Number of Questions
            </label>
            <div className="flex items-center gap-2">
              <input
                id="qb-count-input"
                type="number"
                min={1}
                max={Math.max(1, bank.stats.totalQuestions)}
                value={requestedCountInput}
                onChange={(e) => setRequestedCountInput(e.target.value)}
                onBlur={() => {
                  const clamped = Math.min(
                    Math.max(1, parseInt(requestedCountInput, 10) || 1),
                    Math.max(1, bank.stats.totalQuestions)
                  );
                  setRequestedCountInput(String(clamped));
                }}
                className="w-24 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex flex-wrap gap-1.5">
                {[10, 20, 30].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRequestedCountInput(String(preset))}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border tabular-nums transition-colors ${
                      requestedCount === preset
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
                {availableCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setRequestedCountInput(String(availableCount))}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border tabular-nums transition-colors ${
                      requestedCount === availableCount
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                    }`}
                  >
                    All ({availableCount})
                  </button>
                )}
              </div>
            </div>

            {exceedsStock && (
              <div className="flex items-start justify-between gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 p-3 text-xs text-amber-900 dark:text-amber-200">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    Only <strong className="tabular-nums">{availableCount}</strong> questions are
                    available in stock for this selection — exam will launch with all{' '}
                    <strong className="tabular-nums">{availableCount}</strong> available questions.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setRequestedCountInput(String(availableCount))}
                  className="shrink-0 px-2 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold tabular-nums transition-colors"
                >
                  Set {availableCount}
                </button>
              </div>
            )}

            {availableCount === 0 && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 p-3 text-xs text-rose-900 dark:text-rose-200">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <span>No questions match this filter combination. Adjust filters to build a test.</span>
              </div>
            )}
          </div>
        )}

        {/* Exam Title */}
        <div className="space-y-1.5">
          <label
            htmlFor="qb-exam-title"
            className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Exam Title
          </label>
          <input
            id="qb-exam-title"
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder={autoGeneratedTitle}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Timer Mode & Duration */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Timer Mode
            </span>
            <div className="grid grid-cols-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => setTimerMode('countdown')}
                className={`flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  timerMode === 'countdown'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                <span>Countdown</span>
              </button>
              <button
                type="button"
                onClick={() => setTimerMode('stopwatch')}
                className={`flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  timerMode === 'stopwatch'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Stopwatch</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="qb-duration-input"
              className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              {timerMode === 'countdown' ? 'Time Limit (min)' : 'Target Time (min)'}
            </label>
            <input
              id="qb-duration-input"
              type="number"
              min={1}
              max={360}
              value={durationMinutesInput}
              onChange={(e) => setDurationMinutesInput(e.target.value)}
              onBlur={() => {
                const clamped = Math.min(Math.max(1, parseInt(durationMinutesInput, 10) || 30), 360);
                setDurationMinutesInput(String(clamped));
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Question Order */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Question Order
          </span>
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5">
            <button
              type="button"
              onClick={() => setRandomizeOrder(true)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                randomizeOrder
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Randomized</span>
            </button>
            <button
              type="button"
              onClick={() => setRandomizeOrder(false)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                !randomizeOrder
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Sequential</span>
            </button>
          </div>
        </div>

        {/* Physics Constants Editor Row */}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Atom className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
              Physics Constants
            </span>
            <span className="text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
              ({activeConstantsCount} active)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setConstantsModalOpen(true)}
            className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-blue-500 text-blue-600 dark:text-blue-400 font-semibold shrink-0 transition-colors"
          >
            Edit List
          </button>
        </div>

        {/* Marking Rule Summary */}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 px-3.5 py-2.5 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          <span className="font-semibold text-slate-700 dark:text-slate-200">Marking Scheme</span>
          <span>
            +{DEFAULT_MARKING_SCHEME.correctMarks} Correct &middot; -{DEFAULT_MARKING_SCHEME.wrongMarks}{' '}
            Wrong &middot; 0 Unattempted
          </span>
        </div>

        {/* Primary Launch CTA + Direct QP / HTML Exports */}
        <div className="space-y-2.5">
          <button
            type="button"
            disabled={effectiveCount === 0}
            onClick={handleStartExam}
            className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              {effectiveCount > 0
                ? `Start NTA Exam (${effectiveCount} Question${effectiveCount === 1 ? '' : 's'})`
                : 'No Questions Selected'}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={effectiveCount === 0}
              onClick={() => handleOpenExport('qp')}
              className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:border-blue-500 dark:hover:border-blue-500 disabled:opacity-50 text-slate-800 dark:text-slate-100 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Download QP (English)</span>
            </button>
            <button
              type="button"
              disabled={effectiveCount === 0}
              onClick={() => handleOpenExport('cbt')}
              className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:border-indigo-500 dark:hover:border-indigo-500 disabled:opacity-50 text-slate-800 dark:text-slate-100 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <FileCode2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>Export CBT HTML</span>
            </button>
          </div>
        </div>
      </aside>

      <PhysicsConstantsEditorModal
        isOpen={constantsModalOpen}
        onClose={() => setConstantsModalOpen(false)}
        constants={physicsConstants}
        onChange={handleConstantsChange}
      />

      <DirectExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        mode={exportModalMode}
        questions={exportTargetQuestions}
        defaultTitle={customTitle.trim() || autoGeneratedTitle}
        defaultSubtitle={bank.portal.name}
        defaultDurationMinutes={durationMinutes}
        defaultCorrectMarks={DEFAULT_MARKING_SCHEME.correctMarks}
        defaultWrongMarks={DEFAULT_MARKING_SCHEME.wrongMarks}
      />
    </div>
  );
}
