import {
  ADVANCED_PHYSICS_MEDIA,
  NAMED_MEDIA_ASSETS,
  QuestionMediaBundle,
} from './advancedPhysicsMedia';
import { sanitizeMediaDataUrl } from '../../../utils/mediaValidator';
import { CustomQuestionMediaMap } from '../../../utils/questionBankStorage';

const PORTAL_MEDIA_REGISTRIES: Record<string, Record<string, QuestionMediaBundle>> = {
  'advanced-physics': ADVANCED_PHYSICS_MEDIA,
};

/**
 * Normalizes a stored media string into a browser-safe `<img src>` URL.
 * Accepts:
 * - Named media registry keys (`media:MY_KEY`)
 * - Full raster/GIF `data:image/(png|jpeg|webp|gif|bmp|avif);base64,...` strings
 * - Raw base64 raster/GIF payloads (strictly verified via magic header prefixes)
 * - Safe local relative paths (`/assets/...`)
 * Rejects `javascript:`, `vbscript:`, `data:text/html`, and unverified data URIs.
 */
export function normalizeMediaSource(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  if (trimmed.toLowerCase().startsWith('media:')) {
    const key = trimmed.slice(6).trim();
    const resolved = NAMED_MEDIA_ASSETS[key];
    return resolved ? sanitizeMediaDataUrl(resolved) : undefined;
  }

  return sanitizeMediaDataUrl(trimmed);
}

/**
 * Resolves the diagram image/GIF for a question.
 * Priority:
 * 1. User-uploaded secure IndexedDB media override (Settings Image/GIF manager)
 * 2. Explicit `.txt` sheet inline reference (`Diagram Image:` / `Diagram Base64:` / `Diagram GIF:`)
 * 3. Bundled decoupled portal Base64 media store
 */
export function resolveQuestionDiagramImage(
  portalId: string,
  uniqueId: string,
  explicitRef?: string,
  customMediaMap?: CustomQuestionMediaMap
): string | undefined {
  const customOverride = customMediaMap?.[uniqueId]?.diagramImageUrl;
  if (customOverride) {
    const safeCustom = normalizeMediaSource(customOverride);
    if (safeCustom) return safeCustom;
  }

  if (explicitRef) {
    const direct = normalizeMediaSource(explicitRef);
    if (direct) return direct;
  }

  const registry = PORTAL_MEDIA_REGISTRIES[portalId.toLowerCase()];
  const bundle = registry?.[uniqueId];
  if (bundle?.diagram) {
    return normalizeMediaSource(bundle.diagram);
  }

  const named = NAMED_MEDIA_ASSETS[uniqueId] || NAMED_MEDIA_ASSETS[`${uniqueId}__diagram`];
  return named ? normalizeMediaSource(named) : undefined;
}

/**
 * Resolves an option image/GIF for a question.
 * Priority:
 * 1. User-uploaded secure IndexedDB option media override
 * 2. Explicit `.txt` sheet inline reference (`Option Image (a):` / `Option GIF (a):` / `[img:KEY]`)
 * 3. Bundled decoupled portal Base64 media store
 */
export function resolveOptionImage(
  portalId: string,
  uniqueId: string,
  optionLabel: string,
  explicitRef?: string,
  customMediaMap?: CustomQuestionMediaMap
): string | undefined {
  const cleanLabel = optionLabel.trim().toLowerCase();
  const altMap: Record<string, string> = {
    a: '1',
    b: '2',
    c: '3',
    d: '4',
    '1': 'a',
    '2': 'b',
    '3': 'c',
    '4': 'd',
  };
  const altLabel = altMap[cleanLabel];

  const customOpts = customMediaMap?.[uniqueId]?.optionImages;
  if (customOpts) {
    const customRaw =
      customOpts[cleanLabel] ||
      customOpts[cleanLabel.toUpperCase()] ||
      (altLabel ? customOpts[altLabel] || customOpts[altLabel.toUpperCase()] : undefined);
    if (customRaw) {
      const safeCustom = normalizeMediaSource(customRaw);
      if (safeCustom) return safeCustom;
    }
  }

  if (explicitRef) {
    const direct = normalizeMediaSource(explicitRef);
    if (direct) return direct;
  }

  const registry = PORTAL_MEDIA_REGISTRIES[portalId.toLowerCase()];
  const opts = registry?.[uniqueId]?.options;
  if (opts) {
    const raw =
      opts[cleanLabel] ||
      opts[cleanLabel.toUpperCase()] ||
      (altLabel ? opts[altLabel] || opts[altLabel.toUpperCase()] : undefined);
    if (raw) return normalizeMediaSource(raw);
  }

  const named =
    NAMED_MEDIA_ASSETS[`${uniqueId}__opt_${cleanLabel}`] ||
    (altLabel ? NAMED_MEDIA_ASSETS[`${uniqueId}__opt_${altLabel}`] : undefined);
  return named ? normalizeMediaSource(named) : undefined;
}
