import { useCallback, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { SlidersHorizontal, History, Award } from 'lucide-react';
import Header from '../components/Header';
import { useQuestionBank } from '../hooks/useQuestionBank';
import { useQuestionBankHistory } from '../hooks/useQuestionBankHistory';
import { areBundledSheetsLoaded } from '../data/questionBank/registry';
import { DuplicateIdAlert } from '../components/questionBank/DuplicateIdAlert';
import {
  BankExplorerTab,
  ExplorerRouteUpdate,
  ExplorerTestPreset,
} from '../components/questionBank/BankExplorerTab';

interface QuestionBankPortalProps {
  viewAll?: boolean;
}

export default function QuestionBankPortal({ viewAll = false }: QuestionBankPortalProps) {
  const {
    portalId = 'advanced-physics',
    fieldName: fieldParam,
    subCode: subCodeParam,
  } = useParams<{
    portalId: string;
    fieldName?: string;
    subCode?: string;
  }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const bank = useQuestionBank(portalId);
  const { attempts } = useQuestionBankHistory(portalId);

  // Redirect legacy ?tab=builder or ?tab=history deep links to the new independent routes
  useEffect(() => {
    const legacyTab = searchParams.get('tab');
    if (legacyTab === 'builder') {
      navigate(`/bank/${portalId}/custom-test`, { replace: true });
    } else if (legacyTab === 'history') {
      navigate(`/bank/${portalId}/history`, { replace: true });
    }
  }, [searchParams, navigate, portalId]);

  const selectedFieldName = fieldParam ? decodeURIComponent(fieldParam) : null;
  const selectedSubFieldCode = subCodeParam ? decodeURIComponent(subCodeParam) : null;
  const selectedTag = searchParams.get('tag') || null;
  const queryParam = searchParams.get('q') || '';
  const viewAllInScope = viewAll || searchParams.get('all') === '1';

  // Deterministic hierarchical back button (always steps cleanly to exact parent page)
  const handleHeaderBack = useCallback(() => {
    if (selectedSubFieldCode && selectedFieldName) {
      navigate(`/bank/${portalId}/field/${encodeURIComponent(selectedFieldName)}`);
      return;
    }
    if (viewAllInScope && selectedFieldName) {
      navigate(`/bank/${portalId}/field/${encodeURIComponent(selectedFieldName)}`);
      return;
    }
    if (selectedFieldName || viewAllInScope) {
      navigate(`/bank/${portalId}`);
      return;
    }
    navigate('/');
  }, [navigate, portalId, selectedFieldName, selectedSubFieldCode, viewAllInScope]);

  // Navigate using real distinct URL paths so browser/mobile swipe-back works reliably
  const handleUpdateExplorerRoute = useCallback(
    (next: ExplorerRouteUpdate, options?: { replace?: boolean }) => {
      let path = `/bank/${portalId}`;
      if (next.field && next.sub) {
        path = `/bank/${portalId}/field/${encodeURIComponent(next.field)}/${encodeURIComponent(
          next.sub
        )}`;
      } else if (next.field && next.all) {
        path = `/bank/${portalId}/field/${encodeURIComponent(next.field)}/all`;
      } else if (next.field) {
        path = `/bank/${portalId}/field/${encodeURIComponent(next.field)}`;
      } else if (next.all) {
        path = `/bank/${portalId}/all`;
      }

      const qs = new URLSearchParams();
      if (next.tag) qs.set('tag', next.tag);
      if (next.q && next.q.trim()) qs.set('q', next.q.trim());
      const queryStr = qs.toString();
      navigate(queryStr ? `${path}?${queryStr}` : path, {
        replace: Boolean(options?.replace),
      });
    },
    [navigate, portalId]
  );

  const handleCreateTestFromSelection = useCallback(
    (preset: ExplorerTestPreset) => {
      navigate(`/bank/${portalId}/custom-test`, {
        state: { preset, from: location.pathname + location.search },
      });
    },
    [navigate, portalId, location.pathname, location.search]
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

  if (!areBundledSheetsLoaded() && bank.questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Header title={bank.portal.name} showBack onBack={handleHeaderBack} />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-xs font-bold text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping" />
            <span>Loading question bank...</span>
          </div>
        </main>
      </div>
    );
  }

  const headerTitle = selectedSubFieldCode
    ? bank.portal.subFieldLabels[selectedSubFieldCode] || selectedSubFieldCode
    : selectedFieldName || bank.portal.name;

  const isPortalRoot = !selectedFieldName && !selectedSubFieldCode && !viewAllInScope;

  const subpageHeaderActions = !isPortalRoot ? (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() =>
          navigate(`/bank/${bank.portal.id}/pyqs`, {
            state: { from: location.pathname + location.search },
          })
        }
        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold transition-colors"
        title="Exam PYQs"
      >
        <Award className="w-3.5 h-3.5 shrink-0" />
        <span>PYQs</span>
      </button>
      <button
        type="button"
        onClick={() =>
          navigate(`/bank/${bank.portal.id}/custom-test`, {
            state: { from: location.pathname + location.search },
          })
        }
        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
        title="Custom Test"
      >
        <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
        <span>Custom Test</span>
      </button>
    </div>
  ) : undefined;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Header
        title={headerTitle}
        showBack
        onBack={handleHeaderBack}
        actions={subpageHeaderActions}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-3.5 sm:py-4 space-y-3.5 sm:space-y-4">
        {/* Global Stats + Action Buttons (PYQs, Custom Test, History) — Shown Only on Portal Root */}
        {isPortalRoot && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 tabular-nums">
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
              <span className="hidden sm:inline">&middot;</span>
              <span className="hidden sm:inline">
                {bank.stats.mcqCount} MCQ / {bank.stats.natCount} NAT
              </span>
            </div>

            <div className="grid grid-cols-3 sm:flex sm:items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  navigate(`/bank/${bank.portal.id}/pyqs`, {
                    state: { from: location.pathname + location.search },
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/70 dark:bg-indigo-950/40 hover:border-indigo-400 text-indigo-700 dark:text-indigo-300 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
              >
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span>PYQs</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate(`/bank/${bank.portal.id}/custom-test`, {
                    state: { from: location.pathname + location.search },
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors shadow-xs"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">Test</span>
                <span className="hidden sm:inline">Custom Test</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate(`/bank/${bank.portal.id}/history`, {
                    state: { from: location.pathname + location.search },
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-400 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
              >
                <History className="w-3.5 h-3.5 shrink-0" />
                <span>
                  History{attempts.length > 0 ? ` (${attempts.length})` : ''}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Automatic Duplicate Unique ID Alert */}
        <DuplicateIdAlert duplicates={bank.duplicates} />

        {/* Question Bank Explorer */}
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
      </main>
    </div>
  );
}
