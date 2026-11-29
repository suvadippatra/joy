import { useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import { useQuestionBank } from '../hooks/useQuestionBank';
import { useQuestionBankHistory } from '../hooks/useQuestionBankHistory';
import { BankHistoryTab } from '../components/questionBank/BankHistoryTab';

interface HistoryLocationState {
  from?: string;
}

export default function QuestionBankHistoryPage() {
  const { portalId = 'advanced-physics' } = useParams<{ portalId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const bank = useQuestionBank(portalId);
  const { attempts, deleteAttempt } = useQuestionBankHistory(portalId);

  const routeState = (location.state as HistoryLocationState | null) || null;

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
        <Header title="Exam History" showBack onBack={() => navigate('/')} />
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
      <Header
        title={`${bank.portal.shortName} · History`}
        showBack
        onBack={handleBack}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 py-4">
        <BankHistoryTab
          portalId={bank.portal.id}
          bank={bank}
          attempts={attempts}
          onDeleteAttempt={deleteAttempt}
          onGoToBuilder={() =>
            navigate(`/bank/${bank.portal.id}/custom-test`, {
              state: { from: location.pathname },
            })
          }
        />
      </main>
    </div>
  );
}
