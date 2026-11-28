/**
 * Strict security validator and Base64 encoder for raster images & animated GIFs.
 * Enforces MIME allowlist, file size caps, and real binary magic-byte inspection
 * so malicious HTML/JS/script payloads cannot be disguised as images.
 */

export const MAX_QUESTION_MEDIA_BYTES = 4 * 1024 * 1024; // 4 MB per image/GIF

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/avif',
] as const;

export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export type MediaValidationResult =
  | {
      ok: true;
      dataUrl: string;
      mime: AllowedImageMime;
      sizeBytes: number;
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Inspects leading binary magic bytes to verify true image format regardless of file extension.
 */
export function detectImageMimeFromBytes(bytes: Uint8Array): AllowedImageMime | null {
  if (bytes.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  // GIF87a / GIF89a: 47 49 46 38 (37|39) 61
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return 'image/gif';
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  // AVIF: ....ftyp(avif|avis|mif1)
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (brand === 'avif' || brand === 'avis' || brand === 'mif1') {
      return 'image/avif';
    }
  }

  return null;
}

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

/**
 * Validates an uploaded File (PNG, JPEG, WebP, GIF, AVIF) via size & magic-byte checks,
 * returning a safe `data:image/...;base64,...` URI for offline IndexedDB storage.
 */
export async function validateAndEncodeImageFile(file: File): Promise<MediaValidationResult> {
  if (!file) {
    return { ok: false, error: 'No image file provided.' };
  }
  if (file.size === 0) {
    return { ok: false, error: 'Selected image file is empty.' };
  }
  if (file.size > MAX_QUESTION_MEDIA_BYTES) {
    const maxMb = (MAX_QUESTION_MEDIA_BYTES / (1024 * 1024)).toFixed(0);
    return { ok: false, error: `Image exceeds the ${maxMb} MB offline storage limit.` };
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const detectedMime = detectImageMimeFromBytes(bytes);

  if (!detectedMime) {
    return {
      ok: false,
      error: 'Unsupported or invalid image binary. Allowed formats: PNG, JPG, WebP, GIF, AVIF.',
    };
  }

  const base64 = bytesToBase64(bytes);
  return {
    ok: true,
    dataUrl: `data:${detectedMime};base64,${base64}`,
    mime: detectedMime,
    sizeBytes: file.size,
  };
}

/**
 * Strictly validates and normalizes a string image source (`data:image/...;base64,...`,
 * raw base64 PNG/JPEG/GIF/WebP, or safe local asset path).
 * Blocks `javascript:`, `vbscript:`, `data:text/html`, and arbitrary untrusted URIs.
 */
export function sanitizeMediaDataUrl(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  if (/^(?:javascript|vbscript|data:text\/|data:application\/)/i.test(trimmed)) {
    return undefined;
  }

  // Strict allowlist for raster & animated GIF base64 data URIs
  const dataUriMatch = trimmed.match(
    /^data:(image\/(?:png|jpeg|jpg|webp|gif|bmp|avif));base64,([A-Za-z0-9+/=\s]+)$/i
  );
  if (dataUriMatch) {
    const mime = dataUriMatch[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : dataUriMatch[1].toLowerCase();
    const compactPayload = dataUriMatch[2].replace(/\s+/g, '');
    if (compactPayload.length < 16) return undefined;
    return `data:${mime};base64,${compactPayload}`;
  }

  // Safe local relative asset paths only (blocks protocol-relative `//evil.com` and traversal `..`)
  if (
    (trimmed.startsWith('/') && !trimmed.startsWith('//')) ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('assets/')
  ) {
    if (trimmed.includes('..') || /[<>"'\s]/.test(trimmed)) return undefined;
    return trimmed;
  }

  // Raw base64 payload without data URI header (strictly magic-prefix verified for raster/GIF)
  const compact = trimmed.replace(/\s+/g, '');
  if (compact.length >= 64 && /^[A-Za-z0-9+/=]+$/.test(compact)) {
    let mime: string | null = null;
    if (compact.startsWith('iVBORw0KGgo')) mime = 'image/png';
    else if (compact.startsWith('/9j/')) mime = 'image/jpeg';
    else if (compact.startsWith('R0lGOD')) mime = 'image/gif';
    else if (compact.startsWith('UklGR')) mime = 'image/webp';
    else if (compact.startsWith('Qk')) mime = 'image/bmp';
    if (mime) {
      return `data:${mime};base64,${compact}`;
    }
  }

  return undefined;
}
