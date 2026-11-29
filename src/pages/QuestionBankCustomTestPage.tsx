import { useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import { useQuestionBank } from '../hooks/useQuestionBank';
import { areBundledSheetsLoaded } from '../data/questionBank/registry';
import { CustomTestBuilderTab } from '../components/questionBank/CustomTestBuilderTab';
import { ExplorerTestPreset } from '../components/questionBank/BankExplorerTab';

interface CustomTestLocationState {
  preset?: ExplorerTestPreset;
  from?: string;
}

export default function QuestionBankCustomTestPage() {
  const { portalId = 'advanced-physics' } = useParams<{ portalId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const bank = useQuestionBank(portalId);

  const routeState = (location.state as CustomTestLocationState | null) || null;

  const handleBack = useCallback(() => {
    if (routeState?.from && routeState.from !== location.pathname) {
      navigate(routeState.from);
      return;
    }
    navigate(`/bank/${portalId}`);
  }, [navigate, portalId, routeState?.from, location.pathname]);

  if (!bank) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Header title="Custom Test" showBack onBack={() => navigate('/')} />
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
        <Header title={`${bank.portal.shortName} · Custom Test`} showBack onBack={handleBack} />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-xs font-bold text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping" />
            <span>Loading question bank...</span>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Header
        title={`${bank.portal.shortName} · Custom Test`}
        showBack
        onBack={handleBack}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 py-4">
        <CustomTestBuilderTab bank={bank} initialPreset={routeState?.preset || null} />
      </main>
    </div>
  );
}
