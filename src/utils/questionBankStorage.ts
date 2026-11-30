import localforage from 'localforage';
import { ParsedPortalBank } from '../types/questionBank';

export const CUSTOM_TXT_SHEETS_KEY = 'qb_custom_txt_sheets_v1';
export const CUSTOM_QUESTION_MEDIA_KEY = 'qb_custom_media_v1';
export const OFFLINE_PARSED_BANKS_KEY = 'qb_offline_parsed_banks_v3';
export const OFFLINE_DATA_META_KEY = 'qb_offline_data_meta_v3';

export interface OfflineDataMeta {
  enabled: boolean;
  cachedAt: string;
  totalQuestions: number;
  sizeBytesApprox: number;
}

export interface CustomTxtSheetRecord {
  id: string;
  portalId: string;
  fileName: string;
  label: string;
  rawText: string;
  uploadedAt: string;
  questionCount: number;
  detectedExams: string[];
  detectedFields: string[];
  detectedSubFields: string[];
  duplicateCount: number;
}

export interface CustomQuestionMediaEntry {
  portalId: string;
  diagramImageUrl?: string;
  diagramFileName?: string;
  optionImages?: Record<string, string>;
  updatedAt: string;
}

export type CustomQuestionMediaMap = Record<string, CustomQuestionMediaEntry>;

interface StoreSnapshot {
  version: number;
  hydrated: boolean;
  sheets: CustomTxtSheetRecord[];
  mediaMap: CustomQuestionMediaMap;
  offlineBanks?: Record<string, ParsedPortalBank>;
  offlineMeta?: OfflineDataMeta | null;
}

let snapshot: StoreSnapshot = {
  version: 0,
  hydrated: false,
  sheets: [],
  mediaMap: {},
  offlineBanks: undefined,
  offlineMeta: null,
};

let hydrationPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emitChange() {
  snapshot = {
    ...snapshot,
    version: snapshot.version + 1,
  };
  listeners.forEach((fn) => fn());
}

export function notifyQuestionBankListeners(): void {
  emitChange();
}

export function getQuestionBankStoreSnapshot(): StoreSnapshot {
  return snapshot;
}

export function subscribeQuestionBankStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Hydrates user-uploaded `.txt` sheets, secure image/GIF overrides, and optional offline pre-cached bank from IndexedDB.
 * Safe to call repeatedly — deduplicates concurrent hydration calls.
 */
export async function hydrateQuestionBankStore(force = false): Promise<void> {
  if (snapshot.hydrated && !force) return;
  if (hydrationPromise && !force) return hydrationPromise;

  hydrationPromise = (async () => {
    try {
      const [storedSheets, storedMedia, storedOfflineMeta, storedOfflineBanks] = await Promise.all([
        localforage.getItem<CustomTxtSheetRecord[]>(CUSTOM_TXT_SHEETS_KEY),
        localforage.getItem<CustomQuestionMediaMap>(CUSTOM_QUESTION_MEDIA_KEY),
        localforage.getItem<OfflineDataMeta>(OFFLINE_DATA_META_KEY),
        localforage.getItem<Record<string, ParsedPortalBank>>(OFFLINE_PARSED_BANKS_KEY),
      ]);

      const nextSheets = Array.isArray(storedSheets) ? storedSheets : [];
      const nextMedia =
        storedMedia && typeof storedMedia === 'object' ? storedMedia : {};

      snapshot = {
        version: snapshot.version + 1,
        hydrated: true,
        sheets: nextSheets,
        mediaMap: nextMedia,
        offlineMeta: storedOfflineMeta || null,
        offlineBanks:
          storedOfflineBanks && typeof storedOfflineBanks === 'object'
            ? storedOfflineBanks
            : undefined,
      };
      listeners.forEach((fn) => fn());
    } catch {
      snapshot = {
        ...snapshot,
        hydrated: true,
      };
    } finally {
      hydrationPromise = null;
    }
  })();

  return hydrationPromise;
}

export async function saveOfflineParsedBanksSnapshot(
  banksMap: Record<string, ParsedPortalBank>,
  totalQuestions: number,
  sizeBytesApprox: number
): Promise<OfflineDataMeta> {
  const meta: OfflineDataMeta = {
    enabled: true,
    cachedAt: new Date().toISOString(),
    totalQuestions,
    sizeBytesApprox,
  };
  await Promise.all([
    localforage.setItem(OFFLINE_PARSED_BANKS_KEY, banksMap),
    localforage.setItem(OFFLINE_DATA_META_KEY, meta),
  ]);
  snapshot = {
    ...snapshot,
    offlineBanks: banksMap,
    offlineMeta: meta,
  };
  emitChange();
  return meta;
}

export async function removeOfflineParsedBanksSnapshot(): Promise<void> {
  await Promise.all([
    localforage.removeItem(OFFLINE_PARSED_BANKS_KEY),
    localforage.removeItem(OFFLINE_DATA_META_KEY),
  ]);
  snapshot = {
    ...snapshot,
    offlineBanks: undefined,
    offlineMeta: null,
  };
  emitChange();
}

