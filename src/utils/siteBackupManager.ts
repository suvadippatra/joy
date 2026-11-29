import localforage from 'localforage';
import {
  getRawHistoryCompactTxt,
  importRawHistoryCompactTxt,
} from '../hooks/useQuestionBankHistory';
import { hydrateQuestionBankStore } from './questionBankStorage';

export interface WebsiteBackupPayload {
  version: 'cbthub-backup-v1';
  exportedAt: string;
  historyCompactTxt: string;
  indexedDb: {
    cbt_reports: unknown[];
    local_cbts: unknown[];
    local_cbt_html_files: Record<string, string>;
    qb_custom_txt_sheets_v1: unknown[];
    qb_custom_media_v1: Record<string, unknown>;
  };
  localStorageData: Record<string, string>;
}

const LOCAL_STORAGE_BACKUP_KEYS = [
  'cbt_subject_categories',
  'qb_physics_constants_v1',
  'cbt_qp_recycle_bin_v1',
  'recent_tests',
  'cbtSettings',
  'cbt-theme',
  'vite-ui-font-mode',
  'cbt_button_display_mode',
];

export async function buildFullWebsiteBackup(
  includeHtmlPayloads = true
): Promise<WebsiteBackupPayload> {
  const historyCompactTxt = await getRawHistoryCompactTxt();

  const cbt_reports = (await localforage.getItem<unknown[]>('cbt_reports')) || [];
  const local_cbts = (await localforage.getItem<unknown[]>('local_cbts')) || [];
  const qb_custom_txt_sheets_v1 =
    (await localforage.getItem<unknown[]>('qb_custom_txt_sheets_v1')) || [];
  const qb_custom_media_v1 =
    (await localforage.getItem<Record<string, unknown>>('qb_custom_media_v1')) || {};

  const local_cbt_html_files: Record<string, string> = {};
  if (includeHtmlPayloads) {
    const allKeys = await localforage.keys();
    const htmlKeys = allKeys.filter((k) => k.endsWith('_html'));
    for (const key of htmlKeys) {
      const val = await localforage.getItem<string>(key);
      if (typeof val === 'string') {
        local_cbt_html_files[key] = val;
      }
    }
  }

  const localStorageData: Record<string, string> = {};
  for (const key of LOCAL_STORAGE_BACKUP_KEYS) {
    const raw = localStorage.getItem(key);
    if (raw !== null) {
      localStorageData[key] = raw;
    }
  }

  return {
    version: 'cbthub-backup-v1',
    exportedAt: new Date().toISOString(),
    historyCompactTxt,
    indexedDb: {
      cbt_reports,
      local_cbts,
      local_cbt_html_files,
      qb_custom_txt_sheets_v1,
      qb_custom_media_v1,
    },
    localStorageData,
  };
}

