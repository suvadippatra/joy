import { PdfInspectInfo, PdfOutputArtifact } from '../types/pdfTools';
import { unlockDefaultWatermark, getUnlockedWatermarkDataUrl } from './watermarkVault';

declare global {
  interface Window {
    PDFLib?: any;
    pdfjsLib?: any;
  }
}

const MM_TO_PT = 2.8346456693;
const PT_TO_MM = 1 / MM_TO_PT;

const loadedScripts = new Map<string, Promise<void>>();

function loadLocalScript(relPath: string): Promise<void> {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanRel = relPath.startsWith('/') ? relPath.slice(1) : relPath;
  const fullSrc = `${normalizedBase}${cleanRel}`;

  const existing = loadedScripts.get(fullSrc);
  if (existing) return existing;

  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = fullSrc;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loadedScripts.delete(fullSrc);
      reject(new Error(`Failed to load offline library: ${fullSrc}`));
    };
    document.head.appendChild(script);
  });

  loadedScripts.set(fullSrc, promise);
  return promise;
}

export async function ensurePdfLibLoaded(): Promise<any> {
  if (!window.PDFLib) {
    await loadLocalScript('libs/pdf-lib.min.js');
  }
  if (!window.PDFLib) {
    throw new Error('PDFLib engine failed to initialize');
  }
  return window.PDFLib;
}

export async function ensurePdfJsLoaded(): Promise<any> {
  if (!window.pdfjsLib) {
    await loadLocalScript('libs/pdf.min.js');
  }
  if (!window.pdfjsLib) {
    throw new Error('PDF.js engine failed to initialize');
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = `${normalizedBase}libs/pdf.worker.min.js`;
  return window.pdfjsLib;
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

export function parsePageRangeString(rangeStr: string, totalPages: number): number[] {
  const trimmed = (rangeStr || '').trim();
  if (!trimmed || trimmed.toLowerCase() === 'all') {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  const indices: number[] = [];
  const seen = new Set<number>();
  const parts = trimmed.split(',');
  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part) continue;
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const a = parseInt(rangeMatch[1], 10);
      const b = parseInt(rangeMatch[2], 10);
      const start = Math.max(1, Math.min(a, b));
      const end = Math.min(totalPages, Math.max(a, b));
      for (let p = start; p <= end; p++) {
        const idx = p - 1;
        if (!seen.has(idx)) {
          seen.add(idx);
          indices.push(idx);
        }
      }
    } else if (/^\d+$/.test(part)) {
      const p = parseInt(part, 10);
      if (p >= 1 && p <= totalPages) {
        const idx = p - 1;
        if (!seen.has(idx)) {
          seen.add(idx);
          indices.push(idx);
        }
      }
    }
  }
  return indices;
}

export function hexToRgbNormalized(hex: string): { r: number; g: number; b: number } {
  const clean = (hex || '#000000').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return {
    r: ((num >> 16) & 255) / 255,
    g: ((num >> 8) & 255) / 255,
    b: (num & 255) / 255,
  };
}

export async function inspectPdfBytes(bytes: Uint8Array): Promise<PdfInspectInfo> {
  const PDFLib = await ensurePdfLibLoaded();
  try {
    const doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
    const pageCount = doc.getPageCount();
    let widthMm = 210;
    let heightMm = 297;
    if (pageCount > 0) {
      const firstPage = doc.getPage(0);
      const { width, height } = firstPage.getSize();
      widthMm = Math.round(width * PT_TO_MM);
      heightMm = Math.round(height * PT_TO_MM);
    }
    return {
      pageCount,
      widthMm,
      heightMm,
      title: doc.getTitle() || '',
      author: doc.getAuthor() || '',
      creator: doc.getCreator() || '',
      encrypted: Boolean((doc as any).isEncrypted),
    };
  } catch {
    return {
      pageCount: 0,
      widthMm: 210,
      heightMm: 297,
      title: '',
      author: '',
      creator: '',
      encrypted: true,
    };
  }
}

export async function renderPdfPagePreview(
  bytes: Uint8Array,
  pageNumber: number = 1,
  scale: number = 1.2,
  invertColors: boolean = false
): Promise<{ dataUrl: string; width: number; height: number; totalPages: number }> {
  const pdfjsLib = await ensurePdfJsLoaded();
  const pdf = await pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;
  const clampedPage = Math.max(1, Math.min(pageNumber, pdf.numPages));
  const page = await pdf.getPage(clampedPage);
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  await page.render({ canvasContext: ctx, viewport }).promise;

  if (invertColors) {
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 255 - data[i];
      data[i + 1] = 255 - data[i + 1];
      data[i + 2] = 255 - data[i + 2];
    }
    ctx.putImageData(imgData, 0, 0);
  }

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: canvas.width,
    height: canvas.height,
    totalPages: pdf.numPages,
  };
}

// ============================================================================
// 1. BOOKLET IMPOSITION (4n Saddle-Stitch Signature Imposition)
// ============================================================================
export interface BookletOptions {
  sheetsPerSignature: number;
  spineGapMm: number;
  outerMarginMm: number;
  drawGuides: boolean;
  includeStep1And2: boolean;
  baseName: string;
}

function bkBindSeq(pages: Array<number | null>, sigs: number): Array<number | null> {
  const cap = sigs * 4;
  const out: Array<number | null> = [];
  for (let i = 0; i < pages.length; i += cap) {
    const g = pages.slice(i, i + cap);
    let l = 0;
    let r = g.length - 1;
    while (l < r) {
      out.push(g[r], g[l]);
      l++;
      r--;
      if (l < r) {
        out.push(g[l], g[r]);
        l++;
        r--;
      }
    }
  }
  return out;
}

function bkPad(n: number, sigs: number): { front: number; back: number } {
  const cap = sigs * 4;
  const need = (cap - (n % cap)) % cap;
  return { front: Math.floor(need / 2), back: Math.ceil(need / 2) };
}

