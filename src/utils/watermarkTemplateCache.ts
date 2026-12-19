export const WM_TEMPLATE_CACHE_NAME = 'shibu-wm-template-v1';
const WM_TEMPLATE_CACHE_URL = '/__shibu_wm_template__';
const WM_TEMPLATE_META_URL = '/__shibu_wm_template_meta__';

export interface SavedWatermarkTemplate {
  bytes: Uint8Array;
  mime: string;
  name: string;
  dataUrl: string;
  savedAt: number;
}

function uint8ToBase64(bytes: Uint8Array): string {
  let bin = '';
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) {
    bin += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + CH)));
  }
  return btoa(bin);
}

export function dataUrlToBytes(dataUrl: string): { bytes: Uint8Array; mime: string } {
  const match = dataUrl.match(/^data:([^;,]+)?(;base64)?,(.*)$/i);
  if (!match) {
    throw new Error('Invalid image data URL');
  }
  const mime = (match[1] || 'image/png').toLowerCase();
  const isB64 = Boolean(match[2]);
  const payload = match[3] || '';
  if (isB64) {
    const bin = atob(payload);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { bytes, mime };
  }
  const decoded = decodeURIComponent(payload);
  const enc = new TextEncoder();
  return { bytes: enc.encode(decoded), mime };
}

export function bytesToDataUrl(bytes: Uint8Array, mime: string): string {
  return `data:${mime || 'image/png'};base64,${uint8ToBase64(bytes)}`;
}

/**
 * Ensures any image bytes (PNG, JPG, SVG, WebP) are converted into PNG or JPEG
 * bytes compatible with pdf-lib's embedPng / embedJpg.
 */
export async function normalizeImageBytesForPdf(
  bytes: Uint8Array,
  mime: string
): Promise<{ bytes: Uint8Array; mime: 'image/png' | 'image/jpeg' }> {
  const lower = (mime || '').toLowerCase();
  if (lower === 'image/jpeg' || lower === 'image/jpg') {
    return { bytes, mime: 'image/jpeg' };
  }
  if (lower === 'image/png') {
    return { bytes, mime: 'image/png' };
  }
  // Rasterize SVG / WebP / GIF via offscreen canvas to crisp PNG
  const dataUrl = bytesToDataUrl(bytes, lower || 'image/png');
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const w = Math.max(1, img.naturalWidth || 800);
      const h = Math.max(1, img.naturalHeight || 800);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas 2D context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const pngUrl = canvas.toDataURL('image/png');
      const converted = dataUrlToBytes(pngUrl);
      resolve({ bytes: converted.bytes, mime: 'image/png' });
    };
    img.onerror = () => reject(new Error('Failed to decode watermark image'));
    img.src = dataUrl;
  });
}

export async function saveWatermarkTemplate(
  bytes: Uint8Array,
  mime: string,
  name: string = 'saved-watermark'
): Promise<void> {
  if (typeof caches === 'undefined') {
    throw new Error('Browser Cache Storage is unavailable in this environment');
  }
  const cache = await caches.open(WM_TEMPLATE_CACHE_NAME);
  const copy = bytes.slice(0);
  await cache.put(
    WM_TEMPLATE_CACHE_URL,
    new Response(copy, {
      headers: {
        'Content-Type': mime || 'image/png',
        'X-WM-Name': encodeURIComponent(name),
      },
    })
  );
  await cache.put(
    WM_TEMPLATE_META_URL,
    new Response(JSON.stringify({ name, mime: mime || 'image/png', savedAt: Date.now() }), {
      headers: { 'Content-Type': 'application/json' },
    })
  );
}

export async function hasWatermarkTemplate(): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(WM_TEMPLATE_CACHE_NAME);
    const match = await cache.match(WM_TEMPLATE_CACHE_URL);
    return Boolean(match);
  } catch {
    return false;
  }
}

export async function loadWatermarkTemplate(): Promise<SavedWatermarkTemplate | null> {
  if (typeof caches === 'undefined') return null;
  try {
    const cache = await caches.open(WM_TEMPLATE_CACHE_NAME);
    const res = await cache.match(WM_TEMPLATE_CACHE_URL);
    if (!res) return null;

    let name = 'Saved Template';
    let mime = res.headers.get('Content-Type') || 'image/png';
    let savedAt = Date.now();

    const metaRes = await cache.match(WM_TEMPLATE_META_URL);
    if (metaRes) {
      try {
        const meta = await metaRes.json();
        if (meta?.name) name = String(meta.name);
        if (meta?.mime) mime = String(meta.mime);
        if (meta?.savedAt) savedAt = Number(meta.savedAt);
      } catch {
        // ignore meta parse error
      }
    }

    const buf = await res.arrayBuffer();
    const bytes = new Uint8Array(buf);
    if (!bytes.length) return null;

    return {
      bytes,
      mime,
      name,
      dataUrl: bytesToDataUrl(bytes, mime),
      savedAt,
    };
  } catch {
    return null;
  }
}

export async function deleteWatermarkTemplate(): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const cache = await caches.open(WM_TEMPLATE_CACHE_NAME);
    await cache.delete(WM_TEMPLATE_CACHE_URL);
    await cache.delete(WM_TEMPLATE_META_URL);
  } catch {
    // ignore
  }
}