export async function exportFullWebsiteBackup(includeHtmlPayloads = true): Promise<void> {
  const payload = await buildFullWebsiteBackup(includeHtmlPayloads);
  const json = JSON.stringify(payload);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cbthub_full_backup_${dateStamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export interface RestoreSummary {
  historyAttemptsRestored: number;
  reportsRestored: number;
  importedTestsRestored: number;
  customSheetsRestored: number;
}

export async function importFullWebsiteBackup(file: File): Promise<RestoreSummary> {
  const rawText = await file.text();

  // Also support importing a raw compact history .txt file directly
  if (rawText.trim().startsWith('# CBTHUB_HISTORY_COMPACT_TXT_V2')) {
    const count = await importRawHistoryCompactTxt(rawText, true);
    return {
      historyAttemptsRestored: count,
      reportsRestored: 0,
      importedTestsRestored: 0,
      customSheetsRestored: 0,
    };
  }

  const parsed = JSON.parse(rawText) as Partial<WebsiteBackupPayload>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid backup file format.');
  }

  let historyAttemptsRestored = 0;
  if (typeof parsed.historyCompactTxt === 'string' && parsed.historyCompactTxt.trim()) {
    historyAttemptsRestored = await importRawHistoryCompactTxt(parsed.historyCompactTxt, true);
  }

  let reportsRestored = 0;
  let importedTestsRestored = 0;
  let customSheetsRestored = 0;

  if (parsed.indexedDb) {
    if (Array.isArray(parsed.indexedDb.cbt_reports) && parsed.indexedDb.cbt_reports.length > 0) {
      const existingReports =
        (await localforage.getItem<Array<{ id?: string; date?: string }>>('cbt_reports')) || [];
      const byId = new Map<string, unknown>();
      for (const r of existingReports) {
        const key = r?.id || JSON.stringify(r);
        byId.set(key, r);
      }
      for (const r of parsed.indexedDb.cbt_reports as Array<{ id?: string }>) {
        const key = r?.id || JSON.stringify(r);
        byId.set(key, r);
      }
      await localforage.setItem('cbt_reports', Array.from(byId.values()));
      reportsRestored = parsed.indexedDb.cbt_reports.length;
    }

    if (Array.isArray(parsed.indexedDb.local_cbts) && parsed.indexedDb.local_cbts.length > 0) {
      const existingCbts =
        (await localforage.getItem<Array<{ id?: string }>>('local_cbts')) || [];
      const byId = new Map<string, unknown>();
      for (const t of existingCbts) {
        const key = t?.id || JSON.stringify(t);
        byId.set(key, t);
      }
      for (const t of parsed.indexedDb.local_cbts as Array<{ id?: string }>) {
        const key = t?.id || JSON.stringify(t);
        byId.set(key, t);
      }
      await localforage.setItem('local_cbts', Array.from(byId.values()));
      importedTestsRestored = parsed.indexedDb.local_cbts.length;
    }

    if (
      parsed.indexedDb.local_cbt_html_files &&
      typeof parsed.indexedDb.local_cbt_html_files === 'object'
    ) {
      for (const [htmlKey, htmlContent] of Object.entries(parsed.indexedDb.local_cbt_html_files)) {
        if (typeof htmlContent === 'string') {
          await localforage.setItem(htmlKey, htmlContent);
        }
      }
    }

    if (
      Array.isArray(parsed.indexedDb.qb_custom_txt_sheets_v1) &&
      parsed.indexedDb.qb_custom_txt_sheets_v1.length > 0
    ) {
      const existingSheets =
        (await localforage.getItem<Array<{ id?: string }>>('qb_custom_txt_sheets_v1')) || [];
      const byId = new Map<string, unknown>();
      for (const s of existingSheets) {
        const key = s?.id || JSON.stringify(s);
        byId.set(key, s);
      }
      for (const s of parsed.indexedDb.qb_custom_txt_sheets_v1 as Array<{ id?: string }>) {
        const key = s?.id || JSON.stringify(s);
        byId.set(key, s);
      }
      await localforage.setItem('qb_custom_txt_sheets_v1', Array.from(byId.values()));
      customSheetsRestored = parsed.indexedDb.qb_custom_txt_sheets_v1.length;
    }

    if (
      parsed.indexedDb.qb_custom_media_v1 &&
      typeof parsed.indexedDb.qb_custom_media_v1 === 'object'
    ) {
      const existingMedia =
        (await localforage.getItem<Record<string, unknown>>('qb_custom_media_v1')) || {};
      await localforage.setItem('qb_custom_media_v1', {
        ...existingMedia,
        ...parsed.indexedDb.qb_custom_media_v1,
      });
    }
  }

  if (parsed.localStorageData && typeof parsed.localStorageData === 'object') {
    for (const [k, v] of Object.entries(parsed.localStorageData)) {
      if (LOCAL_STORAGE_BACKUP_KEYS.includes(k) && typeof v === 'string') {
        localStorage.setItem(k, v);
      }
    }
  }

  await hydrateQuestionBankStore(true);
  window.dispatchEvent(new Event('cbt_settings_changed'));

  return {
    historyAttemptsRestored,
    reportsRestored,
    importedTestsRestored,
    customSheetsRestored,
  };
}