export async function runBookletImposition(
  srcBytes: Uint8Array,
  opts: BookletOptions
): Promise<{ artifacts: PdfOutputArtifact[]; summary: string }> {
  const PDFLib = await ensurePdfLibLoaded();
  const { PDFDocument, StandardFonts, rgb } = PDFLib;

  const sigs = Math.max(1, Math.min(20, opts.sheetsPerSignature || 1));
  const gapMm = Math.max(0, opts.spineGapMm ?? 4);
  const outMm = Math.max(0, opts.outerMarginMm ?? 5);
  const cleanName = (opts.baseName || 'document').replace(/\.pdf$/i, '');

  const subWidthMm = (277 - gapMm - 2 * outMm) / 2;
  const subHeightMm = 190;
  const targetW = subWidthMm * MM_TO_PT;
  const targetH = subHeightMm * MM_TO_PT;

  const srcDoc = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
  const totalSrcPages = srcDoc.getPageCount();
  if (totalSrcPages === 0) throw new Error('Source PDF has 0 pages');

  // Step 1: Resize all source pages to sub-page dimensions
  const step1Doc = await PDFDocument.create();
  const allIndices = Array.from({ length: totalSrcPages }, (_, i) => i);
  const embeddedStep1 = await step1Doc.embedPdf(srcDoc, allIndices);
  for (const emb of embeddedStep1) {
    const page = step1Doc.addPage([targetW, targetH]);
    const scale = Math.min(targetW / emb.width, targetH / emb.height);
    const dw = emb.width * scale;
    const dh = emb.height * scale;
    page.drawPage(emb, {
      x: (targetW - dw) / 2,
      y: (targetH - dh) / 2,
      width: dw,
      height: dh,
    });
  }
  const step1Bytes = new Uint8Array(await step1Doc.save({ useObjectStreams: true }));

  // Step 2: Pad to multiple of 4*sigs and reorder into saddle-stitch sequence
  const step1Reloaded = await PDFDocument.load(step1Bytes);
  const { front, back } = bkPad(totalSrcPages, sigs);
  const working: Array<number | null> = [
    ...Array(front).fill(null),
    ...Array.from({ length: totalSrcPages }, (_, i) => i),
    ...Array(back).fill(null),
  ];
  const imposedSeq = bkBindSeq(working, sigs);

  const step2Doc = await PDFDocument.create();
  const validIndices = imposedSeq.filter((x): x is number => x !== null);
  const embeddedForStep2 =
    validIndices.length > 0 ? await step2Doc.embedPdf(step1Reloaded, validIndices) : [];
  const embMap = new Map<number, any>();
  validIndices.forEach((origIdx, idx) => embMap.set(origIdx, embeddedForStep2[idx]));

  for (const idx of imposedSeq) {
    const page = step2Doc.addPage([targetW, targetH]);
    if (idx !== null && embMap.has(idx)) {
      page.drawPage(embMap.get(idx), { x: 0, y: 0, width: targetW, height: targetH });
    }
  }
  const step2Bytes = new Uint8Array(await step2Doc.save({ useObjectStreams: true }));

  // Step 3: Place pairs side-by-side onto A4 Landscape (297 x 210 mm)
  const step2Reloaded = await PDFDocument.load(step2Bytes);
  const step2Count = step2Reloaded.getPageCount();
  const step3Doc = await PDFDocument.create();
  const font = await step3Doc.embedFont(StandardFonts.Helvetica);

  const PW = 297 * MM_TO_PT;
  const PH = 210 * MM_TO_PT;
  const ML = 10 * MM_TO_PT;
  const MR = 10 * MM_TO_PT;
  const MT = 10 * MM_TO_PT;
  const MB = 10 * MM_TO_PT;
  const GAP = gapMm * MM_TO_PT;
  const OUT = outMm * MM_TO_PT;

  const availW = PW - ML - MR - 2 * OUT - GAP;
  const availH = PH - MT - MB;
  const cellW = availW / 2;
  const cellH = availH;
  const leftX = ML + OUT;
  const rightX = ML + OUT + cellW + GAP;
  const centerX = ML + OUT + cellW + GAP / 2;

  const step2AllIdx = Array.from({ length: step2Count }, (_, i) => i);
  const embeddedStep3 = await step3Doc.embedPdf(step2Reloaded, step2AllIdx);
  const totalSheets = Math.ceil(step2Count / 4);

  for (let i = 0; i < step2Count; i += 2) {
    const sheetPage = step3Doc.addPage([PW, PH]);
    const placeCell = (emb: any, cx: number) => {
      const s = Math.min(cellW / emb.width, cellH / emb.height);
      const dw = emb.width * s;
      const dh = emb.height * s;
      sheetPage.drawPage(emb, {
        x: cx + (cellW - dw) / 2,
        y: MB + (cellH - dh) / 2,
        width: dw,
        height: dh,
      });
    };

    placeCell(embeddedStep3[i], leftX);
    if (i + 1 < step2Count) {
      placeCell(embeddedStep3[i + 1], rightX);
    }

    if (opts.drawGuides) {
      const dashLen = 3 * MM_TO_PT;
      const gapLen = 3 * MM_TO_PT;
      for (let y = MB; y < PH - MT; y += dashLen + gapLen) {
        sheetPage.drawLine({
          start: { x: centerX, y },
          end: { x: centerX, y: Math.min(y + dashLen, PH - MT) },
          thickness: 0.4,
          color: rgb(0.65, 0.65, 0.65),
        });
      }
      const pairIdx = i / 2;
      if (pairIdx % 2 === 0) {
        const sheetNum = Math.floor(pairIdx / 2) + 1;
        const sigNum = Math.floor((sheetNum - 1) / sigs) + 1;
        const label = `Sig. ${sigNum}  •  Sheet ${sheetNum} of ${totalSheets}`;
        const fontSize = 6.5;
        const lw = font.widthOfTextAtSize(label, fontSize);
        sheetPage.drawText(label, {
          x: centerX - lw / 2,
          y: PH - MT + 2.5 * MM_TO_PT,
          size: fontSize,
          font,
          color: rgb(0.45, 0.45, 0.45),
        });
      }
    }
  }

  const step3Bytes = new Uint8Array(await step3Doc.save({ useObjectStreams: true }));
  const artifacts: PdfOutputArtifact[] = [
    {
      id: `bk-step3-${Date.now()}`,
      filename: `${cleanName}_booklet_A4_2up.pdf`,
      label: 'Step 3 · Printable Booklet (A4 Landscape 2-up)',
      mimeType: 'application/pdf',
      bytes: step3Bytes,
      sizeBytes: step3Bytes.byteLength,
      pageCount: step3Doc.getPageCount(),
      metaBadge: `${totalSheets} physical sheets`,
    },
  ];

  if (opts.includeStep1And2) {
    artifacts.push(
      {
        id: `bk-step2-${Date.now()}`,
        filename: `${cleanName}_step2_imposed.pdf`,
        label: 'Step 2 · Imposed Page Sequence',
        mimeType: 'application/pdf',
        bytes: step2Bytes,
        sizeBytes: step2Bytes.byteLength,
        pageCount: step2Count,
        metaBadge: `${front + back} blank pad`,
      },
      {
        id: `bk-step1-${Date.now()}`,
        filename: `${cleanName}_step1_resized.pdf`,
        label: 'Step 1 · Resized Sub-Pages',
        mimeType: 'application/pdf',
        bytes: step1Bytes,
        sizeBytes: step1Bytes.byteLength,
        pageCount: totalSrcPages,
        metaBadge: `${subWidthMm.toFixed(1)}×190 mm`,
      }
    );
  }

  return {
    artifacts,
    summary: `${totalSrcPages} pages → ${step2Count} imposed (${front} front + ${back} back blanks) → ${step3Doc.getPageCount()} sides (${totalSheets} sheets)`,
  };
}

