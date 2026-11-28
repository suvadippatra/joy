import {
  ADVANCED_PHYSICS_MEDIA,
  NAMED_MEDIA_ASSETS,
  QuestionMediaBundle,
} from './advancedPhysicsMedia';

const PORTAL_MEDIA_REGISTRIES: Record<string, Record<string, QuestionMediaBundle>> = {
  'advanced-physics': ADVANCED_PHYSICS_MEDIA,
};

/**
 * Normalizes a stored media string into a browser-safe `<img src>` URL.
 * Accepts:
 * - Full `data:image/...;base64,...` strings
 * - Raw base64 payloads (auto-detected and prefixed with `data:image/png;base64,`)
 * - Local relative paths (`/assets/...`)
 * Rejects unsafe schemes like `javascript:` or `data:text/html`.
 */
export function normalizeMediaSource(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  if (/^(?:javascript|vbscript|data:text\/html)/i.test(trimmed)) {
    return undefined;
  }

  // Named media lookup: media:MY_KEY
  if (trimmed.toLowerCase().startsWith('media:')) {
    const key = trimmed.slice(6).trim();
    const resolved = NAMED_MEDIA_ASSETS[key];
    return resolved ? normalizeMediaSource(resolved) : undefined;
  }

  // Already a valid image data URI
  if (/^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml|bmp|avif);base64,/i.test(trimmed)) {
    return trimmed;
  }

  // Local path or relative URL
  if (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('assets/')) {
    return trimmed;
  }

  // Raw base64 payload (heuristically long base64 string with no spaces)
  if (trimmed.length >= 64 && /^[A-Za-z0-9+/=\r\n]+$/.test(trimmed)) {
    const compact = trimmed.replace(/\s+/g, '');
    // Detect JPEG/GIF/WebP/PNG magic headers in base64
    let mime = 'image/png';
    if (compact.startsWith('/9j/')) mime = 'image/jpeg';
    else if (compact.startsWith('R0lGOD')) mime = 'image/gif';
    else if (compact.startsWith('UklGR')) mime = 'image/webp';
    else if (compact.startsWith('PHN2Zy') || compact.startsWith('PD94bWw')) mime = 'image/svg+xml';
    return `data:${mime};base64,${compact}`;
  }

  return undefined;
}

/**
 * Resolves the diagram image for a question from either an explicit sheet reference
 * (`Diagram Image: ...`) or the decoupled portal Base64 media store.
 */
export function resolveQuestionDiagramImage(
  portalId: string,
  uniqueId: string,
  explicitRef?: string
): string | undefined {
  if (explicitRef) {
    const direct = normalizeMediaSource(explicitRef);
    if (direct) return direct;
  }

  const registry = PORTAL_MEDIA_REGISTRIES[portalId.toLowerCase()];
  const bundle = registry?.[uniqueId];
  if (bundle?.diagram) {
    return normalizeMediaSource(bundle.diagram);
  }

  // Also check named assets by convention `${uniqueId}` or `${uniqueId}__diagram`
  const named = NAMED_MEDIA_ASSETS[uniqueId] || NAMED_MEDIA_ASSETS[`${uniqueId}__diagram`];
  return named ? normalizeMediaSource(named) : undefined;
}

/**
 * Resolves an option image for a question from either an explicit inline reference
 * (`Option Image (a): ...` / `[img:KEY]`) or the decoupled portal Base64 media store.
 */
export function resolveOptionImage(
  portalId: string,
  uniqueId: string,
  optionLabel: string,
  explicitRef?: string
): string | undefined {
  if (explicitRef) {
    const direct = normalizeMediaSource(explicitRef);
    if (direct) return direct;
  }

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
