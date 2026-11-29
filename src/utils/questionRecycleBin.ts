export type RecycleBinSource = 'cbt-maker' | 'qp-maker';

export interface RecycledQuestionItem<TPayload = unknown> {
  id: string;
  source: RecycleBinSource;
  sectionName: string;
  paperTitle: string;
  previewText: string;
  questionType?: string;
  deletedAt: number;
  expiresAt: number;
  payload: TPayload;
}

const RECYCLE_BIN_STORAGE_KEY = 'cbt_qp_recycle_bin_v1';
export const RECYCLE_BIN_RETENTION_DAYS = 7;
export const RECYCLE_BIN_RETENTION_MS = RECYCLE_BIN_RETENTION_DAYS * 24 * 60 * 60 * 1000;
const MAX_RECYCLE_BIN_ITEMS = 150;

type RecycleBinListener = () => void;
const listeners = new Set<RecycleBinListener>();

function notifyListeners(): void {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch (err) {
      console.error('Recycle bin listener error:', err);
    }
  });
}

export function subscribeRecycleBin(listener: RecycleBinListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function readAndPruneAllItems(): RecycledQuestionItem[] {
  try {
    const raw = localStorage.getItem(RECYCLE_BIN_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    const valid = parsed.filter(
      (item: RecycledQuestionItem) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.expiresAt === 'number' &&
        item.expiresAt > now
    );
    if (valid.length !== parsed.length) {
      localStorage.setItem(RECYCLE_BIN_STORAGE_KEY, JSON.stringify(valid));
    }
    return valid;
  } catch {
    return [];
  }
}

function writeAllItems(items: RecycledQuestionItem[]): void {
  try {
    const capped = items.slice(0, MAX_RECYCLE_BIN_ITEMS);
    localStorage.setItem(RECYCLE_BIN_STORAGE_KEY, JSON.stringify(capped));
  } catch (err) {
    console.error('Failed to save Recycle Bin items:', err);
  }
  notifyListeners();
}

export function getRecycleBinItems<TPayload = unknown>(
  source?: RecycleBinSource
): RecycledQuestionItem<TPayload>[] {
  const all = readAndPruneAllItems() as RecycledQuestionItem<TPayload>[];
  if (!source) return all;
  return all.filter((item) => item.source === source);
}

export function moveQuestionToRecycleBin<TPayload>(params: {
  source: RecycleBinSource;
  sectionName: string;
  paperTitle?: string;
  previewText?: string;
  questionType?: string;
  payload: TPayload;
}): RecycledQuestionItem<TPayload> {
  const now = Date.now();
  const cleanPreview =
    (params.previewText || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || 'Untitled Question (Diagram / Blank)';

  const entry: RecycledQuestionItem<TPayload> = {
    id: `rb_${now}_${Math.random().toString(36).slice(2, 7)}`,
    source: params.source,
    sectionName: params.sectionName || 'General',
    paperTitle: params.paperTitle || 'Untitled Paper',
    previewText: cleanPreview.slice(0, 240),
    questionType: params.questionType,
    deletedAt: now,
    expiresAt: now + RECYCLE_BIN_RETENTION_MS,
    payload: JSON.parse(JSON.stringify(params.payload)),
  };

  const current = readAndPruneAllItems();
  writeAllItems([entry, ...current]);
  return entry;
}

export function restoreRecycleBinItem<TPayload = unknown>(
  id: string
): RecycledQuestionItem<TPayload> | null {
  const current = readAndPruneAllItems();
  const target = current.find((item) => item.id === id) as
    | RecycledQuestionItem<TPayload>
    | undefined;
  if (!target) return null;
  const remaining = current.filter((item) => item.id !== id);
  writeAllItems(remaining);
  return target;
}

export function deleteRecycleBinItemForever(id: string): void {
  const current = readAndPruneAllItems();
  writeAllItems(current.filter((item) => item.id !== id));
}

export function emptyRecycleBin(source?: RecycleBinSource): void {
  if (!source) {
    writeAllItems([]);
    return;
  }
  const current = readAndPruneAllItems();
  writeAllItems(current.filter((item) => item.source !== source));
}

export function formatRemainingRetention(expiresAt: number): string {
  const diffMs = Math.max(0, expiresAt - Date.now());
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diffMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  if (days >= 1) {
    return `${days}d ${hours}h left`;
  }
  if (hours >= 1) {
    return `${hours}h left`;
  }
  const mins = Math.max(1, Math.floor(diffMs / (60 * 1000)));
  return `${mins}m left`;
}