// ============================================================================
// 2. PDF MERGE
// ============================================================================
export async function runPdfMerge(
  files: Array<{ name: string; bytes: Uint8Array }>,
  outputFilename: string = 'merged_document.pdf'
): Promise<PdfOutputArtifact> {
  if (files.length < 2) throw new Error('Add at least 2 PDF files to merge');
  const PDFLib = await ensurePdfLibLoaded();
  const { PDFDocument } = PDFLib;

  const outDoc = await PDFDocument.create();
  for (const file of files) {
    const src = await PDFDocument.load(file.bytes, { ignoreEncryption: true });
    const copied = await outDoc.copyPages(src, src.getPageIndices());
    copied.forEach((p: any) => outDoc.addPage(p));
  }

  const mergedBytes = new Uint8Array(
    await outDoc.save({ useObjectStreams: true, addDefaultPage: false })
  );
  const cleanOut = outputFilename.endsWith('.pdf') ? outputFilename : `${outputFilename}.pdf`;

  return {
    id: `merge-${Date.now()}`,
    filename: cleanOut,
    label: `Merged PDF (${files.length} files)`,
    mimeType: 'application/pdf',
    bytes: mergedBytes,
    sizeBytes: mergedBytes.byteLength,
    pageCount: outDoc.getPageCount(),
    metaBadge: `${outDoc.getPageCount()} pages`,
  };
}

// ============================================================================
// 3. PDF SPLIT
// ============================================================================
export async function runPdfSplit(
  srcBytes: Uint8Array,
  mode: 'ranges' | 'interval' | 'extract',
  param: string,
  baseName: string = 'document'
): Promise<PdfOutputArtifact[]> {
  const PDFLib = await ensurePdfLibLoaded();
  const { PDFDocument } = PDFLib;

  const src = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
  const total = src.getPageCount();
  if (total === 0) throw new Error('PDF has 0 pages');
  const cleanBase = baseName.replace(/\.pdf$/i, '');

  const groups: Array<{ indices: number[]; suffix: string; label: string }> = [];

  if (mode === 'ranges') {
    const tokens = (param || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) throw new Error('Enter at least one range (e.g. 1-3, 4-6)');
    for (const token of tokens) {
      const indices = parsePageRangeString(token, total);
      if (indices.length > 0) {
        const safeToken = token.replace(/\s+/g, '');
        groups.push({
          indices,
          suffix: `p${safeToken}`,
          label: `Pages ${token} (${indices.length}p)`,
        });
      }
    }
  } else if (mode === 'interval') {
    const step = Math.max(1, parseInt(param, 10) || 1);
    for (let i = 0; i < total; i += step) {
      const end = Math.min(i + step, total);
      const indices = Array.from({ length: end - i }, (_, k) => i + k);
      groups.push({
        indices,
        suffix: `p${i + 1}-${end}`,
        label: `Pages ${i + 1}–${end} (${indices.length}p)`,
      });
    }
  } else {
    const indices = parsePageRangeString(param, total);
    if (indices.length === 0) throw new Error('No valid pages matched the selection');
    groups.push({
      indices,
      suffix: 'extracted',
      label: `Extracted Selection (${indices.length} pages)`,
    });
  }

  if (groups.length === 0) throw new Error('No valid page ranges found');

  const outputs: PdfOutputArtifact[] = [];
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    const doc = await PDFDocument.create();
    const pages = await doc.copyPages(src, g.indices);
    pages.forEach((p: any) => doc.addPage(p));
    const bytes = new Uint8Array(await doc.save({ useObjectStreams: true }));
    outputs.push({
      id: `split-${Date.now()}-${i}`,
      filename: `${cleanBase}_${g.suffix}.pdf`,
      label: g.label,
      mimeType: 'application/pdf',
      bytes,
      sizeBytes: bytes.byteLength,
      pageCount: g.indices.length,
      metaBadge: `${g.indices.length}p`,
    });
  }

  return outputs;
}

