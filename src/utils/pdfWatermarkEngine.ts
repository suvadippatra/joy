import { ensurePdfLibLoaded } from './pdfToolsEngine';

/* Repeated-layer (watermark) detector and byte-span remover for PDFs.
 *
 * 1. Parses each page's content stream into operators with exact byte spans.
 * 2. Tracks graphics state (CTM, fill luminance, ExtGState alpha, BT/ET text
 *    matrix, font, render mode Tr, BDC/EMC Optional Content layers) and
 *    page /Annots.
 * 3. Fingerprints items and clusters repeats across pages, scoring watermark
 *    signals (repeat ratio, diagonal angle, light/transparent, large, central).
 * 4. Removes chosen items at operator byte-span level (plus empty q..Q or
 *    BDC..EMC groups), strips chosen /Annots, and hides chosen layers in
 *    /OCProperties /D /OFF.
 */

export interface PdfToken {
  type: 'name' | 'str' | 'dict' | 'arr' | 'num' | 'bool' | 'null' | 'kw' | 'stray';
  value?: any;
  hex?: boolean;
  items?: PdfToken[];
}

export interface PdfContentOp {
  op: string;
  operands: PdfToken[];
  start: number;
  end: number;
  idx: number;
}

export interface NormalizedBBox {
  nx0: number;
  ny0: number;
  nx1: number;
  ny1: number;
}

export type WatermarkItemKind = 'text' | 'image' | 'form' | 'path' | 'annot';

export interface WatermarkItem {
  id: string;
  kind: WatermarkItemKind;
  pageIndex: number;
  opIdx?: number;
  bt?: number | null;
  font?: string;
  sample?: string;
  subtype?: string;
  annotRef?: string;
  ref?: string;
  sig: string;
  nx: number;
  ny: number;
  bbox: NormalizedBBox;
  quad?: Array<[number, number]>;
  angle: number;
  size: number;
  cover: number;
  lum: number;
  alpha: number;
  invisible: boolean;
  ocg: string;
  spanOps: number[];
}

export type WatermarkClusterCategory =
  | 'watermark'
  | 'repeated'
  | 'header-footer'
  | 'hidden-text'
  | 'ignore';

export interface WatermarkCluster {
  key: string;
  kind: WatermarkItemKind;
  sample: string;
  pages: Set<number>;
  pageIndices: number[];
  pageCount: number;
  items: string[];
  angle: number;
  lum: number;
  alpha: number;
  size: number;
  cover: number;
  centralRatio: number;
  bandRatio: number;
  invisibleRatio: number;
  ratio: number;
  score: number;
  category: WatermarkClusterCategory;
  preselect: boolean;
  features: {
    repeat: number;
    diagonal: number;
    light: number;
    large: number;
    central: number;
  };
}

export interface WatermarkLayer {
  ocgRef: string;
  name: string;
  items: string[];
  pages: Set<number>;
  pageIndices: number[];
  pageCount: number;
  ratio: number;
  category: 'watermark-layer' | 'layer';
  preselect: boolean;
}

export interface ContentFrame {
  kind: 'q' | 'mc';
  open: number;
  close: number;
  items: string[];
  other: boolean;
  ocg?: string;
}

export interface BtBlock {
  start: number;
  end: number;
  shows: number[];
}

export interface WatermarkPageAnalysis {
  page: any;
  pageIndex: number;
  box: { x: number; y: number; w: number; h: number };
  s: string;
  ops: PdfContentOp[];
  items: WatermarkItem[];
  frames: ContentFrame[];
  btBlocks: Map<number, BtBlock>;
  annots: WatermarkItem[];
}

export interface WatermarkAnalysisResult {
  N: number;
  perPage: WatermarkPageAnalysis[];
  all: WatermarkItem[];
  itemMap: Map<string, WatermarkItem>;
  clusters: WatermarkCluster[];
  layers: WatermarkLayer[];
  layerNames: Map<string, string>;
}

export interface WatermarkRemovalSelection {
  itemIds?: string[];
  layerRefs?: string[];
}

export interface WatermarkRemovalReport {
  pagesChanged: number;
  contentBytesBefore: number;
  contentBytesAfter: number;
  annotsRemoved: number;
  layersHidden: number;
}

const WS = new Set([' ', '\t', '\n', '\r', '\f', '\0']);
const DELIMS = new Set(['(', ')', '<', '>', '[', ']', '{', '}', '/', '%']);
const IDENT = [1, 0, 0, 1, 0, 0];

function mul(a: number[], b: number[]): number[] {
  return [
    a[0] * b[0] + a[1] * b[2],
    a[0] * b[1] + a[1] * b[3],
    a[2] * b[0] + a[3] * b[2],
    a[2] * b[1] + a[3] * b[3],
    a[4] * b[0] + a[5] * b[2] + b[4],
    a[4] * b[1] + a[5] * b[3] + b[5],
  ];
}

function det(m: number[]): number {
  return m[0] * m[3] - m[1] * m[2];
}

function hashStr(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

function cell(v: number): number {
  return Math.round(v * 40) / 40;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function hexToBin(hex: string): string {
  let clean = hex.replace(/[^0-9a-fA-F]/g, '');
  if (clean.length % 2) clean += '0';
  let out = '';
  for (let i = 0; i < clean.length; i += 2) {
    out += String.fromCharCode(parseInt(clean.substr(i, 2), 16));
  }
  return out;
}

export function bytesToLatin1(bytes: Uint8Array): string {
  let s = '';
  const CH = 0x8000;
  for (let i = 0; i < bytes.length; i += CH) {
    s += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + CH)));
  }
  return s;
}

