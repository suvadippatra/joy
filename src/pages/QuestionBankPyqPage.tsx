import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Calendar,
  BookOpen,
  Search,
  X,
  PlayCircle,
  ArrowUpDown,
  ChevronsDownUp,
  Award,
} from 'lucide-react';
import Header from '../components/Header';
import { useQuestionBank } from '../hooks/useQuestionBank';
import { areBundledSheetsLoaded } from '../data/questionBank/registry';
import { QuestionRecord, QuestionType } from '../types/questionBank';
import { getMatchingQuestionIdSet } from '../utils/questionBankSearch';
import { QuestionCard } from '../components/questionBank/QuestionCard';
import { ExplorerTestPreset } from '../components/questionBank/BankExplorerTab';

type GroupMode = 'year' | 'topic';
type YearSortOrder = 'desc' | 'asc';

const CORE_PYQ_EXAMS = ['CSIR NET', 'TIFR', 'GATE'] as const;
const INITIAL_BATCH_SIZE = 20;
const LOAD_MORE_STEP = 20;

interface GroupedSection {
  key: string;
  title: string;
  subtitle?: string;
  questions: QuestionRecord[];
  preset: ExplorerTestPreset;
}

export default function QuestionBankPyqPage() {
  const { portalId = 'advanced-physics' } = useParams<{ portalId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const bank = useQuestionBank(portalId);

  const navState = (location.state as { from?: string } | null) || null;

  const [selectedExam, setSelectedExam] = useState<string>('ALL');
  const [groupMode, setGroupMode] = useState<GroupMode>('year');
  const [yearOrder, setYearOrder] = useState<YearSortOrder>('desc');
  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [selectedField, setSelectedField] = useState<string>('ALL');
  const [selectedSubCode, setSelectedSubCode] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<'ALL' | QuestionType>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [forceExpandSolutions, setForceExpandSolutions] = useState<boolean | null>(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH_SIZE);

  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const handleBack = useCallback(() => {
    if (navState?.from && navState.from !== location.pathname) {
      navigate(navState.from);
      return;
    }
    navigate(`/bank/${portalId}`);
  }, [navigate, navState?.from, location.pathname, portalId]);

  useEffect(() => {
    if (mobileSearchOpen) {
      window.setTimeout(() => mobileSearchInputRef.current?.focus(), 40);
    }
  }, [mobileSearchOpen]);

  // All real exam PYQ questions (excludes Demo question)
  const pyqQuestions = useMemo(() => {
    if (!bank) return [];
    return bank.questions.filter((q) => q.exam.toLowerCase() !== 'demo question');
  }, [bank]);

  // Exam pills: All PYQs + CSIR NET, TIFR, GATE + any future exam codes present in data
  const examOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const core of CORE_PYQ_EXAMS) {
      counts.set(core, 0);
    }
    for (const q of pyqQuestions) {
      counts.set(q.exam, (counts.get(q.exam) || 0) + 1);
    }
    const ordered: Array<{ name: string; count: number }> = [
      { name: 'ALL', count: pyqQuestions.length },
    ];
    for (const core of CORE_PYQ_EXAMS) {
      ordered.push({ name: core, count: counts.get(core) || 0 });
      counts.delete(core);
    }
    for (const [name, count] of counts.entries()) {
      ordered.push({ name, count });
    }
    return ordered;
  }, [pyqQuestions]);

  // Pool filtered by selected exam only (for dynamic Year & Topic pill counts)
  const examScopedPool = useMemo(() => {
    if (selectedExam === 'ALL') return pyqQuestions;
    return pyqQuestions.filter((q) => q.exam === selectedExam);
  }, [pyqQuestions, selectedExam]);

  const availableYears = useMemo(() => {
    const map = new Map<number, number>();
    for (const q of examScopedPool) {
      if (q.year > 0) {
        map.set(q.year, (map.get(q.year) || 0) + 1);
      }
    }
    return Array.from(map.entries())
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => (yearOrder === 'desc' ? b.year - a.year : a.year - b.year));
  }, [examScopedPool, yearOrder]);

  const availableFields = useMemo(() => {
    const map = new Map<string, number>();
    for (const q of examScopedPool) {
      map.set(q.field, (map.get(q.field) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [examScopedPool]);

  const availableSubFields = useMemo(() => {
    const map = new Map<string, { code: string; name: string; field: string; count: number }>();
    for (const q of examScopedPool) {
      if (selectedField !== 'ALL' && q.field !== selectedField) continue;
      const existing = map.get(q.subFieldCode);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(q.subFieldCode, {
          code: q.subFieldCode,
          name: q.subField,
          field: q.field,
          count: 1,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [examScopedPool, selectedField]);

  // Reset sub-filters if switching exam invalidates them
  useEffect(() => {
    setSelectedYear('ALL');
    setSelectedField('ALL');
    setSelectedSubCode('ALL');
  }, [selectedExam]);

  useEffect(() => {
    setSelectedSubCode('ALL');
  }, [selectedField]);

  const trimmedSearch = searchQuery.trim().toLowerCase();

  const searchMatchIds = useMemo(
    () => getMatchingQuestionIdSet(bank?.searchIndex, trimmedSearch),
    [bank?.searchIndex, trimmedSearch]
  );

  // Final filtered & sorted question stream
  const filteredQuestions = useMemo(() => {
    const list = examScopedPool.filter((q) => {
      if (groupMode === 'year' && selectedYear !== 'ALL' && String(q.year) !== selectedYear) {
        return false;
      }
      if (groupMode === 'topic') {
        if (selectedField !== 'ALL' && q.field !== selectedField) return false;
        if (selectedSubCode !== 'ALL' && q.subFieldCode !== selectedSubCode) return false;
      }
      if (selectedType !== 'ALL' && q.type !== selectedType) return false;
      if (searchMatchIds && !searchMatchIds.has(q.uniqueId)) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (groupMode === 'year') {
        const yrDiff = yearOrder === 'desc' ? b.year - a.year : a.year - b.year;
        if (yrDiff !== 0) return yrDiff;
        const exDiff = a.exam.localeCompare(b.exam);
        if (exDiff !== 0) return exDiff;
        return a.uniqueId.localeCompare(b.uniqueId);
      }
      const fieldDiff = a.field.localeCompare(b.field);
      if (fieldDiff !== 0) return fieldDiff;
      const subDiff = a.subField.localeCompare(b.subField);
      if (subDiff !== 0) return subDiff;
      return b.year - a.year;
    });
  }, [
    examScopedPool,
    groupMode,
    selectedYear,
    selectedField,
    selectedSubCode,
    selectedType,
    searchMatchIds,
    yearOrder,
  ]);

  // Reset progressive chunk size on filter change
  useEffect(() => {
    setVisibleCount(INITIAL_BATCH_SIZE);
  }, [
    selectedExam,
    groupMode,
    yearOrder,
    selectedYear,
    selectedField,
    selectedSubCode,
    selectedType,
    trimmedSearch,
  ]);

  // Auto-load more questions smoothly on scroll
  useEffect(() => {
    if (visibleCount >= filteredQuestions.length) return;
    const node = loadMoreRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + LOAD_MORE_STEP, filteredQuestions.length));
        }
      },
      { rootMargin: '360px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visibleCount, filteredQuestions.length]);

  const visibleSlice = useMemo(
    () => filteredQuestions.slice(0, visibleCount),
    [filteredQuestions, visibleCount]
  );

  // Build grouped sections from the visible slice for crisp Year or Topic headers
  const groupedSections = useMemo<GroupedSection[]>(() => {
    const sections: GroupedSection[] = [];
    const byKey = new Map<string, GroupedSection>();

    // Precompute full group totals so headers show true total count in group
    const fullTotals = new Map<string, number>();
    for (const q of filteredQuestions) {
      const k = groupMode === 'year' ? String(q.year || 'Unknown') : `${q.field}::${q.subFieldCode}`;
      fullTotals.set(k, (fullTotals.get(k) || 0) + 1);
    }

    for (const q of visibleSlice) {
      const key =
        groupMode === 'year' ? String(q.year || 'Unknown') : `${q.field}::${q.subFieldCode}`;
      let sec = byKey.get(key);
      if (!sec) {
        const totalInGroup = fullTotals.get(key) || 1;
        if (groupMode === 'year') {
          sec = {
            key,
            title: q.year ? `${q.year}` : 'Undated',
            subtitle: `${totalInGroup} Q${totalInGroup === 1 ? '' : 's'}`,
            questions: [],
            preset: {
              exams: selectedExam !== 'ALL' ? [selectedExam] : undefined,
              years: q.year ? [q.year] : undefined,
            },
          };
        } else {
          sec = {
            key,
            title: q.subField,
            subtitle: `${q.field} · ${totalInGroup} Q${totalInGroup === 1 ? '' : 's'}`,
            questions: [],
            preset: {
              exams: selectedExam !== 'ALL' ? [selectedExam] : undefined,
              fields: [q.field],
              subFieldCodes: [q.subFieldCode],
            },
          };
        }
        byKey.set(key, sec);
        sections.push(sec);
      }
      sec.questions.push(q);
    }

    return sections;
  }, [visibleSlice, filteredQuestions, groupMode, selectedExam]);

  const launchPracticeTest = (preset: ExplorerTestPreset) => {
    navigate(`/bank/${portalId}/custom-test`, {
      state: { preset, from: location.pathname + location.search },
    });
  };

  const handlePracticeCurrentFilter = () => {
    const exams =
      selectedExam !== 'ALL'
        ? [selectedExam]
        : Array.from(new Set(filteredQuestions.map((q) => q.exam)));
    launchPracticeTest({
      exams: exams.length > 0 ? exams : undefined,
      years: groupMode === 'year' && selectedYear !== 'ALL' ? [Number(selectedYear)] : undefined,
      fields: groupMode === 'topic' && selectedField !== 'ALL' ? [selectedField] : undefined,
      subFieldCodes:
        groupMode === 'topic' && selectedSubCode !== 'ALL' ? [selectedSubCode] : undefined,
    });
  };

  if (!bank) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Header title="Exam PYQs" showBack onBack={() => navigate('/')} />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center max-w-md space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Portal Not Found
            </h2>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
            >
              Back to Home
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (!areBundledSheetsLoaded() && bank.questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Header title={`${bank.portal.shortName} · PYQs`} showBack onBack={handleBack} />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-xs font-bold text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping" />
            <span>Loading PYQ archive...</span>
          </div>
        </main>
      </div>
    );
  }

  let runningIndex = 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Header title={`${bank.portal.shortName} · PYQs`} showBack onBack={handleBack} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 space-y-3.5 sm:space-y-4">
        {/* Exam Selector Strip: All PYQs / CSIR NET / TIFR / GATE */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {examOptions.map((ex) => {
            const active = selectedExam === ex.name;
            return (
              <button
                key={ex.name}
                type="button"
                onClick={() => setSelectedExam(ex.name)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                  active
                    ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-400'
                }`}
              >
                <span>{ex.name === 'ALL' ? 'All PYQs' : ex.name}</span>
                <span
                  className={`text-[11px] ${
                    active ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  ({ex.count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Controls Bar: By Year / By Topic + Type + Compact Search + Practice */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
            {/* Left: Group Mode Switch + Year Sort */}
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setGroupMode('year')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold transition-colors ${
                    groupMode === 'year'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>By Year</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGroupMode('topic')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold transition-colors ${
                    groupMode === 'topic'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>By Topic</span>
                </button>
              </div>

              {groupMode === 'year' && (
                <button
                  type="button"
                  onClick={() => setYearOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-400 transition-colors"
                  title="Toggle Year Sort Order"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline sm:inline">
                    {yearOrder === 'desc' ? 'Newest' : 'Oldest'}
                  </span>
                </button>
              )}
            </div>

            {/* Right: Search Icon (mobile) / Input (sm+) + Type + Practice */}
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="hidden md:block relative w-56 lg:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search PYQs, year, #tag..."
                  className="w-full pl-8 pr-7 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Mobile / Tablet Search Icon Toggle */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen((v) => !v)}
                className={`md:hidden w-8 h-8 rounded-xl border flex items-center justify-center transition-colors shrink-0 ${
                  mobileSearchOpen || searchQuery
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                }`}
                aria-label="Search PYQs"
              >
                <Search className="w-3.5 h-3.5" />
              </button>

              {/* MCQ / NAT Quick Filter */}
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as 'ALL' | QuestionType)}
                aria-label="Question Type"
                className="h-8 px-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <option value="ALL">All</option>
                <option value="MCQ">MCQ</option>
                <option value="NAT">NAT</option>
              </select>

              {filteredQuestions.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => setForceExpandSolutions((prev) => !(prev === true))}
                    className="w-8 h-8 sm:w-auto sm:px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-400 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1 transition-colors"
                    title={forceExpandSolutions ? 'Hide Solutions' : 'Expand Solutions'}
                  >
                    <ChevronsDownUp className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden lg:inline">
                      {forceExpandSolutions ? 'Hide Keys' : 'Show Keys'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePracticeCurrentFilter}
                    className="h-8 px-2.5 sm:px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors shrink-0"
                  >
                    <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Practice</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Mobile Expandable Search Input */}
          {mobileSearchOpen && (
            <div className="md:hidden flex items-center gap-1.5">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={mobileSearchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search PYQs, year, topic, #tag..."
                  className="w-full pl-8 pr-8 py-2 rounded-xl border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setMobileSearchOpen(false);
                }}
                className="px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400"
              >
                Done
              </button>
            </div>
          )}
        </div>

        {/* Sub-Filter Strip: Year Pills OR Topic (Field + Sub-Field) Pills */}
        {groupMode === 'year' && availableYears.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedYear('ALL')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                selectedYear === 'ALL'
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
              }`}
            >
              All Years ({examScopedPool.length})
            </button>
            {availableYears.map((yr) => (
              <button
                key={yr.year}
                type="button"
                onClick={() => setSelectedYear(String(yr.year))}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                  selectedYear === String(yr.year)
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                }`}
              >
                {yr.year} ({yr.count})
              </button>
            ))}
          </div>
        )}

        {groupMode === 'topic' && availableFields.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => setSelectedField('ALL')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                  selectedField === 'ALL'
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                }`}
              >
                All Fields ({examScopedPool.length})
              </button>
              {availableFields.map((f) => (
                <button
                  key={f.name}
                  type="button"
                  onClick={() => setSelectedField(f.name)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                    selectedField === f.name
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                  }`}
                >
                  {f.name} ({f.count})
                </button>
              ))}
            </div>

            {availableSubFields.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedSubCode('ALL')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border whitespace-nowrap shrink-0 transition-colors ${
                    selectedSubCode === 'ALL'
                      ? 'bg-slate-800 dark:bg-slate-200 border-slate-800 dark:border-slate-200 text-white dark:text-slate-900'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                  }`}
                >
                  All Sub-Fields
                </button>
                {availableSubFields.map((sf) => (
                  <button
                    key={`${sf.field}::${sf.code}::${sf.name}`}
                    type="button"
                    onClick={() => setSelectedSubCode(sf.code)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                      selectedSubCode === sf.code
                        ? 'bg-slate-800 dark:bg-slate-200 border-slate-800 dark:border-slate-200 text-white dark:text-slate-900'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                    }`}
                  >
                    {sf.name} ({sf.count})
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Grouped PYQ Stream */}
        {filteredQuestions.length > 0 ? (
          <div className="space-y-5">
            {groupedSections.map((section) => (
              <section key={section.key} className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                      {section.title}
                    </h2>
                    {section.subtitle && (
                      <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                        {section.subtitle}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => launchPracticeTest(section.preset)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 shrink-0 transition-colors"
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span>Practice</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {section.questions.map((q) => {
                    runningIndex += 1;
                    const idxNum = runningIndex;
                    return (
                      <div key={q.uniqueId}>
                        <QuestionCard
                          question={q}
                          indexNumber={idxNum}
                          forceExpanded={forceExpandSolutions}
                        />
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}

            {visibleCount < filteredQuestions.length && (
              <div
                ref={loadMoreRef}
                className="py-3 flex flex-wrap items-center justify-center gap-2 text-xs"
              >
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((prev) =>
                      Math.min(prev + LOAD_MORE_STEP, filteredQuestions.length)
                    )
                  }
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-400 font-semibold text-slate-700 dark:text-slate-200 tabular-nums transition-colors"
                >
                  Load More ({visibleCount} / {filteredQuestions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredQuestions.length)}
                  className="px-3 py-2 rounded-xl text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                >
                  Show All
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
            <Award className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {selectedExam === 'GATE' && examScopedPool.length === 0
                ? 'No GATE PYQs imported yet.'
                : 'No PYQs match the selected filters.'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {selectedExam === 'GATE' && examScopedPool.length === 0
                ? 'GATE questions will appear here automatically as soon as GATE sheets are bundled into the database.'
                : 'Try switching exams, clearing your search, or resetting the year/topic filter.'}
            </p>
            {(selectedExam !== 'ALL' ||
              selectedYear !== 'ALL' ||
              selectedField !== 'ALL' ||
              searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedExam('ALL');
                  setSelectedYear('ALL');
                  setSelectedField('ALL');
                  setSelectedSubCode('ALL');
                  setSelectedType('ALL');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
              >
                Show All PYQs
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
