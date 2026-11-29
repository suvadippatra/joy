import { useState, useMemo, useEffect, useRef } from 'react';
import {
  ChevronRight,
  Search,
  Hash,
  Layers,
  FolderOpen,
  PlayCircle,
  X,
  ChevronsDownUp,
  SlidersHorizontal,
} from 'lucide-react';
import { ParsedPortalBank, QuestionType } from '../../types/questionBank';
import { getMatchingQuestionIdSet } from '../../utils/questionBankSearch';
import { QuestionCard } from './QuestionCard';

export interface ExplorerTestPreset {
  fields?: string[];
  subFieldCodes?: string[];
  tags?: string[];
  exams?: string[];
  years?: number[];
}

export interface ExplorerRouteUpdate {
  field?: string | null;
  sub?: string | null;
  tag?: string | null;
  all?: boolean;
  q?: string;
}

interface BankExplorerTabProps {
  bank: ParsedPortalBank;
  selectedFieldName: string | null;
  selectedSubFieldCode: string | null;
  selectedTag: string | null;
  viewAllInScope: boolean;
  urlQuery: string;
  onNavigateExplorer: (next: ExplorerRouteUpdate, options?: { replace?: boolean }) => void;
  onCreateTestFromSelection: (preset: ExplorerTestPreset) => void;
}

const INITIAL_BATCH_SIZE = 20;
const LOAD_MORE_STEP = 20;