export async function saveCustomTxtSheet(record: CustomTxtSheetRecord): Promise<void> {
  await hydrateQuestionBankStore();
  const nextSheets = [
    record,
    ...snapshot.sheets.filter((s) => s.id !== record.id),
  ];
  await localforage.setItem(CUSTOM_TXT_SHEETS_KEY, nextSheets);
  snapshot = {
    ...snapshot,
    sheets: nextSheets,
  };
  emitChange();
}

export async function deleteCustomTxtSheet(sheetId: string): Promise<void> {
  await hydrateQuestionBankStore();
  const nextSheets = snapshot.sheets.filter((s) => s.id !== sheetId);
  await localforage.setItem(CUSTOM_TXT_SHEETS_KEY, nextSheets);
  snapshot = {
    ...snapshot,
    sheets: nextSheets,
  };
  emitChange();
}

export async function setQuestionDiagramMedia(
  portalId: string,
  uniqueId: string,
  dataUrl: string,
  fileName?: string
): Promise<void> {
  await hydrateQuestionBankStore();
  const prev = snapshot.mediaMap[uniqueId];
  const nextEntry: CustomQuestionMediaEntry = {
    portalId,
    diagramImageUrl: dataUrl,
    diagramFileName: fileName,
    optionImages: prev?.optionImages,
    updatedAt: new Date().toISOString(),
  };
  const nextMap: CustomQuestionMediaMap = {
    ...snapshot.mediaMap,
    [uniqueId]: nextEntry,
  };
  await localforage.setItem(CUSTOM_QUESTION_MEDIA_KEY, nextMap);
  snapshot = {
    ...snapshot,
    mediaMap: nextMap,
  };
  emitChange();
}

export async function removeQuestionDiagramMedia(uniqueId: string): Promise<void> {
  await hydrateQuestionBankStore();
  const prev = snapshot.mediaMap[uniqueId];
  if (!prev) return;
  const nextMap: CustomQuestionMediaMap = { ...snapshot.mediaMap };
  const hasOptions = prev.optionImages && Object.keys(prev.optionImages).length > 0;
  if (hasOptions) {
    nextMap[uniqueId] = {
      ...prev,
      diagramImageUrl: undefined,
      diagramFileName: undefined,
      updatedAt: new Date().toISOString(),
    };
  } else {
    delete nextMap[uniqueId];
  }
  await localforage.setItem(CUSTOM_QUESTION_MEDIA_KEY, nextMap);
  snapshot = {
    ...snapshot,
    mediaMap: nextMap,
  };
  emitChange();
}

export async function setQuestionOptionMedia(
  portalId: string,
  uniqueId: string,
  optionLabel: string,
  dataUrl: string
): Promise<void> {
  await hydrateQuestionBankStore();
  const cleanLabel = optionLabel.trim().toLowerCase();
  const prev = snapshot.mediaMap[uniqueId];
  const nextEntry: CustomQuestionMediaEntry = {
    portalId,
    diagramImageUrl: prev?.diagramImageUrl,
    diagramFileName: prev?.diagramFileName,
    optionImages: {
      ...(prev?.optionImages || {}),
      [cleanLabel]: dataUrl,
    },
    updatedAt: new Date().toISOString(),
  };
  const nextMap: CustomQuestionMediaMap = {
    ...snapshot.mediaMap,
    [uniqueId]: nextEntry,
  };
  await localforage.setItem(CUSTOM_QUESTION_MEDIA_KEY, nextMap);
  snapshot = {
    ...snapshot,
    mediaMap: nextMap,
  };
  emitChange();
}

export async function removeQuestionOptionMedia(
  uniqueId: string,
  optionLabel: string
): Promise<void> {
  await hydrateQuestionBankStore();
  const prev = snapshot.mediaMap[uniqueId];
  if (!prev?.optionImages) return;
  const cleanLabel = optionLabel.trim().toLowerCase();
  const nextOpts = { ...prev.optionImages };
  delete nextOpts[cleanLabel];

  const nextMap: CustomQuestionMediaMap = { ...snapshot.mediaMap };
  if (Object.keys(nextOpts).length === 0 && !prev.diagramImageUrl) {
    delete nextMap[uniqueId];
  } else {
    nextMap[uniqueId] = {
      ...prev,
      optionImages: Object.keys(nextOpts).length > 0 ? nextOpts : undefined,
      updatedAt: new Date().toISOString(),
    };
  }
  await localforage.setItem(CUSTOM_QUESTION_MEDIA_KEY, nextMap);
  snapshot = {
    ...snapshot,
    mediaMap: nextMap,
  };
  emitChange();
}

export async function clearAllCustomQuestionBankData(): Promise<void> {
  await Promise.all([
    localforage.removeItem(CUSTOM_TXT_SHEETS_KEY),
    localforage.removeItem(CUSTOM_QUESTION_MEDIA_KEY),
  ]);
  snapshot = {
    ...snapshot,
    sheets: [],
    mediaMap: {},
  };
  emitChange();
}