// ============================================================================
// 4. PDF COMPRESS
// ============================================================================
export async function runPdfCompress(
  srcBytes: Uint8Array,
  stripMetadata: boolean,
  baseName: string = 'document'
): Promise<{ artifact: PdfOutputArtifact; originalSize: number; savedPercent: number }> {
  const PDFLib = await ensurePdfLibLoaded();
  const { PDFDocument } = PDFLib;

  const src = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
  const outDoc = await PDFDocument.create();
  const pages = await outDoc.copyPages(src, src.getPageIndices());
  pages.forEach((p: any) => outDoc.addPage(p));

  if (!stripMetadata) {
    const title = src.getTitle();
    const author = src.getAuthor();
    if (title) outDoc.setTitle(title);
    if (author) outDoc.setAuthor(author);
  }

  const compressedBytes = new Uint8Array(
    await outDoc.save({ useObjectStreams: true, addDefaultPage: false })
  );

  const originalSize = srcBytes.byteLength;
  const newSize = compressedBytes.byteLength;
  const savedPercent =
    originalSize > 0 ? Math.round(((originalSize - newSize) / originalSize) * 1000) / 10 : 0;
  const cleanBase = baseName.replace(/\.pdf$/i, '');

  return {
    originalSize,
    savedPercent,
    artifact: {
      id: `compress-${Date.now()}`,
      filename: `${cleanBase}_compressed.pdf`,
      label: 'Optimized Object-Stream PDF',
      mimeType: 'application/pdf',
      bytes: compressedBytes,
      sizeBytes: newSize,
      pageCount: outDoc.getPageCount(),
      metaBadge:
        savedPercent > 0 ? `-${savedPercent}% smaller` : `${formatByteSize(newSize)}`,
    },
  };
}

// ============================================================================
// 5. N-UP SHEET LAYOUT
// ============================================================================
export interface NupOptions {
  cols: number;
  rows: number;
  paperSize: 'A4' | 'Letter';
  orientation: 'landscape' | 'portrait';
  marginMm: number;
  gapMm: number;
  drawCellBorders: boolean;
  baseName: string;
}

export async function runPdfNup(
  srcBytes: Uint8Array,
  opts: NupOptions
): Promise<PdfOutputArtifact> {
  const PDFLib = await ensurePdfLibLoaded();
  const { PDFDocument, rgb } = PDFLib;

  const src = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
  const total = src.getPageCount();
  if (total === 0) throw new Error('Source PDF has 0 pages');

  const cols = Math.max(1, Math.min(6, opts.cols || 2));
  const rows = Math.max(1, Math.min(6, opts.rows || 1));
  const perSheet = cols * rows;

  const baseDims =
    opts.paperSize === 'Letter' ? [612, 792] : [595.28, 841.89];
  const [PW, PH] =
    opts.orientation === 'landscape'
      ? [Math.max(baseDims[0], baseDims[1]), Math.min(baseDims[0], baseDims[1])]
      : [Math.min(baseDims[0], baseDims[1]), Math.max(baseDims[0], baseDims[1])];

  const marginPt = Math.max(0, opts.marginMm) * MM_TO_PT;
  const gapPt = Math.max(0, opts.gapMm) * MM_TO_PT;

  const cellW = (PW - 2 * marginPt - (cols - 1) * gapPt) / cols;
  const cellH = (PH - 2 * marginPt - (rows - 1) * gapPt) / rows;

  const outDoc = await PDFDocument.create();
  const allIndices = Array.from({ length: total }, (_, i) => i);
  const embeddedPages = await outDoc.embedPdf(src, allIndices);

  for (let i = 0; i < total; i += perSheet) {
    const sheet = outDoc.addPage([PW, PH]);
    const chunk = embeddedPages.slice(i, i + perSheet);

    chunk.forEach((emb: any, j: number) => {
      const col = j % cols;
      const row = Math.floor(j / cols);
      const cellX = marginPt + col * (cellW + gapPt);
      const cellY = PH - marginPt - (row + 1) * cellH - row * gapPt;

      const scale = Math.min(cellW / emb.width, cellH / emb.height);
      const dw = emb.width * scale;
      const dh = emb.height * scale;

      sheet.drawPage(emb, {
        x: cellX + (cellW - dw) / 2,
        y: cellY + (cellH - dh) / 2,
        width: dw,
        height: dh,
      });

      if (opts.drawCellBorders) {
        sheet.drawRectangle({
          x: cellX,
          y: cellY,
          width: cellW,
          height: cellH,
          borderColor: rgb(0.78, 0.78, 0.78),
          borderWidth: 0.4,
        });
      }
    });
  }

  const outBytes = new Uint8Array(await outDoc.save({ useObjectStreams: true }));
  const cleanBase = (opts.baseName || 'document').replace(/\.pdf$/i, '');

  return {
    id: `nup-${Date.now()}`,
    filename: `${cleanBase}_${cols}x${rows}up.pdf`,
    label: `${cols}×${rows} N-up Sheet Layout (${outDoc.getPageCount()} sheets)`,
    mimeType: 'application/pdf',
    bytes: outBytes,
    sizeBytes: outBytes.byteLength,
    pageCount: outDoc.getPageCount(),
    metaBadge: `${perSheet}-up · ${outDoc.getPageCount()}p`,
  };
}