export function latin1ToBytes(s: string): Uint8Array {
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) & 255;
  return out;
}

function skipWs(s: string, i: number): number {
  while (i < s.length) {
    const c = s[i];
    if (WS.has(c)) i++;
    else if (c === '%') {
      while (i < s.length && s[i] !== '\n' && s[i] !== '\r') i++;
    } else break;
  }
  return i;
}

function readLiteral(s: string, i: number): { tok: PdfToken; end: number } {
  let depth = 0;
  let out = '';
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') {
      const d = s[j + 1];
      if (d === undefined) break;
      if (d >= '0' && d <= '7') {
        let k = j + 1;
        let oct = '';
        while (k < s.length && oct.length < 3 && s[k] >= '0' && s[k] <= '7') oct += s[k++];
        out += String.fromCharCode(parseInt(oct, 8) & 255);
        j = k - 1;
      } else {
        const map: Record<string, string> = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' };
        out += map[d] !== undefined ? map[d] : d;
        j++;
      }
    } else if (c === '(') {
      depth++;
      if (depth > 1) out += c;
    } else if (c === ')') {
      depth--;
      if (depth === 0) return { tok: { type: 'str', value: out }, end: j + 1 };
      out += c;
    } else {
      out += c;
    }
  }
  return { tok: { type: 'str', value: out }, end: s.length };
}

function readObj(s: string, i: number): { tok: PdfToken; end: number } | null {
  i = skipWs(s, i);
  const c = s[i];
  if (c === undefined) return null;

  if (c === '/') {
    let j = i + 1;
    while (j < s.length && !WS.has(s[j]) && !DELIMS.has(s[j])) j++;
    return { tok: { type: 'name', value: s.slice(i, j) }, end: j };
  }
  if (c === '(') return readLiteral(s, i);
  if (c === '<' && s[i + 1] === '<') {
    let j = i + 2;
    const items: PdfToken[] = [];
    while (j < s.length) {
      j = skipWs(s, j);
      if (j >= s.length) break;
      if (s[j] === '>' && s[j + 1] === '>') {
        j += 2;
        break;
      }
      const r = readObj(s, j);
      if (!r) break;
      items.push(r.tok);
      j = r.end;
    }
    return { tok: { type: 'dict', items }, end: j };
  }
  if (c === '<') {
    let j = i + 1;
    let hex = '';
    while (j < s.length && s[j] !== '>') {
      if (!WS.has(s[j])) hex += s[j];
      j++;
    }
    return { tok: { type: 'str', value: hexToBin(hex), hex: true }, end: j + 1 };
  }
  if (c === '[') {
    let j = i + 1;
    const items: PdfToken[] = [];
    while (j < s.length) {
      j = skipWs(s, j);
      if (j >= s.length) break;
      if (s[j] === ']') {
        j++;
        break;
      }
      const r = readObj(s, j);
      if (!r) break;
      if (r.tok.type !== 'stray') items.push(r.tok);
      j = r.end;
    }
    return { tok: { type: 'arr', items }, end: j };
  }
  if (c === ')' || c === ']' || c === '>' || c === '{' || c === '}') {
    return { tok: { type: 'stray' }, end: i + 1 };
  }
  let j = i;
  while (j < s.length && !WS.has(s[j]) && !DELIMS.has(s[j])) j++;
  if (j === i) j = i + 1;
  const w = s.slice(i, j);
  if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(w)) {
    return { tok: { type: 'num', value: parseFloat(w) }, end: j };
  }
  if (w === 'true' || w === 'false') return { tok: { type: 'bool', value: w }, end: j };
  if (w === 'null') return { tok: { type: 'null' }, end: j };
  return { tok: { type: 'kw', value: w }, end: j };
}

export function parseOps(s: string): PdfContentOp[] {
  const ops: PdfContentOp[] = [];
  let i = 0;
  let pending: Array<{ tok: PdfToken; start: number }> = [];
  let biStart = -1;
  for (;;) {
    const r = readObj(s, i);
    if (!r) break;
    const tokStart = skipWs(s, i);
    i = r.end;
    const t = r.tok;
    if (t.type === 'stray') continue;
    if (t.type === 'kw' && t.value !== 'true' && t.value !== 'false' && t.value !== 'null') {
      if (t.value === 'BI') {
        biStart = tokStart;
        pending = [];
        continue;
      }
      if (t.value === 'ID' && biStart >= 0) {
        const re = /\sEI(?=\s|$)/g;
        re.lastIndex = i;
        const m = re.exec(s);
        const end = m ? m.index + m[0].length : s.length;
        ops.push({ op: 'INLINE_IMAGE', operands: [], start: biStart, end, idx: ops.length });
        biStart = -1;
        pending = [];
        i = end;
        continue;
      }
      const operands = pending;
      pending = [];
      const start = operands.length ? operands[0].start : tokStart;
      ops.push({
        op: t.value,
        operands: operands.map((x) => x.tok),
        start,
        end: r.end,
        idx: ops.length,
      });
    } else {
      pending.push({ tok: t, start: tokStart });
    }
  }
  return ops;
}

export function mergeSpans(spans: Array<[number, number]>): Array<[number, number]> {
  spans.sort((a, b) => a[0] - b[0]);
  const out: Array<[number, number]> = [];
  for (const sp of spans) {
    if (sp[1] <= sp[0]) continue;
    const last = out[out.length - 1];
    if (last && sp[0] <= last[1]) last[1] = Math.max(last[1], sp[1]);
    else out.push([sp[0], sp[1]]);
  }
  return out;
}