export function BankExplorerTab({
  bank,
  selectedFieldName,
  selectedSubFieldCode,
  selectedTag,
  viewAllInScope,
  urlQuery,
  onNavigateExplorer,
  onCreateTestFromSelection,
}: BankExplorerTabProps) {
  const [selectedExam, setSelectedExam] = useState<string>('ALL');
  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<'ALL' | QuestionType>('ALL');
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(Boolean(urlQuery));
  const [forceExpandSolutions, setForceExpandSolutions] = useState<boolean | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH_SIZE);

  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Keep search input synced when navigating back/forward with ?q=
  useEffect(() => {
    setSearchQuery(urlQuery);
    if (urlQuery) setMobileSearchOpen(true);
  }, [urlQuery]);

  // Reset expand-all state when stepping between subpages
  useEffect(() => {
    setForceExpandSolutions(null);
  }, [selectedFieldName, selectedSubFieldCode, viewAllInScope]);

  // Focus mobile search input when expanded
  useEffect(() => {
    if (mobileSearchOpen) {
      window.setTimeout(() => mobileSearchInputRef.current?.focus(), 40);
    }
  }, [mobileSearchOpen]);

  const selectedField = useMemo(
    () => bank.fields.find((f) => f.name === selectedFieldName) || null,
    [bank.fields, selectedFieldName]
  );

  const selectedSubField = useMemo(
    () => selectedField?.subFields.find((sf) => sf.code === selectedSubFieldCode) || null,
    [selectedField, selectedSubFieldCode]
  );

  const trimmedSearch = searchQuery.trim().toLowerCase();

  // Filter Fields & Sub-Fields live when searching on Level 1 or Level 2
  const matchingFields = useMemo(() => {
    if (!trimmedSearch) return bank.fields;
    return bank.fields.filter(
      (f) =>
        f.name.toLowerCase().includes(trimmedSearch) ||
        f.code.toLowerCase().includes(trimmedSearch) ||
        f.subFields.some(
          (sf) =>
            sf.name.toLowerCase().includes(trimmedSearch) ||
            sf.code.toLowerCase().includes(trimmedSearch)
        )
    );
  }, [bank.fields, trimmedSearch]);

  const matchingSubFields = useMemo(() => {
    if (!selectedField) return [];
    if (!trimmedSearch) return selectedField.subFields;
    return selectedField.subFields.filter(
      (sf) =>
        sf.name.toLowerCase().includes(trimmedSearch) ||
        sf.code.toLowerCase().includes(trimmedSearch) ||
        sf.tags.some((t) => t.name.toLowerCase().includes(trimmedSearch))
    );
  }, [selectedField, trimmedSearch]);

  const isQuestionStreamView =
    viewAllInScope ||
    Boolean(selectedSubField) ||
    Boolean(selectedTag) ||
    trimmedSearch.length > 0 ||
    selectedExam !== 'ALL' ||
    selectedYear !== 'ALL' ||
    selectedType !== 'ALL';

  const searchMatchIds = useMemo(
    () => getMatchingQuestionIdSet(bank.searchIndex, trimmedSearch),
    [bank.searchIndex, trimmedSearch]
  );

  const scopedQuestions = useMemo(() => {
    return bank.questions.filter((q) => {
      if (selectedField && q.field !== selectedField.name) return false;
      if (selectedSubField && q.subFieldCode !== selectedSubField.code) return false;
      if (selectedTag && !q.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase())) {
        return false;
      }
      if (selectedExam !== 'ALL' && q.exam !== selectedExam) return false;
      if (selectedYear !== 'ALL' && String(q.year) !== selectedYear) return false;
      if (selectedType !== 'ALL' && q.type !== selectedType) return false;
      if (searchMatchIds && !searchMatchIds.has(q.uniqueId)) return false;
      return true;
    });
  }, [
    bank.questions,
    selectedField,
    selectedSubField,
    selectedTag,
    selectedExam,
    selectedYear,
    selectedType,
    searchMatchIds,
  ]);

  // Reset progressive batch size whenever scope or filters change
  useEffect(() => {
    setVisibleCount(INITIAL_BATCH_SIZE);
  }, [
    selectedFieldName,
    selectedSubFieldCode,
    selectedTag,
    selectedExam,
    selectedYear,
    selectedType,
    trimmedSearch,
    viewAllInScope,
  ]);

  // Auto-load next 20 questions seamlessly when user scrolls near the sentinel
  useEffect(() => {
    if (!isQuestionStreamView || visibleCount >= scopedQuestions.length) return;
    const node = loadMoreRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + LOAD_MORE_STEP, scopedQuestions.length));
        }
      },
      { rootMargin: '360px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isQuestionStreamView, visibleCount, scopedQuestions.length]);

  const visibleQuestions = useMemo(
    () => scopedQuestions.slice(0, visibleCount),
    [scopedQuestions, visibleCount]
  );

  const scopeTags = useMemo(() => {
    const map = new Map<string, number>();
    const basePool = bank.questions.filter((q) => {
      if (selectedField && q.field !== selectedField.name) return false;
      if (selectedSubField && q.subFieldCode !== selectedSubField.code) return false;
      return true;
    });
    for (const q of basePool) {
      for (const tag of q.tags) {
        map.set(tag, (map.get(tag) || 0) + 1);
      }
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [bank.questions, selectedField, selectedSubField]);

  const activeFilterCount =
    (selectedTag ? 1 : 0) +
    (selectedExam !== 'ALL' ? 1 : 0) +
    (selectedYear !== 'ALL' ? 1 : 0) +
    (selectedType !== 'ALL' ? 1 : 0);

  const handleSelectAllFields = () => {
    setSelectedExam('ALL');
    setSelectedYear('ALL');
    setSelectedType('ALL');
    setSearchQuery('');
    setMobileSearchOpen(false);
    onNavigateExplorer({});
  };

  const handleSelectField = (fieldName: string) => {
    setSearchQuery('');
    setMobileSearchOpen(false);
    onNavigateExplorer({ field: fieldName });
  };

  const handleSelectSubField = (fieldName: string, subCode: string) => {
    setSearchQuery('');
    setMobileSearchOpen(false);
    onNavigateExplorer({ field: fieldName, sub: subCode });
  };

  const handleToggleTag = (tag: string) => {
    const nextTag = selectedTag?.toLowerCase() === tag.toLowerCase() ? null : tag;
    onNavigateExplorer(
      {
        field: selectedFieldName,
        sub: selectedSubFieldCode,
        tag: nextTag,
        all: viewAllInScope,
        q: searchQuery,
      },
      { replace: true }
    );
  };

  const handleViewAll = () => {
    onNavigateExplorer({
      field: selectedFieldName,
      sub: selectedSubFieldCode,
      tag: selectedTag,
      all: true,
      q: searchQuery,
    });
  };

  const handleLaunchTopicTest = () => {
    onCreateTestFromSelection({
      fields: selectedField ? [selectedField.name] : undefined,
      subFieldCodes: selectedSubField ? [selectedSubField.code] : undefined,
      tags: selectedTag ? [selectedTag] : undefined,
      exams: selectedExam !== 'ALL' ? [selectedExam] : undefined,
      years: selectedYear !== 'ALL' ? [Number(selectedYear)] : undefined,
    });
  };

  const clearSideFilters = () => {
    setSelectedExam('ALL');
    setSelectedYear('ALL');
    setSelectedType('ALL');
    if (selectedTag) {
      onNavigateExplorer(
        {
          field: selectedFieldName,
          sub: selectedSubFieldCode,
          tag: null,
          all: viewAllInScope,
          q: searchQuery,
        },
        { replace: true }
      );
    }
  };

  const clearSearchQuery = () => {
    setSearchQuery('');
    if (urlQuery) {
      onNavigateExplorer(
        {
          field: selectedFieldName,
          sub: selectedSubFieldCode,
          tag: selectedTag,
          all: viewAllInScope,
        },
        { replace: true }
      );
    }
  };

  const searchPlaceholder = selectedSubField
    ? `Search in ${selectedSubField.name}...`
    : selectedField
    ? `Search sub-fields or questions in ${selectedField.name}...`
    : 'Search fields, sub-fields, ID, or #tag...';

  // Reusable Side Rail content (sticky on desktop, slide-over drawer on mobile)
  const sideRailContent = (
    <div className="space-y-3.5">
      {/* Compact Side Actions */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => {
            setMobileFilterOpen(false);
            handleLaunchTopicTest();
          }}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
        >
          <PlayCircle className="w-3.5 h-3.5" />
          <span>Practice This Scope</span>
        </button>

        {scopedQuestions.length > 0 && (
          <button
            type="button"
            onClick={() => setForceExpandSolutions((prev) => !(prev === true))}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-400 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
          >
            <ChevronsDownUp className="w-3.5 h-3.5" />
            <span>{forceExpandSolutions ? 'Hide All Solutions' : 'Expand All Solutions'}</span>
          </button>
        )}
      </div>

      {/* Type / Exam / Year Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Filters
          </span>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearSideFilters}
              className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-0.5">
          {(['ALL', 'MCQ', 'NAT'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedType(t)}
              className={`py-1 rounded-md text-[11px] font-semibold transition-colors ${
                selectedType === t
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {bank.stats.exams.length > 1 && (
          <select
            value={selectedExam}
            onChange={(e) => setSelectedExam(e.target.value)}
            aria-label="Filter by Exam"
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium"
          >
            <option value="ALL">All Exams</option>
            {bank.stats.exams.map((ex) => (
              <option key={ex.name} value={ex.name}>
                {ex.name} ({ex.count})
              </option>
            ))}
          </select>
        )}

        {bank.stats.years.length > 1 && (
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            aria-label="Filter by Year"
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium tabular-nums"
          >
            <option value="ALL">All Years</option>
            {bank.stats.years.map((yr) => (
              <option key={yr.year} value={String(yr.year)}>
                {yr.year} ({yr.count})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Hashtag List in Side Rail */}
      {scopeTags.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Hashtags
            </span>
            {selectedTag && (
              <button
                type="button"
                onClick={() => handleToggleTag(selectedTag)}
                className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Clear
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1 max-h-72 overflow-y-auto pr-1">
            {scopeTags.map((tag) => {
              const active = selectedTag?.toLowerCase() === tag.name.toLowerCase();
              return (
                <button
                  key={tag.name}
                  type="button"
                  onClick={() => {
                    handleToggleTag(tag.name);
                    setMobileFilterOpen(false);
                  }}
                  className={`inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors text-left ${
                    active
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                  }`}
                >
                  <Hash className="w-2.5 h-2.5 opacity-70 shrink-0" />
                  <span className="truncate max-w-[155px]">{tag.name}</span>
                  <span
                    className={`tabular-nums ${
                      active ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    ({tag.count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-3.5 sm:space-y-4">
      {/* Minimalist Toolbar: Single Clean Row on Mobile with Compressed Search Icon */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <nav
            aria-label="Question Bank hierarchy"
            className="flex items-center gap-1 text-xs sm:text-sm min-w-0 flex-1 overflow-x-auto no-scrollbar whitespace-nowrap"
          >
            <button
              type="button"
              onClick={handleSelectAllFields}
              className={`font-semibold transition-colors shrink-0 ${
                !selectedField && !viewAllInScope
                  ? 'text-slate-900 dark:text-slate-100'
                  : 'text-blue-600 dark:text-blue-400 hover:underline'
              }`}
            >
              All Fields
            </button>

            {selectedField && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  type="button"
                  onClick={() => handleSelectField(selectedField.name)}
                  className={`font-semibold transition-colors shrink-0 ${
                    !selectedSubField && !viewAllInScope
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'text-blue-600 dark:text-blue-400 hover:underline'
                  }`}
                >
                  {selectedField.name}
                </button>
              </>
            )}

            {selectedSubField && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {selectedSubField.name}
                </span>
              </>
            )}

            {isQuestionStreamView && (
              <span className="ml-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                ({scopedQuestions.length})
              </span>
            )}
          </nav>

          {/* Right Controls: Compressed Search Icon on Mobile, Inline Search Input on sm+ */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Desktop Inline Search */}
            <div className="hidden sm:block relative w-64 md:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-8 pr-7 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={clearSearchQuery}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Mobile Compressed Search Icon Toggle */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              className={`sm:hidden w-8 h-8 rounded-xl border flex items-center justify-center transition-colors shrink-0 ${
                mobileSearchOpen || searchQuery
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
              }`}
              aria-label="Search questions"
              title="Search"
            >
              <Search className="w-3.5 h-3.5" />
            </button>

            {!isQuestionStreamView ? (
              <button
                type="button"
                onClick={handleViewAll}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-400 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors shrink-0 tabular-nums"
              >
                All ({scopedQuestions.length})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className={`lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold shrink-0 transition-colors ${
                  activeFilterCount > 0
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`}
                aria-label="Open filters and tags"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Expandable Search Row */}
        {mobileSearchOpen && (
          <div className="sm:hidden relative flex items-center gap-1.5">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={mobileSearchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full pl-8 pr-8 py-2 rounded-xl border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={clearSearchQuery}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                clearSearchQuery();
                setMobileSearchOpen(false);
              }}
              className="px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Done
            </button>
          </div>
        )}
      </div>

      {/* LEVEL 1: Minimalist Active Physics Fields Grid */}
      {!selectedField && !isQuestionStreamView && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {matchingFields.map((field) => (
            <button
              key={field.name}
              type="button"
              onClick={() => handleSelectField(field.name)}
              className="group text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 p-3.5 sm:p-4 transition-all hover:shadow-md flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                    {field.name}
                  </h3>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {field.questionCount} Qs
                    </span>
                    <span>&middot;</span>
                    <span>{field.subFields.length} Sub-Fields</span>
                    <span className="hidden sm:inline">&middot;</span>
                    <span className="hidden sm:inline">
                      {field.mcqCount} MCQ / {field.natCount} NAT
                    </span>
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          ))}
        </div>
      )}

      {/* LEVEL 2: Minimalist Active Sub-Fields Grid */}
      {selectedField && !selectedSubField && !isQuestionStreamView && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
          {matchingSubFields.map((sf) => (
            <button
              key={`${sf.field}::${sf.code}::${sf.name}`}
              type="button"
              onClick={() => handleSelectSubField(selectedField.name, sf.code)}
              className="group text-left bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 p-3.5 sm:p-4 transition-all hover:shadow-md flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shrink-0">
                  <FolderOpen className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                    {sf.name}
                  </h3>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {sf.questionCount} Q{sf.questionCount === 1 ? '' : 's'}
                    </span>
                    <span>&middot;</span>
                    <span>
                      {sf.mcqCount} MCQ / {sf.natCount} NAT
                    </span>
                    <span className="hidden sm:inline">&middot;</span>
                    <span className="hidden sm:inline font-mono text-[10px]">{sf.code}</span>
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          ))}
        </div>
      )}

      {/* LEVEL 3 (Questions Stream / Search Results): Two-Column Layout with Sticky Side Rail */}
      {isQuestionStreamView && (
        <div className="flex flex-col lg:flex-row gap-4 items-start">
          {/* Primary Column: Matching Sub-Field Shortcuts + Progressively Loaded Question Cards */}
          <div className="flex-1 min-w-0 w-full space-y-3">
            {trimmedSearch && !selectedSubField && (
              (() => {
                const subHits = (
                  selectedField ? selectedField.subFields : bank.fields.flatMap((f) => f.subFields)
                )
                  .filter(
                    (sf) =>
                      sf.name.toLowerCase().includes(trimmedSearch) ||
                      sf.code.toLowerCase().includes(trimmedSearch)
                  )
                  .slice(0, 6);
                if (subHits.length === 0) return null;
                return (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold mr-1">
                      Sub-Fields:
                    </span>
                    {subHits.map((sf) => (
                      <button
                        key={`${sf.field}::${sf.code}::${sf.name}`}
                        type="button"
                        onClick={() => handleSelectSubField(sf.field, sf.code)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-semibold hover:bg-indigo-100 transition-colors"
                      >
                        <span>{sf.name}</span>
                        <span className="opacity-70 tabular-nums">({sf.questionCount})</span>
                      </button>
                    ))}
                  </div>
                );
              })()
            )}

            {selectedTag && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400">Active tag:</span>
                <button
                  type="button"
                  onClick={() => handleToggleTag(selectedTag)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-600 text-white font-semibold"
                >
                  <span>#{selectedTag}</span>
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {scopedQuestions.length > 0 ? (
              <div className="space-y-3">
                {visibleQuestions.map((q, idx) => (
                  <div key={q.uniqueId}>
                    <QuestionCard
                      question={q}
                      indexNumber={idx + 1}
                      forceExpanded={forceExpandSolutions}
                      activeTag={selectedTag}
                      onTagClick={handleToggleTag}
                    />
                  </div>
                ))}

                {/* Progressive Infinite Load Sentinel + Fallback Buttons */}
                {visibleCount < scopedQuestions.length && (
                  <div
                    ref={loadMoreRef}
                    className="py-3 flex flex-wrap items-center justify-center gap-2 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleCount((prev) =>
                          Math.min(prev + LOAD_MORE_STEP, scopedQuestions.length)
                        )
                      }
                      className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-400 font-semibold text-slate-700 dark:text-slate-200 tabular-nums transition-colors"
                    >
                      Load More ({visibleCount} / {scopedQuestions.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisibleCount(scopedQuestions.length)}
                      className="px-3 py-2 rounded-xl text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                    >
                      Show All
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  No questions match the current filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    clearSideFilters();
                    clearSearchQuery();
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>

          {/* Desktop Right Side Rail: Filters, Hashtags, Actions */}
          <aside className="hidden lg:block w-60 xl:w-64 shrink-0 sticky top-20">
            {sideRailContent}
          </aside>
        </div>
      )}

      {/* Mobile Slide-Over Filters & Hashtags Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end bg-slate-950/50 backdrop-blur-xs"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="w-80 max-w-[85vw] h-full bg-slate-50 dark:bg-slate-950 p-4 overflow-y-auto shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Filters &amp; Hashtags
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
                aria-label="Close filters"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {sideRailContent}
          </div>
        </div>
      )}
    </div>
  );
}
