import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, Layers, ScanEye, X } from 'lucide-react';
import { WatermarkAnalysisResult } from '../../utils/pdfWatermarkEngine';
import {
  PreviewTargetRef,
  RenderedLayerPreview,
  renderIsolatedWatermarkPreview,
  renderOnPageSpotlightPreview,
  resolvePreviewTarget,
} from '../../utils/pdfWatermarkPreview';

export type PreviewMode = 'isolated' | 'onpage';

export interface ActiveLayerPreviewState {
  target: PreviewTargetRef;
  mode: PreviewMode;
  cursor: number;
}

interface WatermarkLayerPreviewPanelProps {
  srcBytes: Uint8Array | null;
  srcDoc: any | null;
  analysis: WatermarkAnalysisResult | null;
  preview: ActiveLayerPreviewState | null;
  onChangeMode: (mode: PreviewMode) => void;
  onChangeCursor: (cursor: number) => void;
  onClose: () => void;
  compact?: boolean;
}

export const WatermarkLayerPreviewPanel: React.FC<WatermarkLayerPreviewPanelProps> = ({
  srcBytes,
  srcDoc,
  analysis,
  preview,
  onChangeMode,
  onChangeCursor,
  onClose,
  compact = false,
}) => {
  const [rendered, setRendered] = useState<RenderedLayerPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const resolved =
    analysis && preview ? resolvePreviewTarget(analysis, preview.target) : null;
  const pageIndices = resolved?.pageIndices || [];
  const safeCursor =
    pageIndices.length > 0
      ? Math.max(0, Math.min(preview?.cursor ?? 0, pageIndices.length - 1))
      : 0;
  const activePageIndex = pageIndices[safeCursor] ?? 0;

  useEffect(() => {
    if (!preview || !analysis || !resolved || !pageIndices.length) {
      setRendered(null);
      setError('');
      return;
    }
    if (preview.mode === 'isolated' && !srcDoc) return;
    if (preview.mode === 'onpage' && !srcBytes) return;

    let cancelled = false;
    setLoading(true);
    setError('');

    const widthPx = compact ? 380 : 460;
    const job =
      preview.mode === 'isolated'
        ? renderIsolatedWatermarkPreview(
            srcDoc,
            analysis,
            preview.target,
            activePageIndex,
            widthPx
          )
        : renderOnPageSpotlightPreview(
            srcBytes!,
            analysis,
            preview.target,
            activePageIndex,
            widthPx
          );

    job
      .then((res) => {
        if (!cancelled) setRendered(res);
      })
      .catch((err: any) => {
        if (!cancelled) {
          setRendered(null);
          setError(err?.message || 'Unable to render preview');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    preview?.target.type,
    preview?.target.id,
    preview?.mode,
    activePageIndex,
    srcBytes,
    srcDoc,
    analysis,
    compact,
  ]);

  if (!preview || !resolved) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-6 text-center space-y-2">
        <div className="w-10 h-10 rounded-xl bg-slate-200/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center mx-auto">
          <ScanEye className="w-5 h-5" />
        </div>
        <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
          Selected Layer Preview
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed">
          Tap Preview on any detected item or layer to inspect it isolated on a checkerboard or spotlighted on the page.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      {/* Preview Header */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900">
        <div className="min-w-0">
          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
            {resolved.title}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {preview.target.type === 'layer' ? 'Optional Content Layer' : 'Repeated Item'} ·{' '}
            {pageIndices.length} page{pageIndices.length === 1 ? '' : 's'}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close layer preview"
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Inspection Mode Switch + Page Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-200 dark:border-slate-800">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800"
          role="tablist"
          aria-label="Layer preview mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={preview.mode === 'isolated'}
            onClick={() => onChangeMode('isolated')}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
              preview.mode === 'isolated'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Isolated</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={preview.mode === 'onpage'}
            onClick={() => onChangeMode('onpage')}
            className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
              preview.mode === 'onpage'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>On Page</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safeCursor <= 0}
            onClick={() => onChangeCursor(Math.max(0, safeCursor - 1))}
            aria-label="Previous occurrence page"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono tabular-nums font-bold text-slate-700 dark:text-slate-300 px-1.5 whitespace-nowrap">
            Pg {activePageIndex + 1} ({safeCursor + 1}/{Math.max(1, pageIndices.length)})
          </span>
          <button
            type="button"
            disabled={safeCursor >= pageIndices.length - 1}
            onClick={() => onChangeCursor(Math.min(pageIndices.length - 1, safeCursor + 1))}
            aria-label="Next occurrence page"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div className="p-3 bg-slate-100/70 dark:bg-slate-950/60 flex flex-col items-center justify-center">
        {loading ? (
          <div className="w-full h-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-200/50 dark:bg-slate-800/40 animate-pulse flex items-center justify-center">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Rendering {preview.mode === 'isolated' ? 'isolated layer' : 'page spotlight'}…
            </span>
          </div>
        ) : error ? (
          <div className="w-full py-10 px-4 text-center rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20">
            <p className="text-xs font-bold text-rose-600 dark:text-rose-400">{error}</p>
          </div>
        ) : rendered ? (
          <div className="w-full flex flex-col items-center gap-2">
            <div
              className={`rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 shadow-sm max-w-full ${
                preview.mode === 'isolated' ? 'wm-checkerboard' : 'bg-white'
              }`}
            >
              <img
                src={rendered.dataUrl}
                alt={`${resolved.title} preview on page ${rendered.pageNumber}`}
                className="block max-h-[55vh] w-auto max-w-full object-contain"
              />
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums text-center">
              {preview.mode === 'isolated'
                ? `Isolated render · ${rendered.matchCountOnPage} match(es) on page ${rendered.pageNumber}`
                : `Spotlight highlight · ${rendered.matchCountOnPage} region(s) marked on page ${rendered.pageNumber}`}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