// ============================================================================
// 6. REARRANGE PAGES
// ============================================================================
export async function runPdfRearrange(
  srcBytes: Uint8Array,
  zeroBasedOrder: number[],
  baseName: string = 'document'
): Promise<PdfOutputArtifact> {
  if (zeroBasedOrder.length === 0) throw new Error('At least 1 page must remain in the document');
  const PDFLib = await ensurePdfLibLoaded();
  const { PDFDocument } = PDFLib;

  const src = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(src, zeroBasedOrder);
  copied.forEach((p: any) => outDoc.addPage(p));

  const outBytes = new Uint8Array(await outDoc.save({ useObjectStreams: true }));
  const cleanBase = baseName.replace(/\.pdf$/i, '');

  return {
    id: `rearrange-${Date.now()}`,
    filename: `${cleanBase}_rearranged.pdf`,
    label: `Rearranged PDF (${zeroBasedOrder.length} pages)`,
    mimeType: 'application/pdf',
    bytes: outBytes,
    sizeBytes: outBytes.byteLength,
    pageCount: zeroBasedOrder.length,
    metaBadge: `${zeroBasedOrder.length} pages`,
  };
}

// ============================================================================
// 7. PDF TO IMAGE (72 / 150 / 300 DPI)
// ============================================================================
export interface PdfToImageOptions {
  dpi: 72 | 150 | 300;
  format: 'png' | 'jpeg';
  pageRange: string;
  baseName: string;
}

export async function runPdfToImages(
  srcBytes: Uint8Array,
  opts: PdfToImageOptions,
  onProgress?: (done: number, total: number) => void
): Promise<PdfOutputArtifact[]> {
  const pdfjsLib = await ensurePdfJsLoaded();
  const pdf = await pdfjsLib.getDocument({ data: srcBytes.slice(0) }).promise;
  const total = pdf.numPages;
  const indices = parsePageRangeString(opts.pageRange, total);
  if (indices.length === 0) throw new Error('No valid pages matched the page range');

  const scale = (opts.dpi || 150) / 72;
  const mimeType = opts.format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const ext = opts.format === 'jpeg' ? 'jpg' : 'png';
  const cleanBase = (opts.baseName || 'page').replace(/\.pdf$/i, '');

  const artifacts: PdfOutputArtifact[] = [];
  for (let i = 0; i < indices.length; i++) {
    const pageNum = indices[i] + 1;
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable');

    if (opts.format === 'jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    await page.render({ canvasContext: ctx, viewport }).promise;
    const dataUrl = canvas.toDataURL(mimeType, opts.format === 'jpeg' ? 0.92 : undefined);
    const approxBytes = Math.round((dataUrl.length * 3) / 4);

    artifacts.push({
      id: `img-${Date.now()}-${pageNum}`,
      filename: `${cleanBase}_p${String(pageNum).padStart(2, '0')}_${opts.dpi}dpi.${ext}`,
      label: `Page ${pageNum} (${canvas.width}×${canvas.height} px)`,
      mimeType,
      dataUrl,
      sizeBytes: approxBytes,
      metaBadge: `${opts.dpi} DPI ${ext.toUpperCase()}`,
    });

    if (onProgress) onProgress(i + 1, indices.length);
  }

  return artifacts;
}

// ============================================================================
// 8. ADD WATERMARK (Text / Custom Image / Default Encrypted Vault Logo)
// ============================================================================
export interface AddWatermarkOptions {
  mode: 'text' | 'image' | 'vault';
  text: string;
  fontSize: number;
  textColorHex: string;
  imageBytes?: Uint8Array;
  imageMime?: 'image/png' | 'image/jpeg';
  vaultPassword?: string;
  vaultTintHex?: string;
  scalePercent: number;
  opacity: number;
  rotationDeg: number;
  posXPercent: number;
  posYPercent: number;
  pageRange: string;
  baseName: string;
}

async function rasterizeSvgDataUrlToPngBytes(
  svgDataUrl: string,
  tintHex?: string,
  targetWidthPx: number = 1000
): Promise<{ pngBytes: Uint8Array; width: number; height: number }> {
  let finalUrl = svgDataUrl;
  if (tintHex && svgDataUrl.startsWith('data:image/svg+xml;base64,')) {
    try {
      const b64 = svgDataUrl.replace('data:image/svg+xml;base64,', '');
      let svgText = atob(b64);
      svgText = svgText.replace(/fill="(?!none)[^"]*"/gi, `fill="${tintHex}"`);
      finalUrl = `data:image/svg+xml;base64,${btoa(svgText)}`;
    } catch {
      finalUrl = svgDataUrl;
    }
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const aspect = img.naturalHeight && img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1;
      const w = targetWidthPx;
      const h = Math.max(1, Math.round(targetWidthPx * aspect));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const pngDataUrl = canvas.toDataURL('image/png');
      const b64Data = pngDataUrl.split(',')[1] || '';
      const bin = atob(b64Data);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      resolve({ pngBytes: bytes, width: w, height: h });
    };
    img.onerror = () => reject(new Error('Failed to rasterize SVG watermark'));
    img.src = finalUrl;
  });
}

