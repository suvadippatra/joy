import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import {
  Type,
  HardDrive,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  FolderTree,
  Plus,
  X,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Layers,
  Pencil,
  Check,
  Sliders,
  Sun,
  Moon,
  Monitor,
  Download,
  Upload,
  Archive,
  WifiOff,
  Sparkles,
  Palette,
  Database,
} from 'lucide-react';
import localforage from 'localforage';
import { useTheme, ThemeMode, AppFontMode } from '../components/ThemeProvider';
import { useSubjectCategories } from '../hooks/useSubjectCategories';
import { useButtonDisplayMode, ButtonDisplayMode } from '../hooks/useButtonDisplayMode';
import { QuestionBankManagerSection } from '../components/settings/QuestionBankManagerSection';
import { AiAndPlatformGuideSection } from '../components/settings/AiAndPlatformGuideSection';
import {
  clearAllCustomQuestionBankData,
  getQuestionBankStoreSnapshot,
  saveOfflineParsedBanksSnapshot,
  removeOfflineParsedBanksSnapshot,
  subscribeQuestionBankStore,
  OfflineDataMeta,
} from '../utils/questionBankStorage';
import {
  ensureBundledSheetsLoaded,
  getAllParsedPortalBanks,
} from '../data/questionBank/registry';
import {
  exportFullWebsiteBackup,
  importFullWebsiteBackup,
} from '../utils/siteBackupManager';
import { WM_TEMPLATE_CACHE_NAME } from '../utils/watermarkTemplateCache';

type SettingsTabId = 'appearance' | 'offline' | 'database' | 'guide';