export function rebuildStream(s: string, spans: Array<[number, number]>): string {
  if (!spans.length) return s;
  let out = '';
  let pos = 0;
  for (const [a, b] of spans) {
    if (a > pos) out += s.slice(pos, a);
    pos = Math.max(pos, b);
  }
  out += s.slice(pos);
  return out;
}

function bboxFromPoints(pts: Array<[number, number]>): NormalizedBBox {
  if (!pts.length) return { nx0: 0.4, ny0: 0.4, nx1: 0.6, ny1: 0.6 };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  // Ensure visible minimum box thickness (~1.2% of page) for thin strokes/1-char text
  if (maxX - minX < 0.012) {
    const mid = (minX + maxX) / 2;
    minX = clamp01(mid - 0.008);
    maxX = clamp01(mid + 0.008);
  }
  if (maxY - minY < 0.012) {
    const mid = (minY + maxY) / 2;
    minY = clamp01(mid - 0.008);
    maxY = clamp01(mid + 0.008);
  }
  return {
    nx0: clamp01(minX),
    ny0: clamp01(minY),
    nx1: clamp01(maxX),
    ny1: clamp01(maxY),
  };
}

export function createWatermarkEngine(L: any) {
  const { PDFName, PDFArray, PDFDict, PDFRef, PDFRawStream, decodePDFRawStream } = L;

  const resolve = (ctx: any, v: any) => (v instanceof PDFRef && ctx ? ctx.lookup(v) : v);
  const nameStr = (v: any) => (v ? String(v).replace(/^\//, '') : '');
  const numVal = (ctx: any, v: any): number => {
    const r = resolve(ctx, v);
    if (r && typeof r.asNumber === 'function') return r.asNumber();
    if (typeof r === 'number') return r;
    return Number(r) || 0;
  };
  const refStr = (v: any) => (v instanceof PDFRef ? String(v) : '');

  function resourcesOf(ctx: any, pageNode: any) {
    if (typeof pageNode.Resources === 'function') return pageNode.Resources() || null;
    return resolve(ctx, pageNode.get(PDFName.of('Resources'))) || null;
  }

  function resourceEntry(ctx: any, res: any, category: string, name: string) {
    if (!res) return null;
    const cat = resolve(ctx, res.get(PDFName.of(category)));
    if (!cat || !(cat instanceof PDFDict)) return null;
    const raw = cat.get(PDFName.of(name));
    return { raw, obj: resolve(ctx, raw) };
  }

  function streamBytes(obj: any): Uint8Array | null {
    if (!obj) return null;
    if (obj instanceof PDFRawStream) {
      try {
        return decodePDFRawStream(obj).decode();
      } catch {
        return obj.contents instanceof Uint8Array ? obj.contents : null;
      }
    }
    if (typeof obj.getContentsString === 'function') return latin1ToBytes(obj.getContentsString());
    if (typeof obj.getContents === 'function') {
      const b = obj.getContents();
      return typeof b === 'string' ? latin1ToBytes(b) : b;
    }
    return obj.contents instanceof Uint8Array ? obj.contents : null;
  }

  function rawBytes(obj: any): Uint8Array | null {
    if (!obj) return null;
    if (obj.contents instanceof Uint8Array) return obj.contents;
    return streamBytes(obj);
  }

  function pageContentString(ctx: any, pageNode: any): string {
    const c = resolve(ctx, pageNode.get(PDFName.of('Contents')));
    if (!c) return '';
    const parts: string[] = [];
    const list = c instanceof PDFArray ? c.asArray() : [c];
    for (const part of list) {
      const bytes = streamBytes(resolve(ctx, part));
      if (bytes) parts.push(bytesToLatin1(bytes));
    }
    return parts.join('\n');
  }

  function pageBox(page: any) {
    const b = page.getMediaBox();
    return { x: b.x, y: b.y, w: b.width || 1, h: b.height || 1 };
  }

  function textOf(tok?: PdfToken): string | null {
    return tok && tok.type === 'str' ? String(tok.value ?? '') : null;
  }

  function interpretPage(
    ctx: any,
    pageNode: any,
    ops: PdfContentOp[],
    box: { x: number; y: number; w: number; h: number },
    pageIndex: number
  ) {
    const res = resourcesOf(ctx, pageNode);
    const items: WatermarkItem[] = [];
    const frames: ContentFrame[] = [];
    const openFrames: ContentFrame[] = [];
    const gstack: Array<{ ctm: number[]; fill: { lum: number }; alpha: number }> = [];
    const btBlocks = new Map<number, BtBlock>();
    let curBt: number | null = null;

    let ctm = IDENT.slice();
    let fill = { lum: 0 };
    let alpha = 1;
    let tm = IDENT.slice();
    let tlm = IDENT.slice();
    let fontName = '';
    let fontRef = '';
    let fsize = 1;
    let leading = 0;
    let tr = 0;
    let pathIdx: number[] = [];
    let pathGeom: string[] = [];
    let pathNormPts: Array<[number, number]> = [];
    const mcOcStack: string[] = [];

    const addItem = (it: Omit<WatermarkItem, 'id' | 'pageIndex'>): WatermarkItem => {
      const full: WatermarkItem = {
        ...it,
        id: `${pageIndex}:${items.length}`,
        pageIndex,
      };
      items.push(full);
      for (const f of openFrames) f.items.push(full.id);
      return full;
    };

    const markOther = () => {
      for (const f of openFrames) f.other = true;
    };
    const currentOcg = () => (mcOcStack.length ? mcOcStack[mcOcStack.length - 1] : '');

    const normPos = (x: number, y: number): [number, number] => [
      clamp01((x - box.x) / box.w),
      clamp01(1 - (y - box.y) / box.h),
    ];

    const mapPoint = (m: number[], x: number, y: number): [number, number] =>
      normPos(m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]);

    const ensureBt = (idx: number) => {
      if (!btBlocks.has(idx)) btBlocks.set(idx, { start: idx, end: idx, shows: [] });
      return btBlocks.get(idx)!;
    };

    const makeTextItem = (text: string, opIdx: number) => {
      const M = mul(tm, ctm);
      const [nx, ny] = normPos(M[4], M[5]);
      const size = fsize * Math.sqrt(Math.abs(det(M)));
      const angle = (Math.atan2(M[1], M[0]) * 180) / Math.PI;

      // Approximate text quad in text-space transformed by M
      const approxW = Math.max(fsize * 0.6, text.length * fsize * 0.54);
      const yBot = -0.25 * fsize;
      const yTop = 0.85 * fsize;
      const quad: Array<[number, number]> = [
        mapPoint(M, 0, yBot),
        mapPoint(M, approxW, yBot),
        mapPoint(M, approxW, yTop),
        mapPoint(M, 0, yTop),
      ];
      const bbox = bboxFromPoints(quad);

      const it = addItem({
        kind: 'text',
        opIdx,
        bt: curBt,
        font: fontRef || fontName,
        sample: text,
        sig: hashStr(`${fontRef || fontName}|${text}`),
        nx,
        ny,
        bbox,
        quad,
        angle,
        size,
        cover: 0,
        lum: fill.lum,
        alpha,
        invisible: tr === 3,
        ocg: currentOcg(),
        spanOps: [opIdx],
      });
      if (curBt !== null) ensureBt(curBt).shows.push(opIdx);
      return it;
    };

    for (const op of ops) {
      const o = op.operands;
      const n = (k: number) => (o[k] && o[k].type === 'num' ? Number(o[k].value) : 0);
      switch (op.op) {
        case 'q': {
          gstack.push({ ctm: ctm.slice(), fill: { ...fill }, alpha });
          const f: ContentFrame = { kind: 'q', open: op.idx, close: -1, items: [], other: false };
          frames.push(f);
          openFrames.push(f);
          break;
        }
        case 'Q': {
          const st = gstack.pop();
          if (st) {
            ctm = st.ctm;
            fill = st.fill;
            alpha = st.alpha;
          }
          for (let k = openFrames.length - 1; k >= 0; k--) {
            if (openFrames[k].kind === 'q') {
              openFrames[k].close = op.idx;
              openFrames.splice(k, 1);
              break;
            }
          }
          break;
        }
        case 'cm':
          ctm = mul([n(0), n(1), n(2), n(3), n(4), n(5)], ctm);
          break;
        case 'gs': {
          const name = nameStr(o[0] && o[0].value);
          const eg = resourceEntry(ctx, res, 'ExtGState', name);
          if (eg && eg.obj && eg.obj.get) {
            const ca = eg.obj.get(PDFName.of('ca'));
            if (ca !== undefined) alpha = numVal(ctx, ca);
          }
          break;
        }
        case 'rg':
          fill = { lum: 0.299 * n(0) + 0.587 * n(1) + 0.114 * n(2) };
          break;
        case 'g':
          fill = { lum: n(0) };
          break;
        case 'k': {
          const c = n(0);
          const m = n(1);
          const yy = n(2);
          const kk = n(3);
          const r = (1 - c) * (1 - kk);
          const g = (1 - m) * (1 - kk);
          const b = (1 - yy) * (1 - kk);
          fill = { lum: 0.299 * r + 0.587 * g + 0.114 * b };
          break;
        }
        case 'BT':
          tm = IDENT.slice();
          tlm = IDENT.slice();
          curBt = op.idx;
          ensureBt(op.idx).end = op.idx;
          break;
        case 'ET':
          if (curBt !== null) ensureBt(curBt).end = op.idx;
          curBt = null;
          break;
        case 'Tf':
          fontName = nameStr(o[0] && o[0].value);
          fsize = n(1) || 1;
          {
            const fe = resourceEntry(ctx, res, 'Font', fontName);
            fontRef = fe ? refStr(fe.raw) : '';
          }
          break;
        case 'TL':
          leading = n(0);
          break;
        case 'Tr':
          tr = n(0);
          break;
        case 'Td':
          tlm = mul([1, 0, 0, 1, n(0), n(1)], tlm);
          tm = tlm.slice();
          break;
        case 'TD':
          leading = -n(1);
          tlm = mul([1, 0, 0, 1, n(0), n(1)], tlm);
          tm = tlm.slice();
          break;
        case 'Tm':
          tlm = [n(0), n(1), n(2), n(3), n(4), n(5)];
          tm = tlm.slice();
          break;
        case 'T*':
          tlm = mul([1, 0, 0, 1, 0, -leading], tlm);
          tm = tlm.slice();
          break;
        case 'Tj':
        case "'":
        case '"': {
          if (op.op !== 'Tj') {
            tlm = mul([1, 0, 0, 1, 0, -leading], tlm);
            tm = tlm.slice();
          }
          const strTok = o[o.length - 1];
          const text = textOf(strTok);
          if (curBt !== null && text !== null) makeTextItem(text, op.idx);
          break;
        }
        case 'TJ': {
          const arr = o[0];
          if (curBt !== null && arr && arr.items) {
            const parts = arr.items.filter((t) => t.type === 'str').map((t) => String(t.value ?? ''));
            if (parts.length) makeTextItem(parts.join(''), op.idx);
          }
          break;
        }
        case 'Do': {
          const name = nameStr(o[0] && o[0].value);
          const xe = resourceEntry(ctx, res, 'XObject', name);
          const obj = xe && xe.obj;
          const subtype = obj && obj.dict ? nameStr(obj.dict.get(PDFName.of('Subtype'))) : '';
          const bytes = obj ? rawBytes(obj) : null;
          const sig = bytes
            ? `${bytes.length}:${hashStr(bytesToLatin1(bytes.subarray(0, 4096)))}`
            : refStr(xe && xe.raw) || name;

          let bx0 = 0;
          let by0 = 0;
          let bx1 = 1;
          let by1 = 1;
          if (subtype === 'Form' && obj && obj.dict) {
            const fbox = resolve(ctx, obj.dict.get(PDFName.of('BBox')));
            if (fbox && typeof fbox.asArray === 'function') {
              const vals = fbox.asArray().map((v: any) => numVal(ctx, v));
              if (vals.length === 4) {
                bx0 = vals[0];
                by0 = vals[1];
                bx1 = vals[2];
                by1 = vals[3];
              }
            }
          }
          const quad: Array<[number, number]> = [
            mapPoint(ctm, bx0, by0),
            mapPoint(ctm, bx1, by0),
            mapPoint(ctm, bx1, by1),
            mapPoint(ctm, bx0, by1),
          ];
          const bbox = bboxFromPoints(quad);
          const cx = ctm[4] + ((bx0 + bx1) / 2) * ctm[0] + ((by0 + by1) / 2) * ctm[2];
          const cy = ctm[5] + ((bx0 + bx1) / 2) * ctm[1] + ((by0 + by1) / 2) * ctm[3];
          const [nx, ny] = normPos(cx, cy);
          const area = Math.abs(det(ctm)) * Math.abs((bx1 - bx0) * (by1 - by0));

          addItem({
            kind: subtype === 'Form' ? 'form' : 'image',
            opIdx: op.idx,
            sig: `${subtype || 'x'}:${sig}`,
            ref: refStr(xe && xe.raw),
            nx,
            ny,
            bbox,
            quad,
            angle: (Math.atan2(ctm[1], ctm[0]) * 180) / Math.PI,
            size: Math.sqrt(area),
            cover: area / (box.w * box.h),
            lum: 0.5,
            alpha,
            invisible: false,
            ocg: currentOcg(),
            spanOps: [op.idx],
          });
          break;
        }
        case 'BDC':
        case 'BMC': {
          let ocRef = '';
          if (op.op === 'BDC' && o[0] && nameStr(o[0].value) === 'OC' && o[1] && o[1].type === 'name') {
            const pe = resourceEntry(ctx, res, 'Properties', nameStr(o[1].value));
            ocRef = pe ? refStr(pe.raw) : '';
          }
          mcOcStack.push(ocRef);
          const f: ContentFrame = {
            kind: 'mc',
            open: op.idx,
            close: -1,
            items: [],
            other: false,
            ocg: ocRef,
          };
          frames.push(f);
          openFrames.push(f);
          break;
        }
        case 'EMC': {
          mcOcStack.pop();
          for (let k = openFrames.length - 1; k >= 0; k--) {
            if (openFrames[k].kind === 'mc') {
              openFrames[k].close = op.idx;
              openFrames.splice(k, 1);
              break;
            }
          }
          break;
        }
        case 'INLINE_IMAGE':
        case 'sh':
          markOther();
          break;
        case 'm':
        case 'l':
        case 'c':
        case 'v':
        case 'y':
        case 're':
        case 'h': {
          pathIdx.push(op.idx);
          const P = (x: number, y: number) => {
            const p = mapPoint(ctm, x, y);
            pathNormPts.push(p);
            return `${Math.round(p[0] * 200)},${Math.round(p[1] * 200)}`;
          };
          if (op.op === 'm' || op.op === 'l') {
            pathGeom.push(`${op.op}${P(n(0), n(1))}`);
          } else if (op.op === 'c') {
            P(n(0), n(1));
            P(n(2), n(3));
            pathGeom.push(`c${P(n(4), n(5))}`);
          } else if (op.op === 'v' || op.op === 'y') {
            P(n(0), n(1));
            pathGeom.push(`${op.op}${P(n(2), n(3))}`);
          } else if (op.op === 're') {
            const p0 = P(n(0), n(1));
            P(n(0) + n(2), n(1) + n(3));
            pathGeom.push(`re${p0}${Math.round(n(2) * 100)}x${Math.round(n(3) * 100)}`);
          } else {
            pathGeom.push(op.op);
          }
          break;
        }
        case 'f':
        case 'F':
        case 'f*':
        case 'S':
        case 's':
        case 'B':
        case 'B*':
        case 'b':
        case 'b*':
        case 'n': {
          if (pathIdx.length) {
            const sig = hashStr(pathGeom.join('|'));
            const bbox = bboxFromPoints(pathNormPts);
            const nx = (bbox.nx0 + bbox.nx1) / 2;
            const ny = (bbox.ny0 + bbox.ny1) / 2;
            addItem({
              kind: 'path',
              opIdx: op.idx,
              sig,
              nx,
              ny,
              bbox,
              angle: 0,
              size: Math.max((bbox.nx1 - bbox.nx0) * box.w, (bbox.ny1 - bbox.ny0) * box.h),
              cover: (bbox.nx1 - bbox.nx0) * (bbox.ny1 - bbox.ny0),
              lum: fill.lum,
              alpha,
              invisible: op.op === 'n',
              ocg: currentOcg(),
              spanOps: [...pathIdx, op.idx],
            });
            pathIdx = [];
            pathGeom = [];
            pathNormPts = [];
          }
          break;
        }
        default:
          break;
      }
    }

    for (const b of btBlocks.values()) if (b.end < b.start) b.end = b.start;
    return { items, frames, btBlocks, ops };
  }

  function analyzeAnnotations(
    ctx: any,
    page: any,
    box: { x: number; y: number; w: number; h: number },
    pageIndex: number
  ): WatermarkItem[] {
    const annots = resolve(ctx, page.node.get(PDFName.of('Annots')));
    const out: WatermarkItem[] = [];
    if (!annots || !(annots instanceof PDFArray)) return out;
    annots.asArray().forEach((raw: any, k: number) => {
      const d = resolve(ctx, raw);
      if (!d || !(d instanceof PDFDict)) return;
      const subtype = nameStr(d.get(PDFName.of('Subtype')));
      if (subtype === 'Link' || subtype === 'Widget' || subtype === 'Popup') return;
      const cRaw = d.get(PDFName.of('Contents'));
      const contents = cRaw && typeof cRaw.decodeText === 'function' ? cRaw.decodeText() : '';
      const rectArr = resolve(ctx, d.get(PDFName.of('Rect')));
      let nx = 0.5;
      let ny = 0.5;
      let w = 0;
      let h = 0;
      let bbox: NormalizedBBox = { nx0: 0.4, ny0: 0.4, nx1: 0.6, ny1: 0.6 };
      if (rectArr && rectArr.asArray) {
        const r = rectArr.asArray().map((v: any) => numVal(ctx, v));
        if (r.length === 4) {
          const cx = (r[0] + r[2]) / 2;
          const cy = (r[1] + r[3]) / 2;
          nx = clamp01((cx - box.x) / box.w);
          ny = clamp01(1 - (cy - box.y) / box.h);
          w = Math.abs(r[2] - r[0]);
          h = Math.abs(r[3] - r[1]);
          const x0 = clamp01((Math.min(r[0], r[2]) - box.x) / box.w);
          const x1 = clamp01((Math.max(r[0], r[2]) - box.x) / box.w);
          const y0 = clamp01(1 - (Math.max(r[1], r[3]) - box.y) / box.h);
          const y1 = clamp01(1 - (Math.min(r[1], r[3]) - box.y) / box.h);
          bbox = { nx0: x0, ny0: y0, nx1: x1, ny1: y1 };
        }
      }
      out.push({
        kind: 'annot',
        id: `${pageIndex}:a${k}`,
        pageIndex,
        annotRef: refStr(raw),
        subtype,
        sample: contents,
        sig: hashStr(`${subtype}|${contents}`),
        nx,
        ny,
        bbox,
        angle: 0,
        size: Math.max(w, h),
        cover: (w * h) / (box.w * box.h),
        lum: 0.5,
        alpha: 1,
        invisible: false,
        ocg: '',
        spanOps: [],
      });
    });
    return out;
  }

  function clusterKey(it: WatermarkItem): string {
    const cx = cell(it.nx);
    const cy = cell(it.ny);
    const ang = Math.round(it.angle / 5) * 5;
    const sz = Math.round(it.size / 2) * 2;
    if (it.kind === 'annot') return `a|${it.subtype}|${it.sig}|${cx},${cy}`;
    if (it.kind === 'text') return `t|${it.sig}|${cx},${cy}|${ang}|${sz}`;
    if (it.kind === 'path') return `p|${it.sig}|${cx},${cy}`;
    return `${it.kind}|${it.sig}|${cx},${cy}|${ang}|${sz}`;
  }

  function scoreCluster(c: any, N: number): WatermarkCluster {
    const n = c.items.length;
    const pageCount = c.pages.size;
    const pageIndices = Array.from<number>(c.pages).sort((a, b) => a - b);
    const angle = c.sumAngle / n;
    const lum = c.sumLum / n;
    const alpha = c.sumAlpha / n;
    const size = c.sumSize / n;
    const cover = c.sumCover / n;
    const centralRatio = c.central / n;
    const bandRatio = c.band / n;
    const invisibleRatio = c.invisible / n;

    const ratio = pageCount / N;
    const repeat = clamp01((ratio - 0.25) / 0.65);
    const a = Math.abs(((angle % 90) + 90) % 90);
    const diagonal =
      c.kind === 'text' || c.kind === 'image' || c.kind === 'form' ? (a > 8 && a < 82 ? 1 : 0) : 0;
    const light = lum >= 0.6 || alpha < 0.75 ? 1 : 0;
    const large = size >= 18 || cover >= 0.15 ? 1 : 0;
    const central = centralRatio >= 0.6 ? 1 : 0;
    const score = clamp01(0.4 * repeat + 0.2 * diagonal + 0.15 * light + 0.15 * large + 0.1 * central);

    let category: WatermarkClusterCategory = 'ignore';
    let preselect = false;
    if (bandRatio >= 0.6 && ratio >= 0.5) category = 'header-footer';
    else if (invisibleRatio >= 0.6) category = 'hidden-text';
    else if (score >= 0.6 && ratio >= 0.5) {
      category = 'watermark';
      preselect = true;
    } else if (score >= 0.4 && ratio >= 0.3) {
      category = 'repeated';
    }

    return {
      key: c.key,
      kind: c.kind,
      sample: c.sample,
      pages: c.pages,
      pageIndices,
      pageCount,
      items: c.items,
      angle,
      lum,
      alpha,
      size,
      cover,
      centralRatio,
      bandRatio,
      invisibleRatio,
      ratio,
      score,
      category,
      preselect,
      features: { repeat, diagonal, light, large, central },
    };
  }

  function buildClusters(all: WatermarkItem[], N: number): WatermarkCluster[] {
    const map = new Map<string, any>();
    for (const it of all) {
      const key = clusterKey(it);
      let c = map.get(key);
      if (!c) {
        c = {
          key,
          kind: it.kind,
          sample: it.sample || it.subtype || it.kind,
          items: [],
          pages: new Set<number>(),
          sumAngle: 0,
          sumLum: 0,
          sumAlpha: 0,
          sumSize: 0,
          sumCover: 0,
          central: 0,
          band: 0,
          invisible: 0,
        };
        map.set(key, c);
      }
      c.items.push(it.id);
      c.pages.add(it.pageIndex);
      c.sumAngle += it.angle;
      c.sumLum += it.lum;
      c.sumAlpha += it.alpha;
      c.sumSize += it.size;
      c.sumCover += it.cover;
      if (Math.abs(it.nx - 0.5) < 0.3 && Math.abs(it.ny - 0.5) < 0.3) c.central++;
      if (it.ny < 0.08 || it.ny > 0.92) c.band++;
      if (it.invisible) c.invisible++;
    }
    const out: WatermarkCluster[] = [];
    for (const c of map.values()) {
      if (c.pages.size < 2) continue;
      out.push(scoreCluster(c, N));
    }
    out.sort((a, b) => b.score - a.score || b.pages.size - a.pages.size);
    return out;
  }

  function buildLayers(
    all: WatermarkItem[],
    N: number,
    layerNames: Map<string, string>
  ): WatermarkLayer[] {
    const map = new Map<string, { ocgRef: string; name: string; items: string[]; pages: Set<number> }>();
    for (const it of all) {
      if (!it.ocg) continue;
      let l = map.get(it.ocg);
      if (!l) {
        l = {
          ocgRef: it.ocg,
          name: layerNames.get(it.ocg) || it.ocg,
          items: [],
          pages: new Set<number>(),
        };
        map.set(it.ocg, l);
      }
      l.items.push(it.id);
      l.pages.add(it.pageIndex);
    }
    const out: WatermarkLayer[] = [];
    for (const l of map.values()) {
      const pageCount = l.pages.size;
      const ratio = pageCount / N;
      const preselect = pageCount >= 2 && ratio >= 0.5;
      out.push({
        ...l,
        pageIndices: Array.from(l.pages).sort((a, b) => a - b),
        pageCount,
        ratio,
        category: preselect ? 'watermark-layer' : 'layer',
        preselect,
      });
    }
    out.sort((a, b) => b.pageCount - a.pageCount);
    return out;
  }

  function analyzeDocument(doc: any): WatermarkAnalysisResult {
    const ctx = doc.context;
    const pages = doc.getPages();
    const perPage: WatermarkPageAnalysis[] = [];
    pages.forEach((page: any, pageIndex: number) => {
      const box = pageBox(page);
      const s = pageContentString(ctx, page.node);
      const ops = parseOps(s);
      const interp = interpretPage(ctx, page.node, ops, box, pageIndex);
      const annots = analyzeAnnotations(ctx, page, box, pageIndex);
      perPage.push({ page, pageIndex, box, s, ...interp, annots });
    });

    const layerNames = new Map<string, string>();
    const ocp = resolve(ctx, doc.catalog.get(PDFName.of('OCProperties')));
    if (ocp && ocp instanceof PDFDict) {
      const ocgs = resolve(ctx, ocp.get(PDFName.of('OCGs')));
      if (ocgs && ocgs.asArray) {
        for (const raw of ocgs.asArray()) {
          const g = resolve(ctx, raw);
          const nm = g && g.get ? g.get(PDFName.of('Name')) : null;
          layerNames.set(refStr(raw), nm && nm.decodeText ? nm.decodeText() : refStr(raw));
        }
      }
    }

    const N = pages.length;
    const all: WatermarkItem[] = [];
    const itemMap = new Map<string, WatermarkItem>();
    for (const pa of perPage) {
      for (const it of pa.items) {
        all.push(it);
        itemMap.set(it.id, it);
      }
      for (const an of pa.annots) {
        all.push(an);
        itemMap.set(an.id, an);
      }
    }

    const clusters = buildClusters(all, N);
    const layers = buildLayers(all, N, layerNames);
    return { N, perPage, all, itemMap, clusters, layers, layerNames };
  }

  function contentDeletions(pa: WatermarkPageAnalysis, removeIds: string[]): Array<[number, number]> {
    const removeSet = new Set(removeIds);
    const ops = pa.ops;
    const itemByOp = new Map<number, WatermarkItem>();
    for (const it of pa.items) if (it.opIdx !== undefined) itemByOp.set(it.opIdx, it);
    const spans: Array<[number, number]> = [];

    const btDone = new Set<number>();
    for (const it of pa.items) {
      if (!removeSet.has(it.id) || it.kind !== 'text') continue;
      const bt = it.bt;
      const block = bt !== null && bt !== undefined ? pa.btBlocks.get(bt) : null;
      if (block && !btDone.has(bt!)) {
        const allRemoved = block.shows.every((opIdx) => {
          const sib = itemByOp.get(opIdx);
          return sib && removeSet.has(sib.id);
        });
        if (allRemoved) {
          btDone.add(bt!);
          spans.push([ops[block.start].start, ops[block.end].end]);
          continue;
        }
      }
      for (const oi of it.spanOps) spans.push([ops[oi].start, ops[oi].end]);
    }

    for (const it of pa.items) {
      if (!removeSet.has(it.id) || it.kind === 'text') continue;
      for (const oi of it.spanOps) spans.push([ops[oi].start, ops[oi].end]);
    }

    for (const f of pa.frames) {
      if (f.close < 0 || f.other || f.items.length === 0) continue;
      if (f.items.every((id) => removeSet.has(id))) {
        spans.push([ops[f.open].start, ops[f.close].end]);
      }
    }
    return mergeSpans(spans);
  }

  function hideLayers(doc: any, ocgRefs: string[]): number {
    const ctx = doc.context;
    const ocp = resolve(ctx, doc.catalog.get(PDFName.of('OCProperties')));
    if (!ocp || !(ocp instanceof PDFDict)) return 0;
    const d = resolve(ctx, ocp.get(PDFName.of('D')));
    if (!d || !(d instanceof PDFDict)) return 0;
    let off = resolve(ctx, d.get(PDFName.of('OFF')));
    if (!off || !(off instanceof PDFArray)) {
      off = ctx.obj([]);
      d.set(PDFName.of('OFF'), off);
    }
    const present = new Set(off.asArray().map((r: any) => refStr(r)));
    let added = 0;
    for (const want of ocgRefs) {
      if (present.has(want)) continue;
      const ocgs = resolve(ctx, ocp.get(PDFName.of('OCGs')));
      const found = ocgs && ocgs.asArray ? ocgs.asArray().find((r: any) => refStr(r) === want) : null;
      if (found) {
        off.push(found);
        added++;
      }
    }
    return added;
  }

  function applyRemoval(
    doc: any,
    analysis: WatermarkAnalysisResult,
    { itemIds = [], layerRefs = [] }: WatermarkRemovalSelection = {}
  ): WatermarkRemovalReport {
    const ctx = doc.context;
    const chosen = new Set(itemIds);
    const report: WatermarkRemovalReport = {
      pagesChanged: 0,
      contentBytesBefore: 0,
      contentBytesAfter: 0,
      annotsRemoved: 0,
      layersHidden: 0,
    };

    for (const pa of analysis.perPage) {
      const removeIds = pa.items.filter((it) => chosen.has(it.id)).map((it) => it.id);
      const annotRefs = new Set(pa.annots.filter((an) => chosen.has(an.id)).map((an) => an.annotRef));

      if (removeIds.length) {
        const spans = contentDeletions(pa, removeIds);
        if (spans.length) {
          const newStr = rebuildStream(pa.s, spans);
          report.contentBytesBefore += pa.s.length;
          report.contentBytesAfter += newStr.length;
          const stream = ctx.flateStream(latin1ToBytes(newStr));
          const ref = ctx.register(stream);
          pa.page.node.set(PDFName.of('Contents'), ref);
          report.pagesChanged++;
        }
      }

      if (annotRefs.size) {
        const arr = resolve(ctx, pa.page.node.get(PDFName.of('Annots')));
        if (arr && arr instanceof PDFArray) {
          for (let k = arr.size() - 1; k >= 0; k--) {
            if (annotRefs.has(refStr(arr.get(k)))) {
              arr.remove(k);
              report.annotsRemoved++;
            }
          }
        }
      }
    }

    if (layerRefs.length) report.layersHidden = hideLayers(doc, layerRefs);
    return report;
  }

  function remainingWatermarks(analysis: WatermarkAnalysisResult): number {
    return (
      analysis.clusters.filter((c) => c.category === 'watermark').length +
      analysis.layers.filter((l) => l.preselect).length
    );
  }

  return {
    analyzeDocument,
    applyRemoval,
    hideLayers,
    remainingWatermarks,
    parseOps,
  };
}

export async function analyzePdfWatermarks(srcBytes: Uint8Array): Promise<{
  doc: any;
  analysis: WatermarkAnalysisResult;
}> {
  const PDFLib = await ensurePdfLibLoaded();
  const doc = await PDFLib.PDFDocument.load(srcBytes.slice(0), { ignoreEncryption: false });
  const engine = createWatermarkEngine(PDFLib);
  const analysis = engine.analyzeDocument(doc);
  return { doc, analysis };
}

export async function removePdfWatermarks(
  doc: any,
  analysis: WatermarkAnalysisResult,
  selection: WatermarkRemovalSelection
): Promise<{
  outBytes: Uint8Array;
  report: WatermarkRemovalReport;
  remainingCount: number;
}> {
  const PDFLib = await ensurePdfLibLoaded();
  const engine = createWatermarkEngine(PDFLib);
  const report = engine.applyRemoval(doc, analysis, selection);
  const outBytes = new Uint8Array(await doc.save({ useObjectStreams: true }));

  const verifyDoc = await PDFLib.PDFDocument.load(outBytes.slice(0), { ignoreEncryption: false });
  const verifyAnalysis = engine.analyzeDocument(verifyDoc);
  const remainingCount = engine.remainingWatermarks(verifyAnalysis);

  return { outBytes, report, remainingCount };
}