export async function runPdfAddWatermark(
  srcBytes: Uint8Array,
  opts: AddWatermarkOptions
): Promise<PdfOutputArtifact> {
  const PDFLib = await ensurePdfLibLoaded();
  const { PDFDocument, StandardFonts, rgb, degrees } = PDFLib;

  const doc = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
  const total = doc.getPageCount();
  const targetIndices = parsePageRangeString(opts.pageRange, total);
  if (targetIndices.length === 0) throw new Error('No pages matched the page range');

  const opacity = Math.max(0.02, Math.min(1, opts.opacity));
  const uiAngle = opts.rotationDeg || 0;
  const pdfAngle = -uiAngle;
  const rad = (pdfAngle * Math.PI) / 180;

  let embeddedImg: any = null;
  if (opts.mode === 'image') {
    if (!opts.imageBytes) throw new Error('Upload a watermark image first');
    embeddedImg =
      opts.imageMime === 'image/jpeg'
        ? await doc.embedJpg(opts.imageBytes)
        : await doc.embedPng(opts.imageBytes);
  } else if (opts.mode === 'vault') {
    let svgUrl = getUnlockedWatermarkDataUrl();
    if (!svgUrl && opts.vaultPassword) {
      svgUrl = (await unlockDefaultWatermark(opts.vaultPassword)) || '';
    }
    if (!svgUrl) throw new Error('Unlock the Default Watermark Vault with a valid password first');
    const { pngBytes } = await rasterizeSvgDataUrlToPngBytes(svgUrl, opts.vaultTintHex);
    embeddedImg = await doc.embedPng(pngBytes);
  }

  const font =
    opts.mode === 'text' ? await doc.embedFont(StandardFonts.HelveticaBold) : null;
  const textColor = hexToRgbNormalized(opts.textColorHex || '#1e293b');

  for (const pageIdx of targetIndices) {
    const page = doc.getPage(pageIdx);
    const { width, height } = page.getSize();
    const cx = (opts.posXPercent / 100) * width;
    const cy = ((100 - opts.posYPercent) / 100) * height;

    if (opts.mode === 'text' && font) {
      const wmText = (opts.text || 'CONFIDENTIAL').trim();
      const size = Math.max(8, opts.fontSize || 44);
      const tw = font.widthOfTextAtSize(wmText, size);
      const th = size * 0.75;
      const dx = -tw / 2;
      const dy = -th / 2;
      const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ry = dx * Math.sin(rad) + dy * Math.cos(rad);

      page.drawText(wmText, {
        x: cx + rx,
        y: cy + ry,
        size,
        font,
        color: rgb(textColor.r, textColor.g, textColor.b),
        opacity,
        rotate: degrees(pdfAngle),
      });
    } else if (embeddedImg) {
      const scaleFrac = Math.max(0.05, Math.min(2.0, (opts.scalePercent || 45) / 100));
      const w = width * scaleFrac;
      const h = (embeddedImg.height / embeddedImg.width) * w;
      const dx = -w / 2;
      const dy = -h / 2;
      const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ry = dx * Math.sin(rad) + dy * Math.cos(rad);

      page.drawImage(embeddedImg, {
        x: cx + rx,
        y: cy + ry,
        width: w,
        height: h,
        opacity,
        rotate: degrees(pdfAngle),
      });
    }
  }

  const outBytes = new Uint8Array(await doc.save({ useObjectStreams: true }));
  const cleanBase = (opts.baseName || 'document').replace(/\.pdf$/i, '');

  return {
    id: `wm-add-${Date.now()}`,
    filename: `${cleanBase}_watermarked.pdf`,
    label: `Watermarked PDF (${targetIndices.length} pages)`,
    mimeType: 'application/pdf',
    bytes: outBytes,
    sizeBytes: outBytes.byteLength,
    pageCount: total,
    metaBadge: `${opts.mode.toUpperCase()} WM`,
  };
}

// ============================================================================
// 9. REMOVE WATERMARK & PRECISION REDACTION MASK
// ============================================================================
export interface RemoveWatermarkOptions {
  stripAnnotations: boolean;
  keywordText: string;
  maskLargeImages: boolean;
  imageThresholdPx: number;
  enableBoxMask: boolean;
  boxXPercent: number;
  boxYPercent: number;
  boxWPercent: number;
  boxHPercent: number;
  maskColorHex: string;
  pageRange: string;
  baseName: string;
}

