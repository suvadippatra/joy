import React, { useMemo, useState } from 'react';
import { Eraser, Eye, Layers, Search, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { PdfOutputArtifact, PdfRamFile } from '../../types/pdfTools';
import {
  analyzePdfWatermarks,
  removePdfWatermarks,
  WatermarkAnalysisResult,
  WatermarkCluster,
  WatermarkLayer,
} from '../../utils/pdfWatermarkEngine';
import { ActivePdfFile, PdfOutputList, PdfSingleFilePicker } from './PdfToolShared';
import {
  ActiveLayerPreviewState,
  PreviewMode,
  WatermarkLayerPreviewPanel,
} from './WatermarkLayerPreviewPanel';

interface RemoveWatermarkToolViewProps {
  sessionFiles: PdfRamFile[];
  onSaveToRam: (file: PdfRamFile) => void;
}

const CATEGORY_META: Record<
  string,
  { label: string; cls: string }
> = {
  watermark: {
    label: 'Likely watermark',
    cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
  repeated: {
    label: 'Repeated, review',
    cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  },
  'header-footer': {
    label: 'Header / footer',
    cls: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  },
  'hidden-text': {
    label: 'Hidden OCR text',
    cls: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
  },
};

const KIND_LABEL: Record<string, string> = {
  text: 'Text',
  image: 'Image',
  form: 'Form XObject',
  path: 'Vector shape',
  annot: 'Annotation',
};

function isPrintable(s: string): boolean {
  return Boolean(s && /^[\x20-\x7e\u0980-\u09ff\s]+$/.test(s));
}

function describeCluster(c: WatermarkCluster): string {
  if (c.kind === 'text') {
    return isPrintable(c.sample) ? `“${c.sample}”` : 'Text (glyph-encoded)';
  }
  if (c.kind === 'annot') return `Annotation “${c.sample}”`;
  return KIND_LABEL[c.kind] || c.kind;
}

function isDiagonal(angle: number): boolean {
  const a = Math.abs(((angle % 90) + 90) % 90);
  return a > 8 && a < 82;
}

export const RemoveWatermarkToolView: React.FC<RemoveWatermarkToolViewProps> = ({
  sessionFiles,
  onSaveToRam,
}) => {
  const [file, setFile] = useState<ActivePdfFile | null>(null);
  const [doc, setDoc] = useState<any | null>(null);
  const [analysis, setAnalysis] = useState<WatermarkAnalysisResult | null>(null);

  const [clusterOn, setClusterOn] = useState<Record<string, boolean>>({});
  const [layerOn, setLayerOn] = useState<Record<string, boolean>>({});

  const [optContent, setOptContent] = useState(true);
  const [optAnnots, setOptAnnots] = useState(true);
  const [optLayers, setOptLayers] = useState(true);
  const [optShowIgnored, setOptShowIgnored] = useState(false);

  const [preview, setPreview] = useState<ActiveLayerPreviewState | null>(null);

  const [scanning, setScanning] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState('');
  const [reportText, setReportText] = useState('');
  const [remainingAfterVerify, setRemainingAfterVerify] = useState<number | null>(null);
  const [outputs, setOutputs] = useState<PdfOutputArtifact[]>([]);

  const handleSelectFile = (f: ActivePdfFile | null) => {
    setFile(f);
    setDoc(null);
    setAnalysis(null);
    setClusterOn({});
    setLayerOn({});
    setPreview(null);
    setOutputs([]);
    setReportText('');
    setRemainingAfterVerify(null);
    setError('');
  };

  const handleScan = async () => {
    if (!file) return;
    setScanning(true);
    setError('');
    setReportText('');
    setRemainingAfterVerify(null);
    setPreview(null);

    try {
      const { doc: loadedDoc, analysis: nextAnalysis } = await analyzePdfWatermarks(file.bytes);
      const cMap: Record<string, boolean> = {};
      for (const c of nextAnalysis.clusters) cMap[c.key] = Boolean(c.preselect);
      const lMap: Record<string, boolean> = {};
      for (const l of nextAnalysis.layers) lMap[l.ocgRef] = Boolean(l.preselect);

      setDoc(loadedDoc);
      setAnalysis(nextAnalysis);
      setClusterOn(cMap);
      setLayerOn(lMap);
    } catch (e: any) {
      setDoc(null);
      setAnalysis(null);
      setError(e?.message || 'Could not scan this PDF. Encrypted PDFs must be unlocked first.');
    } finally {
      setScanning(false);
    }
  };

  const visibleClusters = useMemo(() => {
    if (!analysis) return [];
    return analysis.clusters.filter((c) => c.category !== 'ignore' || optShowIgnored);
  }, [analysis, optShowIgnored]);

  const likelyWatermarkCount = useMemo(() => {
    if (!analysis) return 0;
    return (
      analysis.clusters.filter((c) => c.category === 'watermark').length +
      analysis.layers.filter((l) => l.preselect).length
    );
  }, [analysis]);

  const togglePreview = (type: 'cluster' | 'layer', id: string) => {
    setPreview((prev) => {
      if (prev && prev.target.type === type && prev.target.id === id) {
        return null;
      }
      return {
        target: { type, id },
        mode: 'isolated',
        cursor: 0,
      };
    });
  };

  const handleModeChange = (mode: PreviewMode) => {
    setPreview((prev) => (prev ? { ...prev, mode } : null));
  };

  const handleCursorChange = (cursor: number) => {
    setPreview((prev) => (prev ? { ...prev, cursor } : null));
  };

  const handleRemoveSelected = async () => {
    if (!file || !doc || !analysis) return;
    setRemoving(true);
    setError('');

    try {
      const itemIds = new Set<string>();
      for (const c of analysis.clusters) {
        if (!clusterOn[c.key]) continue;
        const isAnnot = c.kind === 'annot';
        if ((isAnnot && !optAnnots) || (!isAnnot && !optContent)) continue;
        c.items.forEach((id) => itemIds.add(id));
      }

      const layerRefs: string[] = [];
      for (const l of analysis.layers) {
        if (!layerOn[l.ocgRef]) continue;
        if (optLayers) layerRefs.push(l.ocgRef);
        if (optContent) l.items.forEach((id) => itemIds.add(id));
      }

      if (itemIds.size === 0 && layerRefs.length === 0) {
        setError('Select at least one detected item or layer to remove.');
        setRemoving(false);
        return;
      }

      const { outBytes, report, remainingCount } = await removePdfWatermarks(doc, analysis, {
        itemIds: Array.from(itemIds),
        layerRefs,
      });

      const cleanBase = file.name.replace(/\.pdf$/i, '');
      const artifact: PdfOutputArtifact = {
        id: `wm-clean-${Date.now()}`,
        filename: `${cleanBase}_cleaned.pdf`,
        label: 'Cleaned PDF (Stream-Edited)',
        mimeType: 'application/pdf',
        bytes: outBytes,
        sizeBytes: outBytes.byteLength,
        pageCount: analysis.N,
        metaBadge: remainingCount === 0 ? 'VERIFIED CLEAN' : `${remainingCount} LEFT`,
      };

      setOutputs([artifact]);
      setRemainingAfterVerify(remainingCount);
      setReportText(
        `Pages changed: ${report.pagesChanged} · annotations removed: ${report.annotsRemoved} · layers hidden: ${report.layersHidden} · watermark candidates left after verification: ${remainingCount}`
      );

      // Document was modified in place; clear stale scan so another pass requires fresh scan
      setDoc(null);
      setAnalysis(null);
      setPreview(null);
    } catch (e: any) {
      setError(e?.message || 'Removal failed.');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-4">
      <PdfSingleFilePicker
        activeFile={file}
        onSelectFile={handleSelectFile}
        sessionFiles={sessionFiles}
      />

      {/* Step 1: Scan Trigger + Options */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 min-w-0 space-y-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            disabled={!file || scanning}
            onClick={handleScan}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>
              {scanning
                ? 'Scanning PDF streams…'
                : analysis
                ? 'Scan Again'
                : 'Scan for Repeated Content'}
            </span>
          </button>

          {analysis && (
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                  Pages
                </span>
                <span className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {analysis.N}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                  Repeated groups
                </span>
                <span className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {analysis.clusters.length}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                  Likely watermarks
                </span>
                <span className="text-lg font-extrabold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {likelyWatermarkCount}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                  Layers (OCG)
                </span>
                <span className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                  {analysis.layers.length}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 min-w-0 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100 pb-1">
            Cleaning Options
          </div>
          <label className="flex items-center gap-3 min-h-[44px] px-2 rounded-xl hover:bg-white/70 dark:hover:bg-slate-900/50 cursor-pointer text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
            <input
              type="checkbox"
              checked={optContent}
              onChange={(e) => setOptContent(e.target.checked)}
              className="w-5 h-5 rounded accent-indigo-600 shrink-0"
            />
            <span>Delete matching drawing from page content</span>
          </label>
          <label className="flex items-center gap-3 min-h-[44px] px-2 rounded-xl hover:bg-white/70 dark:hover:bg-slate-900/50 cursor-pointer text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
            <input
              type="checkbox"
              checked={optAnnots}
              onChange={(e) => setOptAnnots(e.target.checked)}
              className="w-5 h-5 rounded accent-indigo-600 shrink-0"
            />
            <span>Delete matching stamp / note annotations</span>
          </label>
          <label className="flex items-center gap-3 min-h-[44px] px-2 rounded-xl hover:bg-white/70 dark:hover:bg-slate-900/50 cursor-pointer text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
            <input
              type="checkbox"
              checked={optLayers}
              onChange={(e) => setOptLayers(e.target.checked)}
              className="w-5 h-5 rounded accent-indigo-600 shrink-0"
            />
            <span>Hide selected layers (Optional Content)</span>
          </label>
          <label className="flex items-center gap-3 min-h-[44px] px-2 rounded-xl hover:bg-white/70 dark:hover:bg-slate-900/50 cursor-pointer text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
            <input
              type="checkbox"
              checked={optShowIgnored}
              onChange={(e) => setOptShowIgnored(e.target.checked)}
              className="w-5 h-5 rounded accent-indigo-600 shrink-0"
            />
            <span>Show low-score repeated items too</span>
          </label>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 px-2 pt-1">
            Header/footer bands and invisible OCR text remain unchecked by default so body content stays intact.
          </p>
        </div>
      </div>

      {/* Step 2: Review Candidates + Separate Selected-Layer Preview */}
      {analysis && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Column: Detected Clusters & Layers */}
          <div className="lg:col-span-7 space-y-4 min-w-0">
            {/* Repeated Drawings */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Repeated Drawing ({visibleClusters.length})
                </h3>
              </div>

              {visibleClusters.length === 0 ? (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  No repeated drawing found across multiple pages.
                </div>
              ) : (
                <div className="space-y-2">
                  {visibleClusters.map((c) => {
                    const cat = CATEGORY_META[c.category] || {
                      label: 'Repeated',
                      cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
                    };
                    const pct = Math.round(c.score * 100);
                    const isPreviewing =
                      preview?.target.type === 'cluster' && preview.target.id === c.key;

                    return (
                      <div key={c.key} className="space-y-2">
                        <div
                          className={`rounded-xl border p-3 transition-colors ${
                            isPreviewing
                              ? 'border-indigo-500 dark:border-indigo-400 bg-indigo-50/40 dark:bg-indigo-950/25'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <label className="min-h-[44px] min-w-[36px] flex items-start justify-center pt-1 cursor-pointer shrink-0">
                              <input
                                type="checkbox"
                                checked={Boolean(clusterOn[c.key])}
                                onChange={(e) =>
                                  setClusterOn((prev) => ({
                                    ...prev,
                                    [c.key]: e.target.checked,
                                  }))
                                }
                                className="w-5 h-5 rounded accent-indigo-600"
                              />
                            </label>

                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-md ${cat.cls}`}
                                >
                                  {cat.label}
                                </span>
                                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white break-words [overflow-wrap:anywhere]">
                                  {describeCluster(c)}
                                </span>
                              </div>

                              <div className="text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums break-words">
                                On {c.pageCount} of {analysis.N} pages ·{' '}
                                {isDiagonal(c.angle)
                                  ? `rotated ${Math.round(c.angle)}°`
                                  : 'horizontal'}{' '}
                                · size {Math.round(c.size)} · {KIND_LABEL[c.kind] || c.kind}
                              </div>

                              <div
                                className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"
                                title={`Watermark score ${pct}%`}
                              >
                                <div
                                  className="h-full bg-indigo-600 dark:bg-indigo-400 rounded-full"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>

                            <button
                              type="button"
                              aria-pressed={isPreviewing}
                              onClick={() => togglePreview('cluster', c.key)}
                              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border shrink-0 whitespace-nowrap transition-colors ${
                                isPreviewing
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-500'
                              }`}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{isPreviewing ? 'Active' : 'Preview'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Mobile & Tablet Inline Preview right beneath selected item */}
                        {isPreviewing && (
                          <div className="lg:hidden">
                            <WatermarkLayerPreviewPanel
                              srcBytes={file?.bytes || null}
                              srcDoc={doc}
                              analysis={analysis}
                              preview={preview}
                              onChangeMode={handleModeChange}
                              onChangeCursor={handleCursorChange}
                              onClose={() => setPreview(null)}
                              compact
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Optional Content Layers */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 px-1">
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Layers (Optional Content · {analysis.layers.length})
                </h3>
              </div>

              {analysis.layers.length === 0 ? (
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  No Optional Content layers found in this file.
                </div>
              ) : (
                <div className="space-y-2">
                  {analysis.layers.map((l: WatermarkLayer) => {
                    const isPreviewing =
                      preview?.target.type === 'layer' && preview.target.id === l.ocgRef;
                    return (
                      <div key={l.ocgRef} className="space-y-2">
                        <div
                          className={`rounded-xl border p-3 transition-colors ${
                            isPreviewing
                              ? 'border-indigo-500 dark:border-indigo-400 bg-indigo-50/40 dark:bg-indigo-950/25'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <label className="min-h-[44px] min-w-[36px] flex items-start justify-center pt-1 cursor-pointer shrink-0">
                              <input
                                type="checkbox"
                                checked={Boolean(layerOn[l.ocgRef])}
                                onChange={(e) =>
                                  setLayerOn((prev) => ({
                                    ...prev,
                                    [l.ocgRef]: e.target.checked,
                                  }))
                                }
                                className="w-5 h-5 rounded accent-indigo-600"
                              />
                            </label>

                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-md ${
                                    l.preselect
                                      ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                                      : 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {l.preselect ? 'Repeating layer' : 'Layer'}
                                </span>
                                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white break-words">
                                  {l.name}
                                </span>
                              </div>

                              <div className="text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                                {l.items.length} drawing(s) · {l.pageCount} of {analysis.N} pages
                              </div>
                            </div>

                            <button
                              type="button"
                              aria-pressed={isPreviewing}
                              onClick={() => togglePreview('layer', l.ocgRef)}
                              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border shrink-0 whitespace-nowrap transition-colors ${
                                isPreviewing
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-500'
                              }`}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{isPreviewing ? 'Active' : 'Preview'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Mobile & Tablet Inline Preview right beneath selected layer */}
                        {isPreviewing && (
                          <div className="lg:hidden">
                            <WatermarkLayerPreviewPanel
                              srcBytes={file?.bytes || null}
                              srcDoc={doc}
                              analysis={analysis}
                              preview={preview}
                              onChangeMode={handleModeChange}
                              onChangeCursor={handleCursorChange}
                              onClose={() => setPreview(null)}
                              compact
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={removing}
              onClick={handleRemoveSelected}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-rose-600 hover:bg-rose-500 text-white disabled:opacity-40 transition-colors"
            >
              <Eraser className="w-4 h-4" />
              <span>{removing ? 'Removing & Verifying…' : 'Remove Selected'}</span>
            </button>
          </div>

          {/* Right Column (Desktop Split-Pane): Sticky Separate Preview */}
          <div className="hidden lg:block lg:col-span-5 min-w-0 lg:sticky lg:top-4">
            <WatermarkLayerPreviewPanel
              srcBytes={file?.bytes || null}
              srcDoc={doc}
              analysis={analysis}
              preview={preview}
              onChangeMode={handleModeChange}
              onChangeCursor={handleCursorChange}
              onClose={() => setPreview(null)}
            />
          </div>
        </div>
      )}

      {reportText && (
        <div
          className={`flex items-start gap-2 p-3 rounded-xl border text-xs font-semibold ${
            remainingAfterVerify === 0
              ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300'
              : 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-300'
          }`}
        >
          {remainingAfterVerify === 0 ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span className="font-mono tabular-nums">{reportText}</span>
        </div>
      )}

      {error && (
        <p className="text-xs font-bold text-rose-600 dark:text-rose-400" role="alert">
          {error}
        </p>
      )}

      <PdfOutputList
        artifacts={outputs}
        sourceToolLabel="Cleaned"
        onSaveToRam={onSaveToRam}
        onClearOutputs={() => setOutputs([])}
      />
    </div>
  );
};