export default function Settings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as SettingsTabId) || 'appearance';
  const [activeTab, setActiveTab] = useState<SettingsTabId>(
    ['appearance', 'offline', 'database', 'guide'].includes(initialTab)
      ? initialTab
      : 'appearance'
  );

  const { themeMode, setTheme, fontMode, setFontMode } = useTheme();
  const { mode: buttonDisplayMode, setMode: setButtonDisplayMode } = useButtonDisplayMode();

  const [settings, setSettings] = useState({
    useLatexFont: true,
  });

  // Offline Data Snapshot State
  const [offlineMeta, setOfflineMeta] = useState<OfflineDataMeta | null>(
    () => getQuestionBankStoreSnapshot().offlineMeta || null
  );
  const [isDownloadingOffline, setIsDownloadingOffline] = useState(false);
  const [offlineFeedback, setOfflineFeedback] = useState<string | null>(null);

  // Storage & Memory State
  const [memoryUsage, setMemoryUsage] = useState<string>('Calculating...');
  const [percentUsed, setPercentUsed] = useState<number>(0);
  const [cachedTestCount, setCachedTestCount] = useState<number>(0);
  const [reportCount, setReportCount] = useState<number>(0);
  const [isCleaning, setIsCleaning] = useState(false);
  const [cleanFeedback, setCleanFeedback] = useState<string | null>(null);
  const [confirmFullReset, setConfirmFullReset] = useState(false);

  // Full Website Backup & Restore State
  const [includeHtmlInBackup, setIncludeHtmlInBackup] = useState(true);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoringBackup, setIsRestoringBackup] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Subject & Category Management State
  const {
    subjects,
    subjectMap,
    addSubject,
    renameSubject,
    deleteSubject,
    addCategory,
    renameCategory,
    deleteCategory,
    resetToDefault,
  } = useSubjectCategories();

  const [newSubjectInput, setNewSubjectInput] = useState('');
  const [newCategoryInputs, setNewCategoryInputs] = useState<Record<string, string>>({});
  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({
    Botany: true,
  });
  const [subjectFeedback, setSubjectFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [editingSubject, setEditingSubject] = useState<string | null>(null);
  const [editSubjectValue, setEditSubjectValue] = useState('');
  const [confirmDeleteSubject, setConfirmDeleteSubject] = useState<string | null>(null);
  const [confirmResetSubjects, setConfirmResetSubjects] = useState(false);

  const [editingCategory, setEditingCategory] = useState<{
    subj: string;
    cat: string;
  } | null>(null);
  const [editCategoryValue, setEditCategoryValue] = useState('');

  useEffect(() => {
    return subscribeQuestionBankStore(() => {
      setOfflineMeta(getQuestionBankStoreSnapshot().offlineMeta || null);
    });
  }, []);

  const handleSelectTab = (tab: SettingsTabId) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  const refreshStorageMetrics = async () => {
    try {
      if (navigator.storage && navigator.storage.estimate) {
        const estimate = await navigator.storage.estimate();
        const quotaMb = ((estimate.quota || 0) / 1024 / 1024).toFixed(2);
        const usageMb = ((estimate.usage || 0) / 1024 / 1024).toFixed(2);
        const pct = estimate.quota
          ? Math.min(100, Math.round(((estimate.usage || 0) / estimate.quota) * 100))
          : 0;
        setMemoryUsage(`${usageMb} MB used of ${quotaMb} MB limit`);
        setPercentUsed(pct);
      } else {
        setMemoryUsage('Storage API available');
      }

      const keys = await localforage.keys();
      const testKeys = keys.filter((k) => k.endsWith('_html'));
      setCachedTestCount(testKeys.length);

      const reports: unknown[] = (await localforage.getItem('cbt_reports')) || [];
      setReportCount(reports.length);
    } catch {
      setMemoryUsage('Unable to calculate storage');
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('cbtSettings');
    if (saved) {
      setSettings(JSON.parse(saved));
    } else {
      const initial = { useLatexFont: true };
      setSettings(initial);
      localStorage.setItem('cbtSettings', JSON.stringify(initial));
    }
    void refreshStorageMetrics();
  }, []);

  const updateSetting = (key: string, value: boolean) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    localStorage.setItem('cbtSettings', JSON.stringify(updated));
    window.dispatchEvent(new Event('cbt_settings_changed'));
  };

  const handleDownloadOfflineData = async () => {
    setIsDownloadingOffline(true);
    setOfflineFeedback(null);
    try {
      await ensureBundledSheetsLoaded();
      const allBanks = getAllParsedPortalBanks();
      const snapshotMap: Record<string, (typeof allBanks)[number]> = {};
      let totalQs = 0;
      for (const b of allBanks) {
        snapshotMap[b.portal.id] = b;
        totalQs += b.questions.length;
      }
      const approxBytes = JSON.stringify(snapshotMap).length;
      const meta = await saveOfflineParsedBanksSnapshot(snapshotMap, totalQs, approxBytes);
      setOfflineMeta(meta);
      await refreshStorageMetrics();
      setOfflineFeedback(
        `Offline Data Ready! Cached ${totalQs} questions, SVG diagrams, and Base64 figures in IndexedDB.`
      );
    } catch (err) {
      console.error('Failed to build offline snapshot:', err);
      setOfflineFeedback('Failed to cache offline data. Please check browser storage.');
    } finally {
      setIsDownloadingOffline(false);
      setTimeout(() => setOfflineFeedback(null), 5000);
    }
  };

  const handleRemoveOfflineSnapshot = async () => {
    setIsDownloadingOffline(true);
    setOfflineFeedback(null);
    try {
      await removeOfflineParsedBanksSnapshot();
      setOfflineMeta(null);
      await refreshStorageMetrics();
      setOfflineFeedback('Removed pre-cached offline snapshot. Switched back to on-demand lazy loading.');
    } catch {
      setOfflineFeedback('Failed to remove offline snapshot.');
    } finally {
      setIsDownloadingOffline(false);
      setTimeout(() => setOfflineFeedback(null), 4000);
    }
  };

  const handleExportBackup = async () => {
    setIsBackingUp(true);
    setBackupFeedback(null);
    try {
      await exportFullWebsiteBackup(includeHtmlInBackup);
      setBackupFeedback({
        type: 'success',
        message: 'Backup file downloaded. Keep it safe to restore your history and tests anytime.',
      });
    } catch {
      setBackupFeedback({
        type: 'error',
        message: 'Failed to export website backup.',
      });
    } finally {
      setIsBackingUp(false);
      setTimeout(() => setBackupFeedback(null), 5000);
    }
  };

  const handleImportBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsRestoringBackup(true);
    setBackupFeedback(null);
    try {
      const summary = await importFullWebsiteBackup(file);
      await refreshStorageMetrics();
      setBackupFeedback({
        type: 'success',
        message: `Restored ${summary.historyAttemptsRestored} exam history records, ${summary.reportsRestored} reports, ${summary.importedTestsRestored} imported tests, and ${summary.customSheetsRestored} custom sheets.`,
      });
    } catch {
      setBackupFeedback({
        type: 'error',
        message: 'Failed to restore backup. Please select a valid backup (.json or .txt) file.',
      });
    } finally {
      setIsRestoringBackup(false);
      setTimeout(() => setBackupFeedback(null), 6000);
    }
  };

  const handleClearCachedTests = async () => {
    setIsCleaning(true);
    setCleanFeedback(null);
    try {
      const keys = await localforage.keys();
      const testKeys = keys.filter((k) => k.endsWith('_html'));
      for (const k of testKeys) {
        await localforage.removeItem(k);
      }
      await refreshStorageMetrics();
      setCleanFeedback(
        `Removed ${testKeys.length} cached HTML test files from local memory.`
      );
    } catch {
      setCleanFeedback('Failed to clean cached tests.');
    } finally {
      setIsCleaning(false);
      setTimeout(() => setCleanFeedback(null), 4000);
    }
  };

  const handleRefreshAppCache = async () => {
    setIsCleaning(true);
    setCleanFeedback(null);
    try {
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        for (const name of cacheNames) {
          // Preserve offline saved watermark templates across regular app cache refreshes
          if (name === WM_TEMPLATE_CACHE_NAME) continue;
          await caches.delete(name);
        }
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => undefined)));
      }
      await refreshStorageMetrics();
      setCleanFeedback('App shell cache refreshed (saved watermark template preserved).');
    } catch {
      setCleanFeedback('Failed to refresh app cache.');
    } finally {
      setIsCleaning(false);
      setTimeout(() => setCleanFeedback(null), 4000);
    }
  };

  const handleClearAllStorage = async () => {
    setConfirmFullReset(false);
    setIsCleaning(true);
    setCleanFeedback(null);
    try {
      await localforage.clear();
      await clearAllCustomQuestionBankData();
      localStorage.removeItem('recent_tests');
      localStorage.removeItem('cbtSettings');
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        for (const name of cacheNames) {
          await caches.delete(name);
        }
      }
      setOfflineMeta(null);
      await refreshStorageMetrics();
      setCleanFeedback('All local application cache and IndexedDB memory cleared.');
    } catch {
      setCleanFeedback('Failed to perform full memory wipe.');
    } finally {
      setIsCleaning(false);
      setTimeout(() => setCleanFeedback(null), 4000);
    }
  };

  const toggleExpandSubject = (subj: string) => {
    setExpandedSubjects((prev) => ({ ...prev, [subj]: !prev[subj] }));
  };

  const handleAddSubjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectInput.trim()) return;
    const success = addSubject(newSubjectInput.trim());
    if (success) {
      setSubjectFeedback({
        type: 'success',
        message: `Subject "${newSubjectInput.trim()}" added.`,
      });
      setExpandedSubjects((prev) => ({ ...prev, [newSubjectInput.trim()]: true }));
      setNewSubjectInput('');
    } else {
      setSubjectFeedback({
        type: 'error',
        message: `Subject "${newSubjectInput.trim()}" already exists.`,
      });
    }
    setTimeout(() => setSubjectFeedback(null), 3500);
  };

  const handleStartEditSubject = (subj: string) => {
    setEditingSubject(subj);
    setEditSubjectValue(subj);
    setConfirmDeleteSubject(null);
  };

  const handleSaveEditSubject = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editingSubject) return;
    const trimmed = editSubjectValue.trim();
    if (!trimmed) return;
    if (trimmed === editingSubject) {
      setEditingSubject(null);
      return;
    }
    const success = renameSubject(editingSubject, trimmed);
    if (success) {
      setSubjectFeedback({
        type: 'success',
        message: `Renamed "${editingSubject}" to "${trimmed}".`,
      });
      setExpandedSubjects((prev) => {
        const next = { ...prev };
        if (next[editingSubject]) {
          delete next[editingSubject];
          next[trimmed] = true;
        }
        return next;
      });
      setEditingSubject(null);
    } else {
      setSubjectFeedback({
        type: 'error',
        message: `Subject "${trimmed}" already exists.`,
      });
    }
    setTimeout(() => setSubjectFeedback(null), 3500);
  };

  const handleConfirmDeleteSubject = (subj: string) => {
    const success = deleteSubject(subj);
    setConfirmDeleteSubject(null);
    if (success) {
      setSubjectFeedback({ type: 'success', message: `Subject "${subj}" removed.` });
    } else {
      setSubjectFeedback({
        type: 'error',
        message: 'Cannot delete the last remaining subject.',
      });
    }
    setTimeout(() => setSubjectFeedback(null), 3500);
  };

  const handleAddCategorySubmit = (subj: string, e: React.FormEvent) => {
    e.preventDefault();
    const catInput = newCategoryInputs[subj] || '';
    if (!catInput.trim()) return;
    const success = addCategory(subj, catInput.trim());
    if (success) {
      setSubjectFeedback({
        type: 'success',
        message: `Added category "${catInput.trim()}" to ${subj}.`,
      });
      setNewCategoryInputs((prev) => ({ ...prev, [subj]: '' }));
    } else {
      setSubjectFeedback({
        type: 'error',
        message: `Category "${catInput.trim()}" already exists in ${subj}.`,
      });
    }
    setTimeout(() => setSubjectFeedback(null), 3500);
  };

  const handleStartEditCategory = (subj: string, cat: string) => {
    setEditingCategory({ subj, cat });
    setEditCategoryValue(cat);
  };

  const handleSaveEditCategory = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editingCategory) return;
    const { subj, cat } = editingCategory;
    const trimmed = editCategoryValue.trim();
    if (!trimmed) return;
    if (trimmed === cat) {
      setEditingCategory(null);
      return;
    }
    const success = renameCategory(subj, cat, trimmed);
    if (success) {
      setSubjectFeedback({
        type: 'success',
        message: `Category renamed to "${trimmed}".`,
      });
      setEditingCategory(null);
    } else {
      setSubjectFeedback({
        type: 'error',
        message: `Category "${trimmed}" already exists in ${subj}.`,
      });
    }
    setTimeout(() => setSubjectFeedback(null), 3500);
  };

  const handleDeleteCategoryClick = (subj: string, cat: string) => {
    const success = deleteCategory(subj, cat);
    if (success) {
      setSubjectFeedback({
        type: 'success',
        message: `Category "${cat}" removed from ${subj}.`,
      });
    } else {
      setSubjectFeedback({
        type: 'error',
        message: 'Each subject must keep at least 1 category.',
      });
    }
    setTimeout(() => setSubjectFeedback(null), 3500);
  };

  const handleDoResetSubjects = () => {
    resetToDefault();
    setConfirmResetSubjects(false);
    setSubjectFeedback({
      type: 'success',
      message: 'Subjects and categories restored to defaults.',
    });
    setTimeout(() => setSubjectFeedback(null), 3500);
  };

  const TABS: { id: SettingsTabId; label: string; icon: React.ReactNode }[] = [
    { id: 'appearance', label: 'Appearance & Fonts', icon: <Palette className="w-4 h-4" /> },
    { id: 'offline', label: 'Offline & Storage', icon: <WifiOff className="w-4 h-4" /> },
    { id: 'database', label: 'Subjects & Database', icon: <Database className="w-4 h-4" /> },
    { id: 'guide', label: 'AI & Button Guide', icon: <Sparkles className="w-4 h-4" /> },
  ];

  return (
    <div className="flex-1 bg-transparent transition-colors">
      <Header title="Settings" showBack />

      <main className="max-w-4xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-5">
        {/* Clean Minimalist Tab Bar */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                className={`flex-1 min-w-fit inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: APPEARANCE & FONTS */}
        {activeTab === 'appearance' && (
          <div className="space-y-4">
            {/* Theme Mode Switcher: Day / Night / Auto */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span>Theme Mode (Day / Night / Auto)</span>
                </h2>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    { id: 'light' as ThemeMode, label: 'Day (Light)', icon: <Sun className="w-4 h-4" /> },
                    { id: 'dark' as ThemeMode, label: 'Night (Dark)', icon: <Moon className="w-4 h-4" /> },
                    { id: 'system' as ThemeMode, label: 'Auto (System)', icon: <Monitor className="w-4 h-4" /> },
                  ] as const
                ).map((item) => {
                  const active = themeMode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTheme(item.id)}
                      className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        active
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 ring-1 ring-blue-600/20'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Global Typography Selector: Normal, Bold, Premium LaTeX */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Type className="w-4 h-4 text-indigo-500" />
                <span>Application Text Font</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(
                  [
                    {
                      id: 'normal' as AppFontMode,
                      label: 'Normal Text Font',
                      sample: 'Clean Sans-Serif (Default)',
                      sampleStyle: {
                        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                        fontWeight: 400,
                      } as React.CSSProperties,
                    },
                    {
                      id: 'bold' as AppFontMode,
                      label: 'Bold Text Font',
                      sample: 'High-Contrast Medium/Bold',
                      sampleStyle: {
                        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                        fontWeight: 700,
                      } as React.CSSProperties,
                    },
                    {
                      id: 'latex-premium' as AppFontMode,
                      label: 'Premium Academic Serif',
                      sample: 'KaTeX Computer Modern Serif',
                      sampleStyle: {
                        fontFamily: "'KaTeX_Main', 'DM Serif Text', 'Tiro Bangla', Georgia, serif",
                        fontWeight: 400,
                      } as React.CSSProperties,
                    },
                  ] as const
                ).map((item) => {
                  const active = fontMode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setFontMode(item.id);
                        updateSetting('useLatexFont', item.id === 'latex-premium');
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-blue-600 bg-blue-50/90 dark:bg-blue-950/50 ring-1 ring-blue-600/20'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-blue-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100">
                        <span>{item.label}</span>
                        {active && (
                          <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        )}
                      </div>
                      <div
                        data-font-sample="true"
                        style={item.sampleStyle}
                        className="text-xs text-slate-500 dark:text-slate-400 mt-1"
                      >
                        {item.sample}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Sandboxed HTML Exam LaTeX Font Bridge Toggle */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                  Inject Offline LaTeX Fonts into HTML Exam Viewers
                </span>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={settings.useLatexFont}
                    onChange={(e) => updateSetting('useLatexFont', e.target.checked)}
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
                </label>
              </div>
            </section>

            {/* Toolbar Button Display Mode */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-blue-500" />
                <span>Studio Toolbar Button Display</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(
                  [
                    {
                      id: 'smart' as ButtonDisplayMode,
                      title: 'Smart Active-Label',
                    },
                    {
                      id: 'icon-only' as ButtonDisplayMode,
                      title: 'Icons Only',
                    },
                    {
                      id: 'icon-text' as ButtonDisplayMode,
                      title: 'Icons + Text Always',
                    },
                  ] as const
                ).map((opt) => {
                  const active = buttonDisplayMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setButtonDisplayMode(opt.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-blue-50/90 dark:bg-blue-950/50 border-blue-600 text-blue-700 dark:text-blue-300'
                          : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-blue-400'
                      }`}
                    >
                      <span className="text-xs sm:text-sm font-extrabold">{opt.title}</span>
                      {active && (
                        <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: OFFLINE DATA & STORAGE */}
        {activeTab === 'offline' && (
          <div className="space-y-4">
            {/* Offline Data Mode Card */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      offlineMeta?.enabled
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                    }`}
                  >
                    <Download className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100">
                      Offline Question Bank Mode
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {offlineMeta?.enabled
                        ? `Cached ${offlineMeta.totalQuestions} questions (${(
                            offlineMeta.sizeBytesApprox / 1024
                          ).toFixed(0)} KB) on ${new Date(
                            offlineMeta.cachedAt
                          ).toLocaleDateString()}`
                        : 'By default, sheets lazy-load on demand for fast startup. Click below to cache all data for offline use.'}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold w-fit ${
                    offlineMeta?.enabled
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      offlineMeta?.enabled ? 'bg-emerald-500' : 'bg-blue-500'
                    }`}
                  />
                  {offlineMeta?.enabled ? 'Offline Ready' : 'On-Demand Lazy Mode'}
                </span>
              </div>

              {offlineFeedback && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{offlineFeedback}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={isDownloadingOffline}
                  onClick={() => void handleDownloadOfflineData()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition-colors shadow-xs cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {isDownloadingOffline
                      ? 'Caching All Sheets...'
                      : offlineMeta?.enabled
                      ? 'Refresh Offline Data Cache'
                      : 'Download All Data for Offline Use'}
                  </span>
                </button>

                {offlineMeta?.enabled && (
                  <button
                    type="button"
                    disabled={isDownloadingOffline}
                    onClick={() => void handleRemoveOfflineSnapshot()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-rose-400 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Switch to Lazy Mode</span>
                  </button>
                )}
              </div>
            </section>

            {/* Website Data Backup & Restore (Export / Import System) */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <Archive className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100">
                    Backup &amp; Restore Website Data
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Export exam history (compact text format), previous tests, reports, imported CBT files, and custom question sheets, or import a backup anytime.
                  </p>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeHtmlInBackup}
                  onChange={(e) => setIncludeHtmlInBackup(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Include imported HTML test files in backup</span>
              </label>

              {backupFeedback && (
                <div
                  className={`flex items-center gap-2 p-3 rounded-xl border text-xs sm:text-sm ${
                    backupFeedback.type === 'success'
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                      : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
                  }`}
                >
                  {backupFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{backupFeedback.message}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={isBackingUp || isRestoringBackup}
                  onClick={() => void handleExportBackup()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition-colors shadow-xs cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{isBackingUp ? 'Preparing Backup...' : 'Download Data Backup'}</span>
                </button>

                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-indigo-400 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold transition-colors cursor-pointer">
                  <Upload className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>{isRestoringBackup ? 'Restoring...' : 'Import Backup File'}</span>
                  <input
                    type="file"
                    accept=".json,.txt,application/json,text/plain"
                    onChange={(e) => void handleImportBackupFile(e)}
                    className="hidden"
                  />
                </label>
              </div>
            </section>

            {/* Local Memory & Storage Cleanup Card */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <HardDrive className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100">
                      Local Memory &amp; Storage
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {memoryUsage}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void refreshStorageMetrics()}
                  className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Recalculate Storage"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {cachedTestCount} cached HTML tests
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {reportCount} exam reports
                </span>
              </div>

              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(2, percentUsed)}%` }}
                />
              </div>

              {cleanFeedback && (
                <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs sm:text-sm text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{cleanFeedback}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleRefreshAppCache()}
                  disabled={isCleaning}
                  className="flex items-center justify-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh App Cache</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleClearCachedTests()}
                  disabled={isCleaning || cachedTestCount === 0}
                  className="flex items-center justify-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clean Cached Test Files</span>
                </button>

                {confirmFullReset ? (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800">
                    <span className="text-xs font-bold text-red-700 dark:text-red-300">
                      Wipe all local data?
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleClearAllStorage()}
                      className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
                    >
                      Yes, Wipe
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmFullReset(false)}
                      className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmFullReset(true)}
                    disabled={isCleaning}
                    className="flex items-center justify-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-red-50 dark:bg-red-950/40 hover:bg-red-100 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50 transition-colors disabled:opacity-50"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Full Memory Reset</span>
                  </button>
                )}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: SUBJECTS & DATABASE */}
        {activeTab === 'database' && (
          <div className="space-y-5">
            <QuestionBankManagerSection />

            {/* 12th Level Subjects & Categories Management Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <FolderTree className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>12th Level Subjects &amp; Categories</span>
                </h2>

                {confirmResetSubjects ? (
                  <div className="flex items-center gap-1.5 p-1 bg-red-50 dark:bg-red-950/40 rounded-lg border border-red-200 dark:border-red-800">
                    <span className="text-xs text-red-600 dark:text-red-400 font-medium px-1">
                      Reset all?
                    </span>
                    <button
                      type="button"
                      onClick={handleDoResetSubjects}
                      className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-semibold"
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetSubjects(false)}
                      className="px-2 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmResetSubjects(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-700"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Defaults</span>
                  </button>
                )}
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                {subjectFeedback && (
                  <div
                    className={`flex items-center gap-2 p-3 rounded-xl text-xs sm:text-sm ${
                      subjectFeedback.type === 'success'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                        : 'bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
                    }`}
                  >
                    {subjectFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{subjectFeedback.message}</span>
                  </div>
                )}

                <form onSubmit={handleAddSubjectSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={newSubjectInput}
                    onChange={(e) => setNewSubjectInput(e.target.value)}
                    placeholder="New subject name (e.g. Mathematics, Botany)..."
                    className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    disabled={!newSubjectInput.trim()}
                    className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Subject</span>
                  </button>
                </form>

                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  {subjects.map((subj) => {
                    const isExpanded = Boolean(expandedSubjects[subj]);
                    const cats = subjectMap[subj] || ['Kattar Tests', 'Practice Sets'];
                    const isEditingThisSubject = editingSubject === subj;
                    const isConfirmingDelete = confirmDeleteSubject === subj;

                    return (
                      <div key={subj}>
                        {isEditingThisSubject ? (
                          <div className="flex items-center justify-between p-3 bg-blue-50/50 dark:bg-blue-950/20">
                            <form
                              onSubmit={handleSaveEditSubject}
                              className="flex items-center gap-2 flex-1 min-w-0"
                            >
                              <input
                                type="text"
                                value={editSubjectValue}
                                onChange={(e) => setEditSubjectValue(e.target.value)}
                                className="flex-1 px-3 py-1.5 text-sm bg-white dark:bg-slate-900 border border-blue-400 rounded-lg focus:outline-none font-semibold text-slate-800 dark:text-slate-100"
                                autoFocus
                              />
                              <button
                                type="submit"
                                className="p-1.5 text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                              >
                                <Check size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingSubject(null)}
                                className="p-1.5 text-slate-600 dark:text-slate-300 bg-slate-200 dark:bg-slate-700 rounded-lg"
                              >
                                <X size={16} />
                              </button>
                            </form>
                          </div>
                        ) : isConfirmingDelete ? (
                          <div className="flex items-center justify-between p-3 bg-red-50/60 dark:bg-red-950/30">
                            <span className="text-xs sm:text-sm font-semibold text-red-700 dark:text-red-300 truncate">
                              Delete &ldquo;{subj}&rdquo;?
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0 ml-2">
                              <button
                                type="button"
                                onClick={() => handleConfirmDeleteSubject(subj)}
                                className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteSubject(null)}
                                className="px-2.5 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                            <button
                              type="button"
                              onClick={() => toggleExpandSubject(subj)}
                              className="flex items-center gap-2 flex-1 min-w-0 text-left"
                            >
                              {isExpanded ? (
                                <ChevronDown size={16} className="text-slate-400" />
                              ) : (
                                <ChevronRight size={16} className="text-slate-400" />
                              )}
                              <span className="font-bold text-sm text-slate-800 dark:text-slate-100 truncate">
                                {subj}
                              </span>
                              <span className="text-[11px] px-2 py-0.5 rounded-full font-medium bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 shrink-0">
                                {cats.length}
                              </span>
                            </button>

                            <div className="flex items-center gap-1 shrink-0 ml-2">
                              <button
                                type="button"
                                onClick={() => handleStartEditSubject(subj)}
                                className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg"
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteSubject(subj)}
                                disabled={subjects.length <= 1}
                                className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg disabled:opacity-30"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        )}

                        {isExpanded && (
                          <div className="px-3.5 pb-3.5 pt-2 bg-slate-50/50 dark:bg-slate-950/30 space-y-2.5 border-t border-slate-100 dark:border-slate-800">
                            <div className="flex flex-wrap gap-1.5">
                              {cats.map((cat) => {
                                const isEditingCat =
                                  editingCategory?.subj === subj && editingCategory?.cat === cat;
                                if (isEditingCat) {
                                  return (
                                    <form
                                      key={cat}
                                      onSubmit={handleSaveEditCategory}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-300 dark:border-blue-700"
                                    >
                                      <input
                                        type="text"
                                        value={editCategoryValue}
                                        onChange={(e) => setEditCategoryValue(e.target.value)}
                                        className="px-1.5 py-0.5 text-xs bg-white dark:bg-slate-900 border border-blue-400 rounded focus:outline-none text-slate-800 dark:text-slate-100 w-28"
                                        autoFocus
                                      />
                                      <button type="submit" className="text-emerald-600">
                                        <Check size={13} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingCategory(null)}
                                        className="text-slate-400"
                                      >
                                        <X size={13} />
                                      </button>
                                    </form>
                                  );
                                }

                                return (
                                  <div
                                    key={cat}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
                                  >
                                    <span>{cat}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleStartEditCategory(subj, cat)}
                                      className="text-slate-400 hover:text-blue-600"
                                    >
                                      <Pencil size={11} />
                                    </button>
                                    {cats.length > 1 && (
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteCategoryClick(subj, cat)}
                                        className="text-slate-400 hover:text-red-500"
                                      >
                                        <X size={12} />
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            <form
                              onSubmit={(e) => handleAddCategorySubmit(subj, e)}
                              className="flex gap-2"
                            >
                              <input
                                type="text"
                                value={newCategoryInputs[subj] || ''}
                                onChange={(e) =>
                                  setNewCategoryInputs((prev) => ({
                                    ...prev,
                                    [subj]: e.target.value,
                                  }))
                                }
                                placeholder={`Add category to ${subj}...`}
                                className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none text-slate-800 dark:text-slate-100"
                              />
                              <button
                                type="submit"
                                disabled={!(newCategoryInputs[subj] || '').trim()}
                                className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 disabled:opacity-40 rounded-lg text-xs font-semibold border border-blue-200 dark:border-blue-800"
                              >
                                + Add
                              </button>
                            </form>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: AI WORKFLOW & BUTTON GUIDE */}
        {activeTab === 'guide' && <AiAndPlatformGuideSection />}
      </main>
    </div>
  );
}
