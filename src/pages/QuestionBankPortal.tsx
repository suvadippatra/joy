import { useState, useCallback } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { BookOpen, SlidersHorizontal, History } from 'lucide-react';
import Header from '../components/Header';
import { useQuestionBank } from '../hooks/useQuestionBank';
import { useQuestionBankHistory } from '../hooks/useQuestionBankHistory';
import { DuplicateIdAlert } from '../components/questionBank/DuplicateIdAlert';
import {
  BankExplorerTab,
  ExplorerTestPreset,
} from '../components/questionBank/BankExplorerTab';
import { CustomTestBuilderTab } from '../components/questionBank/CustomTestBuilderTab';
import { BankHistoryTab } from '../components/questionBank/BankHistoryTab';

type PortalTab = 'explore' | 'builder' | 'history';

export default function QuestionBankPortal() {
  const { portalId = 'advanced-physics' } = useParams<{ portalId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const bank = useQuestionBank(portalId);
  const { attempts, deleteAttempt } = useQuestionBankHistory(portalId);

  const tabParam = searchParams.get('tab');
  const activeTab: PortalTab =
    tabParam === 'builder' || tabParam === 'history' ? tabParam : 'explore';

  const selectedFieldName = searchParams.get('field') || null;
  const selectedSubFieldCode = searchParams.get('sub') || null;
  const selectedTag = searchParams.get('tag') || null;
  const viewAllInScope = searchParams.get('all') === '1';
  const queryParam = searchParams.get('q') || '';

  const [builderPreset, setBuilderPreset] = useState<ExplorerTestPreset | null>(null);

  const isAtPortalRoot =
    activeTab === 'explore' &&
    !selectedFieldName &&
    !selectedSubFieldCode &&
    !selectedTag &&
    !viewAllInScope &&
    !queryParam;

  // Step back through browser history naturally on subpages; return Home at portal root
  const handleHeaderBack = useCallback(() => {
    if (isAtPortalRoot) {
      navigate('/');
      return;
    }
    if (window.history.length > 1) {
      navigate(-1);
    } else if (selectedSubFieldCode && selectedFieldName) {
      setSearchParams({ field: selectedFieldName }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }, [isAtPortalRoot, navigate, selectedFieldName, selectedSubFieldCode, setSearchParams]);

  // Push real history entries on tab switches so swipe/browser back returns cleanly
  const handleTabChange = useCallback(
    (nextTab: PortalTab) => {
      if (nextTab === activeTab) return;
      if (nextTab === 'explore') {
        setSearchParams({});
      } else {
        setSearchParams({ tab: nextTab });
      }
    },
    [activeTab, setSearchParams]
  );

  // Push real history entries for Field -> Sub-Field -> Tag -> View All drill-down
  const handleUpdateExplorerRoute = useCallback(
    (
      next: {
        field?: string | null;
        sub?: string | null;
        tag?: string | null;
        all?: boolean;
        q?: string;
      },
      options?: { replace?: boolean }
    ) => {
      const params: Record<string, string> = {};
      if (next.field) params.field = next.field;
      if (next.sub) params.sub = next.sub;
      if (next.tag) params.tag = next.tag;
      if (next.all) params.all = '1';
      if (next.q && next.q.trim()) params.q = next.q.trim();
      setSearchParams(params, { replace: Boolean(options?.replace) });
    },
    [setSearchParams]
  );

  const handleCreateTestFromSelection = useCallback(
    (preset: ExplorerTestPreset) => {
      setBuilderPreset(preset);
      setSearchParams({ tab: 'builder' });
    },
    [setSearchParams]
  );

  if (!bank) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Header title="Question Bank" showBack onBack={() => navigate('/')} />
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

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Header title={bank.portal.name} showBack onBack={handleHeaderBack} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 py-4 space-y-4">
        {/* Minimalist Single-Strip Bar: Tabs on Left, Compact Stats on Right */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-3 py-2">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => handleTabChange('explore')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'explore'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Explore</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('builder')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'builder'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Custom Test</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('history')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'history'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>
                History{attempts.length > 0 ? ` (${attempts.length})` : ''}
              </span>
            </button>
          </div>

          {/* Compact Unboxed Database Stats */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 px-1 tabular-nums">
            <span>
              <strong className="text-slate-900 dark:text-slate-100">
                {bank.stats.totalQuestions}
              </strong>{' '}
              Qs
            </span>
            <span>&middot;</span>
            <span>
              <strong className="text-blue-600 dark:text-blue-400">
                {bank.stats.fieldCount}
              </strong>{' '}
              Fields
            </span>
            <span>&middot;</span>
            <span>
              <strong className="text-indigo-600 dark:text-indigo-400">
                {bank.stats.subFieldCount}
              </strong>{' '}
              Sub-Fields
            </span>
            <span>&middot;</span>
            <span>
              {bank.stats.mcqCount} MCQ / {bank.stats.natCount} NAT
            </span>
          </div>
        </div>

        {/* Automatic Duplicate Unique ID Alert */}
        <DuplicateIdAlert duplicates={bank.duplicates} />

        {/* Active Tab Content */}
        {activeTab === 'explore' && (
          <BankExplorerTab
            bank={bank}
            selectedFieldName={selectedFieldName}
            selectedSubFieldCode={selectedSubFieldCode}
            selectedTag={selectedTag}
            viewAllInScope={viewAllInScope}
            urlQuery={queryParam}
            onNavigateExplorer={handleUpdateExplorerRoute}
            onCreateTestFromSelection={handleCreateTestFromSelection}
          />
        )}

        {activeTab === 'builder' && (
          <CustomTestBuilderTab bank={bank} initialPreset={builderPreset} />
        )}

        {activeTab === 'history' && (
          <BankHistoryTab
            portalId={bank.portal.id}
            attempts={attempts}
            onDeleteAttempt={deleteAttempt}
            onGoToBuilder={() => handleTabChange('builder')}
          />
        )}
      </main>
    </div>
  );
}
