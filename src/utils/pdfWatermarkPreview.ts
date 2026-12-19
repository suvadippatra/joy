import { ensurePdfJsLoaded, ensurePdfLibLoaded } from './pdfToolsEngine';
import {
  latin1ToBytes,
  WatermarkAnalysisResult,
  WatermarkCluster,
  WatermarkItem,
  WatermarkLayer,
} from './pdfWatermarkEngine';

export interface PreviewTargetRef {
  type: 'cluster' | 'layer';
  id: string;
}

export interface RenderedLayerPreview {
  dataUrl: string;
  width: number;
  height: number;
  pageNumber: number;
  matchCountOnPage: number;
}

const STATE_OPS = new Set([
  'q',
  'Q',
  'cm',
  'gs',
  'rg',
  'RG',
  'g',
  'G',
  'k',
  'K',
  'sc',
  'SC',
  'scn',
  'SCN',
  'cs',
  'CS',
  'w',
  'J',
  'j',
  'M',
  'd',
  'ri',
  'i',
  'BT',
  'ET',
  'Tf',
  'Tc',
  'Tw',
  'Tz',
  'TL',
  'Tr',
  'Ts',
  'Td',
  'TD',
  'Tm',
  'T*',
  'BDC',
  'BMC',
  'EMC',
]);

export function resolvePreviewTarget(
  analysis: WatermarkAnalysisResult,
  target: PreviewTargetRef
): {
  title: string;
  items: WatermarkItem[];
  pageIndices: number[];
  cluster?: WatermarkCluster;
  layer?: WatermarkLayer;
} | null {
  if (target.type === 'cluster') {
    const cluster = analysis.clusters.find((c) => c.key === target.id);
    if (!cluster) return null;
    const items = cluster.items
      .map((id) => analysis.itemMap.get(id))
      .filter((x): x is WatermarkItem => Boolean(x));
    return {
      title: cluster.sample || cluster.kind,
      items,
      pageIndices: cluster.pageIndices,
      cluster,
    };
  }
  const layer = analysis.layers.find((l) => l.ocgRef === target.id);
  if (!layer) return null;
  const items = layer.items
    .map((id) => analysis.itemMap.get(id))
    .filter((x): x is WatermarkItem => Boolean(x));
  return {
    title: layer.name || layer.ocgRef,
    items,
    pageIndices: layer.pageIndices,
    layer,
  };
}

/**
 * Builds an in-memory 1-page PDF clone containing ONLY the selected watermark
 * item(s) or layer on `pageIndex` and renders it onto a transparent canvas
 * (so the UI's checkerboard backdrop reveals pale/transparent marks clearly).
 */
export async function renderIsolatedWatermarkPreview(
  srcDoc: any,
  analysis: WatermarkAnalysisResult,
  target: PreviewTargetRef,
  pageIndex: number,
  targetWidthPx: number = 460
): Promise<RenderedLayerPreview> {
  const [PDFLib, pdfjsLib] = await Promise.all([ensurePdfLibLoaded(), ensurePdfJsLoaded()]);
  const { PDFName, PDFArray, PDFDict, StandardFonts, rgb } = PDFLib;

  const resolved = resolvePreviewTarget(analysis, target);
  if (!resolved) throw new Error('Selected preview target not found');

  const pa = analysis.perPage[pageIndex];
  if (!pa) throw new Error(`Page ${pageIndex + 1} not found`);

  const pageItems = resolved.items.filter((it) => it.pageIndex === pageIndex);
  const contentItems = pageItems.filter((it) => it.kind !== 'annot');
  const annotItems = pageItems.filter((it) => it.kind === 'annot');

  const cloneDoc = await PDFLib.PDFDocument.create();
  const [copiedPage] = await cloneDoc.copyPages(srcDoc, [pageIndex]);
  cloneDoc.addPage(copiedPage);
  const ctx = cloneDoc.context;

  // Build isolated content stream
  if (contentItems.length > 0) {
    const keepOpIdx = new Set<number>();
    for (const it of contentItems) {
      for (const oi of it.spanOps) keepOpIdx.add(oi);
    }

    const parts: string[] = [];
    for (const op of pa.ops) {
      if (STATE_OPS.has(op.op) || keepOpIdx.has(op.idx)) {
        parts.push(pa.s.slice(op.start, op.end));
      }
    }
    const isolatedStreamStr = parts.join('\n');
    const stream = ctx.flateStream(latin1ToBytes(isolatedStreamStr));
    const ref = ctx.register(stream);
    copiedPage.node.set(PDFName.of('Contents'), ref);
    copiedPage.node.delete(PDFName.of('Annots'));
  } else {
    copiedPage.node.delete(PDFName.of('Contents'));
  }

  // Handle isolated annotations (keep only matching annotations; add fallback stamp visual if no /AP)
  if (annotItems.length > 0) {
    const keepAnnotIndices = new Set<number>();
    for (const an of annotItems) {
      const m = an.id.match(/:a(\d+)$/);
      if (m) keepAnnotIndices.add(parseInt(m[1], 10));
    }

    const annotsRaw = copiedPage.node.get(PDFName.of('Annots'));
    const annotsArr = ctx.lookup(annotsRaw);
    let hasVisibleAp = false;

    if (annotsArr && annotsArr instanceof PDFArray) {
      for (let k = annotsArr.size() - 1; k >= 0; k--) {
        if (!keepAnnotIndices.has(k)) {
          annotsArr.remove(k);
        } else {
          const dict = ctx.lookup(annotsArr.get(k));
          if (dict && dict instanceof PDFDict && dict.get(PDFName.of('AP'))) {
            hasVisibleAp = true;
          }
        }
      }
    }

    // If programmatic stamp annotation lacks an appearance stream (/AP), draw its rect + label cleanly
    if (!hasVisibleAp) {
      const font = await cloneDoc.embedFont(StandardFonts.HelveticaBold);
      const { width, height } = copiedPage.getSize();
      for (const an of annotItems) {
        const x = an.bbox.nx0 * width;
        const w = Math.max(24, (an.bbox.nx1 - an.bbox.nx0) * width);
        const h = Math.max(18, (an.bbox.ny1 - an.bbox.ny0) * height);
        const y = height - an.bbox.ny1 * height;
        copiedPage.drawRectangle({
          x,
          y,
          width: w,
          height: h,
          borderColor: rgb(0.88, 0.25, 0.25),
          borderWidth: 1.5,
          color: rgb(0.98, 0.92, 0.92),
          opacity: 0.85,
        });
        const label = (an.sample || an.subtype || 'STAMP').slice(0, 28);
        copiedPage.drawText(label, {
          x: x + 6,
          y: y + h / 2 - 4,
          size: Math.min(11, Math.max(7, h * 0.28)),
          font,
          color: rgb(0.75, 0.15, 0.15),
        });
      }
    }
  }

  const cloneBytes = new Uint8Array(await cloneDoc.save({ useObjectStreams: false }));
  const pdf = await pdfjsLib.getDocument({ data: cloneBytes }).promise;
  const page = await pdf.getPage(1);
  const baseVp = page.getViewport({ scale: 1 });
  const scale = Math.max(0.5, Math.min(2.2, targetWidthPx / Math.max(1, baseVp.width)));
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(viewport.width);
  canvas.height = Math.round(viewport.height);
  const canvasCtx = canvas.getContext('2d');
  if (!canvasCtx) throw new Error('Canvas 2D context unavailable');

  canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
  await page.render({
    canvasContext: canvasCtx,
    viewport,
    background: 'rgba(0,0,0,0)',
  }).promise;

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: canvas.width,
    height: canvas.height,
    pageNumber: pageIndex + 1,
    matchCountOnPage: pageItems.length,
  };
}

