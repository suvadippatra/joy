import React, { ComponentType, lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Home from '../pages/Home';
import { PageTransition } from './PageTransition';

function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  retries = 3,
  intervalMs = 600
): React.LazyExoticComponent<T> {
  return lazy(() => {
    const attempt = (remaining: number): Promise<{ default: T }> =>
      factory().catch((err) => {
        if (remaining <= 0) {
          throw err;
        }
        return new Promise<{ default: T }>((resolve) => {
          setTimeout(() => resolve(attempt(remaining - 1)), intervalMs);
        });
      });
    return attempt(retries);
  });
}

const SubjectView = lazyWithRetry(() => import('../pages/SubjectView'));
const ReportsView = lazyWithRetry(() => import('../pages/ReportsView'));
const RecentTestsView = lazyWithRetry(() => import('../pages/RecentTestsView'));
const Settings = lazyWithRetry(() => import('../pages/Settings'));
const QuestionBankPortal = lazyWithRetry(() => import('../pages/QuestionBankPortal'));
const QuestionBankPyqPage = lazyWithRetry(() => import('../pages/QuestionBankPyqPage'));
const QuestionBankCustomTestPage = lazyWithRetry(() => import('../pages/QuestionBankCustomTestPage'));
const QuestionBankHistoryPage = lazyWithRetry(() => import('../pages/QuestionBankHistoryPage'));
const QuestionBankExam = lazyWithRetry(() => import('../pages/QuestionBankExam'));
const QuestionBankAttemptView = lazyWithRetry(() => import('../pages/QuestionBankAttemptView'));
const CBTViewer = lazyWithRetry(() => import('../pages/CBTViewer'));
const CBTMaker = lazyWithRetry(() => import('../pages/CBTMaker'));
const DocStudio = lazyWithRetry(() => import('../pages/DocStudio'));
const QPMaker = lazyWithRetry(() => import('../pages/QPMaker'));
const WeatherPage = lazyWithRetry(() => import('../pages/WeatherPage'));
const PdfToolsPage = lazyWithRetry(() => import('../pages/PdfToolsPage'));
const WhiteboardPage = lazyWithRetry(() => import('../pages/WhiteboardPage'));

function RouteLoader() {
  return (
    <div className="flex-1 min-h-[60vh] flex items-center justify-center p-6">
      <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm text-xs font-bold text-slate-600 dark:text-slate-300">
        <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping" />
        <span>Loading workspace...</span>
      </div>
    </div>
  );
}

export function AnimatedRoutes() {
  const location = useLocation();

  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes location={location}>
        <Route path="/" element={<PageTransition key="home"><Home /></PageTransition>} />
        <Route path="/recent" element={<PageTransition key="recent"><RecentTestsView /></PageTransition>} />
        <Route path="/settings" element={<PageTransition key="settings"><Settings /></PageTransition>} />
        <Route path="/reports" element={<PageTransition key="reports"><ReportsView /></PageTransition>} />
        <Route path="/subject/:subject" element={<PageTransition key={location.pathname}><SubjectView /></PageTransition>} />

        {/* Question Bank Independent Pages & Hierarchical Sub-Pages */}
        <Route path="/bank/:portalId" element={<PageTransition key={location.pathname}><QuestionBankPortal /></PageTransition>} />
        <Route path="/bank/:portalId/all" element={<PageTransition key={location.pathname}><QuestionBankPortal viewAll /></PageTransition>} />
        <Route path="/bank/:portalId/pyqs" element={<PageTransition key={location.pathname}><QuestionBankPyqPage /></PageTransition>} />
        <Route path="/bank/:portalId/field/:fieldName" element={<PageTransition key={location.pathname}><QuestionBankPortal /></PageTransition>} />
        <Route path="/bank/:portalId/field/:fieldName/all" element={<PageTransition key={location.pathname}><QuestionBankPortal viewAll /></PageTransition>} />
        <Route path="/bank/:portalId/field/:fieldName/:subCode" element={<PageTransition key={location.pathname}><QuestionBankPortal /></PageTransition>} />
        <Route path="/bank/:portalId/custom-test" element={<PageTransition key={location.pathname}><QuestionBankCustomTestPage /></PageTransition>} />
        <Route path="/bank/:portalId/history" element={<PageTransition key={location.pathname}><QuestionBankHistoryPage /></PageTransition>} />
        <Route path="/bank/:portalId/exam/:sessionId" element={<QuestionBankExam />} />
        <Route path="/bank/:portalId/attempt/:attemptId" element={<PageTransition key={location.pathname}><QuestionBankAttemptView /></PageTransition>} />

        <Route path="/test/:id" element={<PageTransition key={location.pathname}><CBTViewer /></PageTransition>} />
        <Route path="/maker" element={<PageTransition key="maker"><CBTMaker /></PageTransition>} />
        <Route path="/create" element={<PageTransition key="create"><CBTMaker /></PageTransition>} />
        <Route path="/qp-maker" element={<QPMaker />} />
        <Route path="/doc-studio" element={<DocStudio />} />
        <Route path="/notebook" element={<DocStudio />} />
        <Route path="/pdf-tools" element={<PageTransition key="pdf-tools"><PdfToolsPage /></PageTransition>} />
        <Route path="/pdf-tools/:toolId" element={<PageTransition key={location.pathname}><PdfToolsPage /></PageTransition>} />
        <Route path="/whiteboard" element={<WhiteboardPage />} />
        <Route path="/drawchat" element={<WhiteboardPage />} />
        <Route path="/weather" element={<WeatherPage />} />
        <Route path="/aakash" element={<WeatherPage />} />
        <Route path="*" element={<PageTransition key="fallback"><Home /></PageTransition>} />
      </Routes>
    </Suspense>
  );
}