export async function runPdfRemoveWatermark(
  srcBytes: Uint8Array,
  opts: RemoveWatermarkOptions
): Promise<{ artifact: PdfOutputArtifact; report: string }> {
  const PDFLib = await ensurePdfLibLoaded();
  const { PDFDocument, PDFName, PDFDict, rgb } = PDFLib;

  const doc = await PDFDocument.load(srcBytes.slice(0), { ignoreEncryption: true });
  const total = doc.getPageCount();
  const targetIndices = new Set(parsePageRangeString(opts.pageRange, total));
  const pages = doc.getPages();
  const maskRgb = hexToRgbNormalized(opts.maskColorHex || '#ffffff');

  let annotsRemoved = 0;
  let textCovered = 0;
  let imagesCovered = 0;
  let boxesDrawn = 0;

  // Strategy 1: Strip Annotation Stamps (/Annots)
  if (opts.stripAnnotations) {
    pages.forEach((page: any, idx: number) => {
      if (!targetIndices.has(idx)) return;
      try {
        const annots = page.node.lookup(PDFName.of('Annots'));
        if (annots && typeof annots.size === 'function') {
          annotsRemoved += annots.size();
        }
        page.node.delete(PDFName.of('Annots'));
      } catch {
        // Ignore pages without Annots
      }
    });
  }

  // Strategy 2: Keyword Text Coordinate Overdraw via PDF.js
  const keyword = (opts.keywordText || '').trim().toLowerCase();
  if (keyword) {
    const pdfjsLib = await ensurePdfJsLoaded();
    const jsPdf = await pdfjsLib.getDocument({ data: srcBytes.slice(0) }).promise;
    for (let i = 1; i <= jsPdf.numPages; i++) {
      if (!targetIndices.has(i - 1)) continue;
      const jsPage = await jsPdf.getPage(i);
      const textContent = await jsPage.getTextContent();
      const pdfPage = pages[i - 1];

      for (const item of textContent.items) {
        if (item.str && item.str.toLowerCase().includes(keyword)) {
          const tx = item.transform[4];
          const ty = item.transform[5];
          const th = Math.max(Math.abs(item.transform[3]), Math.abs(item.transform[0]), 14);
          const tw = item.width > 0 ? item.width : item.str.length * th * 0.65;

          pdfPage.drawRectangle({
            x: tx - 3,
            y: ty - th * 0.25,
            width: tw + 6,
            height: th * 1.35,
            color: rgb(maskRgb.r, maskRgb.g, maskRgb.b),
          });
          textCovered++;
        }
      }
    }
  }

  // Strategy 3: Large XObject Image Masking
  if (opts.maskLargeImages) {
    const threshold = Math.max(50, opts.imageThresholdPx || 220);
    pages.forEach((page: any, idx: number) => {
      if (!targetIndices.has(idx)) return;
      try {
        const resources = page.node.lookup(PDFName.of('Resources'));
        if (!resources) return;
        const xObj = resources.lookup(PDFName.of('XObject'));
        if (!xObj || !(xObj instanceof PDFDict)) return;

        for (const [, val] of xObj.entries()) {
          const obj = doc.context.lookup(val);
          if (!obj || !obj.dict) continue;
          const sub = obj.dict.get(PDFName.of('Subtype'));
          if (!sub || sub.toString() !== '/Image') continue;

          const wObj = obj.dict.get(PDFName.of('Width'));
          const hObj = obj.dict.get(PDFName.of('Height'));
          const w = wObj && typeof wObj.asNumber === 'function' ? wObj.asNumber() : 0;
          const h = hObj && typeof hObj.asNumber === 'function' ? hObj.asNumber() : 0;

          if (w >= threshold || h >= threshold) {
            const { width, height } = page.getSize();
            page.drawRectangle({
              x: width * 0.12,
              y: height * 0.22,
              width: width * 0.76,
              height: height * 0.56,
              color: rgb(maskRgb.r, maskRgb.g, maskRgb.b),
            });
            imagesCovered++;
            break;
          }
        }
      } catch {
        // Ignore non-standard XObject dictionaries
      }
    });
  }

  // Strategy 4: Precision Redaction Mask Box (X%, Y%, W%, H%)
  if (opts.enableBoxMask) {
    pages.forEach((page: any, idx: number) => {
      if (!targetIndices.has(idx)) return;
      const { width, height } = page.getSize();
      const rectW = (opts.boxWPercent / 100) * width;
      const rectH = (opts.boxHPercent / 100) * height;
      const rectX = (opts.boxXPercent / 100) * width;
      const rectY = height - (opts.boxYPercent / 100) * height - rectH;

      page.drawRectangle({
        x: rectX,
        y: rectY,
        width: rectW,
        height: rectH,
        color: rgb(maskRgb.r, maskRgb.g, maskRgb.b),
      });
      boxesDrawn++;
    });
  }

  const outBytes = new Uint8Array(await doc.save({ useObjectStreams: true }));
  const cleanBase = (opts.baseName || 'document').replace(/\.pdf$/i, '');

  return {
    report: `Stripped ${annotsRemoved} annotations · Masked ${textCovered} text hits · Covered ${imagesCovered} XObjects · Applied ${boxesDrawn} precision masks`,
    artifact: {
      id: `wm-clean-${Date.now()}`,
      filename: `${cleanBase}_cleaned.pdf`,
      label: 'Cleaned & Redacted PDF',
      mimeType: 'application/pdf',
      bytes: outBytes,
      sizeBytes: outBytes.byteLength,
      pageCount: total,
      metaBadge: `${targetIndices.size}p processed`,
    },
  };
}

// ============================================================================
// 10. UNLOCK PDF
// ============================================================================
export async function runPdfUnlock(
  srcBytes: Uint8Array,
  password: string,
  baseName: string = 'document'
): Promise<PdfOutputArtifact> {
  const PDFLib = await ensurePdfLibLoaded();
  const { PDFDocument } = PDFLib;

  let src: any;
  try {
    src = await PDFDocument.load(srcBytes, {
      ignoreEncryption: false,
      password: password || undefined,
    });
  } catch {
    src = await PDFDocument.load(srcBytes, {
      ignoreEncryption: true,
      password: password || undefined,
    });
  }

  const outDoc = await PDFDocument.create();
  const pages = await outDoc.copyPages(src, src.getPageIndices());
  pages.forEach((p: any) => outDoc.addPage(p));

  const title = src.getTitle();
  if (title) outDoc.setTitle(title);

  const outBytes = new Uint8Array(
    await outDoc.save({ useObjectStreams: true, addDefaultPage: false })
  );
  const cleanBase = baseName.replace(/\.pdf$/i, '');

  return {
    id: `unlock-${Date.now()}`,
    filename: `${cleanBase}_unlocked.pdf`,
    label: 'Unlocked Unencrypted PDF',
    mimeType: 'application/pdf',
    bytes: outBytes,
    sizeBytes: outBytes.byteLength,
    pageCount: outDoc.getPageCount(),
    metaBadge: 'UNENCRYPTED',
  };
}

// ============================================================================
// 11. VERIFIED STAMP (Vector Rubber Stamp + Checkmark + Date)
// ============================================================================
export interface VerifiedStampOptions {
  label: string;
  subText: string;
  includeDate: boolean;
  colorTheme: 'green' | 'blue' | 'red';
  position: 'br' | 'bl' | 'tr' | 'tl';
  sizePt: number;
  pageRange: string;
  baseName: string;
}