/**
 * Renders the actual PDF page via PDF.js and overlays a darkened spotlight mask
 * with cutout windows + high-contrast bounding boxes/quads around the detected
 * watermark item(s) or layer on `pageIndex`.
 */
export async function renderOnPageSpotlightPreview(
  srcBytes: Uint8Array,
  analysis: WatermarkAnalysisResult,
  target: PreviewTargetRef,
  pageIndex: number,
  targetWidthPx: number = 460
): Promise<RenderedLayerPreview> {
  const pdfjsLib = await ensurePdfJsLoaded();
  const resolved = resolvePreviewTarget(analysis, target);
  if (!resolved) throw new Error('Selected preview target not found');

  const pageItems = resolved.items.filter((it) => it.pageIndex === pageIndex);
  const pdf = await pdfjsLib.getDocument({ data: srcBytes.slice(0) }).promise;
  const pageNum = Math.max(1, Math.min(pageIndex + 1, pdf.numPages));
  const page = await pdf.getPage(pageNum);
  const baseVp = page.getViewport({ scale: 1 });
  const scale = Math.max(0.5, Math.min(2.2, targetWidthPx / Math.max(1, baseVp.width)));
  const viewport = page.getViewport({ scale });

  const w = Math.round(viewport.width);
  const h = Math.round(viewport.height);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  await page.render({ canvasContext: ctx, viewport }).promise;

  // Build spotlight overlay on offscreen canvas so destination-out cutouts reveal crisp page content
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = w;
  maskCanvas.height = h;
  const mctx = maskCanvas.getContext('2d');
  if (mctx) {
    mctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
    mctx.fillRect(0, 0, w, h);

    mctx.globalCompositeOperation = 'destination-out';
    for (const it of pageItems) {
      if (it.quad && it.quad.length === 4) {
        mctx.beginPath();
        it.quad.forEach(([nx, ny], idx) => {
          const px = nx * w;
          const py = ny * h;
          if (idx === 0) mctx.moveTo(px, py);
          else mctx.lineTo(px, py);
        });
        mctx.closePath();
        mctx.fill();
      } else {
        const pad = 4;
        const rx = Math.max(0, it.bbox.nx0 * w - pad);
        const ry = Math.max(0, it.bbox.ny0 * h - pad);
        const rw = Math.min(w - rx, (it.bbox.nx1 - it.bbox.nx0) * w + pad * 2);
        const rh = Math.min(h - ry, (it.bbox.ny1 - it.bbox.ny0) * h + pad * 2);
        mctx.fillRect(rx, ry, rw, rh);
      }
    }
    ctx.drawImage(maskCanvas, 0, 0);
  }

  // Stroke crisp highlight outline around each occurrence
  ctx.save();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#f43f5e';
  ctx.fillStyle = 'rgba(244, 63, 94, 0.12)';
  for (const it of pageItems) {
    if (it.quad && it.quad.length === 4) {
      ctx.beginPath();
      it.quad.forEach(([nx, ny], idx) => {
        const px = nx * w;
        const py = ny * h;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      const rx = it.bbox.nx0 * w;
      const ry = it.bbox.ny0 * h;
      const rw = Math.max(8, (it.bbox.nx1 - it.bbox.nx0) * w);
      const rh = Math.max(8, (it.bbox.ny1 - it.bbox.ny0) * h);
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeRect(rx, ry, rw, rh);
    }
  }
  ctx.restore();

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: w,
    height: h,
    pageNumber: pageNum,
    matchCountOnPage: pageItems.length,
  };
}