export async function runPdfVerifiedStamp(
  srcBytes: Uint8Array,
  opts: VerifiedStampOptions
): Promise<PdfOutputArtifact> {
  const PDFLib = await ensurePdfLibLoaded();
  const { PDFDocument, StandardFonts, rgb } = PDFLib;

  const doc = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
  const total = doc.getPageCount();
  const indices = parsePageRangeString(opts.pageRange, total);
  if (indices.length === 0) throw new Error('No pages matched the page range');

  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontReg = await doc.embedFont(StandardFonts.Helvetica);

  const palette = {
    green: {
      border: rgb(0.09, 0.53, 0.25),
      fill: rgb(0.93, 0.99, 0.95),
      text: rgb(0.07, 0.42, 0.2),
    },
    blue: {
      border: rgb(0.11, 0.35, 0.72),
      fill: rgb(0.93, 0.96, 1.0),
      text: rgb(0.08, 0.27, 0.58),
    },
    red: {
      border: rgb(0.75, 0.14, 0.14),
      fill: rgb(1.0, 0.94, 0.94),
      text: rgb(0.62, 0.1, 0.1),
    },
  };
  const col = palette[opts.colorTheme] || palette.green;

  const stampW = Math.max(85, Math.min(220, opts.sizePt || 125));
  const stampH = stampW * 0.44;
  const margin = 18;
  const mainLabel = (opts.label || 'VERIFIED').trim().toUpperCase();
  const dateStr = opts.includeDate
    ? new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '';
  const footerStr = [opts.subText?.trim(), dateStr].filter(Boolean).join(' • ');

  for (const idx of indices) {
    const page = doc.getPage(idx);
    const { width, height } = page.getSize();

    let sx = width - stampW - margin;
    let sy = margin;
    if (opts.position === 'bl') {
      sx = margin;
      sy = margin;
    } else if (opts.position === 'tr') {
      sx = width - stampW - margin;
      sy = height - stampH - margin;
    } else if (opts.position === 'tl') {
      sx = margin;
      sy = height - stampH - margin;
    }

    page.drawRectangle({
      x: sx,
      y: sy,
      width: stampW,
      height: stampH,
      color: col.fill,
      borderColor: col.border,
      borderWidth: 1.8,
      opacity: 0.94,
    });

    page.drawRectangle({
      x: sx + 3,
      y: sy + 3,
      width: stampW - 6,
      height: stampH - 6,
      borderColor: col.border,
      borderWidth: 0.6,
      opacity: 0.65,
    });

    // Vector checkmark
    const cx = sx + 14;
    const cy = sy + stampH * 0.56;
    const cs = stampH * 0.22;
    page.drawLine({
      start: { x: cx - cs * 0.45, y: cy },
      end: { x: cx - cs * 0.08, y: cy - cs * 0.38 },
      thickness: 2.1,
      color: col.border,
    });
    page.drawLine({
      start: { x: cx - cs * 0.08, y: cy - cs * 0.38 },
      end: { x: cx + cs * 0.55, y: cy + cs * 0.42 },
      thickness: 2.1,
      color: col.border,
    });

    const labelSize = Math.min(11, (stampW - 34) / Math.max(6, mainLabel.length * 0.62));
    page.drawText(mainLabel, {
      x: sx + 25,
      y: sy + stampH * (footerStr ? 0.52 : 0.42),
      size: labelSize,
      font: fontBold,
      color: col.text,
    });

    if (footerStr) {
      const subSize = Math.max(5.5, stampH * 0.13);
      page.drawText(footerStr.slice(0, 32), {
        x: sx + 8,
        y: sy + 7,
        size: subSize,
        font: fontReg,
        color: col.text,
      });
    }
  }

  const outBytes = new Uint8Array(await doc.save({ useObjectStreams: true }));
  const cleanBase = (opts.baseName || 'document').replace(/\.pdf$/i, '');

  return {
    id: `stamp-${Date.now()}`,
    filename: `${cleanBase}_stamped.pdf`,
    label: `Stamped PDF (${mainLabel})`,
    mimeType: 'application/pdf',
    bytes: outBytes,
    sizeBytes: outBytes.byteLength,
    pageCount: total,
    metaBadge: `${indices.length}p stamped`,
  };
}

// ============================================================================
// 12. COLOUR INVERT (Dark Mode PDF Generator & Previewer)
// ============================================================================
export async function runPdfColorInvert(
  srcBytes: Uint8Array,
  dpi: 100 | 150 | 200 = 150,
  pageRange: string = 'all',
  baseName: string = 'document',
  onProgress?: (done: number, total: number) => void
): Promise<PdfOutputArtifact> {
  const [PDFLib, pdfjsLib] = await Promise.all([ensurePdfLibLoaded(), ensurePdfJsLoaded()]);
  const { PDFDocument } = PDFLib;

  const pdf = await pdfjsLib.getDocument({ data: srcBytes.slice(0) }).promise;
  const total = pdf.numPages;
  const targetSet = new Set(parsePageRangeString(pageRange, total));

  const outDoc = await PDFDocument.create();
  const scale = dpi / 72;

  for (let p = 1; p <= total; p++) {
    const page = await pdf.getPage(p);
    const baseVp = page.getViewport({ scale: 1 });
    const renderVp = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(renderVp.width);
    canvas.height = Math.round(renderVp.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    await page.render({ canvasContext: ctx, viewport: renderVp }).promise;

    if (targetSet.has(p - 1)) {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = 255 - d[i];
        d[i + 1] = 255 - d[i + 1];
        d[i + 2] = 255 - d[i + 2];
      }
      ctx.putImageData(imgData, 0, 0);
    }

    const jpgDataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const b64 = jpgDataUrl.split(',')[1] || '';
    const bin = atob(b64);
    const jpgBytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) jpgBytes[i] = bin.charCodeAt(i);

    const embeddedJpg = await outDoc.embedJpg(jpgBytes);
    const outPage = outDoc.addPage([baseVp.width, baseVp.height]);
    outPage.drawImage(embeddedJpg, {
      x: 0,
      y: 0,
      width: baseVp.width,
      height: baseVp.height,
    });

    if (onProgress) onProgress(p, total);
  }

  const outBytes = new Uint8Array(await outDoc.save({ useObjectStreams: true }));
  const cleanBase = baseName.replace(/\.pdf$/i, '');

  return {
    id: `invert-${Date.now()}`,
    filename: `${cleanBase}_dark_inverted.pdf`,
    label: `Dark-Mode Inverted PDF (${total} pages)`,
    mimeType: 'application/pdf',
    bytes: outBytes,
    sizeBytes: outBytes.byteLength,
    pageCount: total,
    metaBadge: `${dpi} DPI INVERT`,
  };
}
