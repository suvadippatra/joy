import React, { useState, useRef, useEffect } from 'react';
import {
  Lock,
  Unlock,
  Image as ImageIcon,
  ShieldCheck,
  Play,
  Contrast,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { PdfOutputArtifact, PdfRamFile } from '../../types/pdfTools';
import {
  renderPdfPagePreview,
  runPdfAddWatermark,
  runPdfColorInvert,
  runPdfToImages,
  runPdfUnlock,
  runPdfVerifiedStamp,
} from '../../utils/pdfToolsEngine';
import { getUnlockedWatermarkDataUrl } from '../../utils/watermarkVault';
import {
  deleteWatermarkTemplate,
  hasWatermarkTemplate,
  loadWatermarkTemplate,
  SavedWatermarkTemplate,
  saveWatermarkTemplate,
} from '../../utils/watermarkTemplateCache';
import { ActivePdfFile, PdfOutputList, PdfSingleFilePicker } from './PdfToolShared';
import { WatermarkPasswordModal } from './WatermarkPasswordModal';
export { RemoveWatermarkToolView } from './RemoveWatermarkToolView';

interface SubToolProps {
  sessionFiles: PdfRamFile[];
  onSaveToRam: (file: PdfRamFile) => void;
}

// ============================================================================
// 7. ADD WATERMARK VIEW (Source-First: Text / Custom Image / Saved Template / Protected Default)
// ============================================================================
type WatermarkSourceMode = 'none' | 'text' | 'image' | 'saved' | 'vault';

function tintSvgDataUrl(svgDataUrl: string, tintHex: string): string {
  if (!tintHex || !svgDataUrl.startsWith('data:image/svg+xml;base64,')) {
    return svgDataUrl;
  }
  try {
    const b64 = svgDataUrl.replace('data:image/svg+xml;base64,', '');
    let svgText = atob(b64);
    svgText = svgText.replace(/fill="(?!none)[^"]*"/gi, `fill="${tintHex}"`);
    return `data:image/svg+xml;base64,${btoa(svgText)}`;
  } catch {
    return svgDataUrl;
  }
}

export const AddWatermarkToolView: React.FC<SubToolProps> = ({ sessionFiles, onSaveToRam }) => {
  const imgInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<ActivePdfFile | null>(null);
  const [mode, setMode] = useState<WatermarkSourceMode>('none');

  const [text, setText] = useState('CONFIDENTIAL');
  const [fontSize, setFontSize] = useState(44);
  const [textColor, setTextColor] = useState('#1e293b');

  const [imgBytes, setImgBytes] = useState<Uint8Array | undefined>(undefined);
  const [imgMime, setImgMime] = useState<string>('image/png');
  const [imgName, setImgName] = useState<string>('');
  const [imgPreviewUrl, setImgPreviewUrl] = useState<string>('');

  const [savedTemplate, setSavedTemplate] = useState<SavedWatermarkTemplate | null>(null);
  const [hasSaved, setHasSaved] = useState(false);
  const [templateNotice, setTemplateNotice] = useState('');

  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [vaultSvgUrl, setVaultSvgUrl] = useState<string>(() => getUnlockedWatermarkDataUrl());
  const [vaultTint, setVaultTint] = useState('#4f46e5');

  const [scalePercent, setScalePercent] = useState(42);
  const [opacity, setOpacity] = useState(0.22);
  const [rotationDeg, setRotationDeg] = useState(-35);
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(50);
  const [pageRange, setPageRange] = useState('all');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [outputs, setOutputs] = useState<PdfOutputArtifact[]>([]);

  useEffect(() => {
    hasWatermarkTemplate().then(setHasSaved).catch(() => setHasSaved(false));
  }, []);

  useEffect(() => {
    return () => {
      if (imgPreviewUrl && imgPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(imgPreviewUrl);
      }
    };
  }, [imgPreviewUrl]);

  const handleImageUpload = async (f: File) => {
    const buf = await f.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const mime = f.type || 'image/png';
    if (imgPreviewUrl && imgPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(imgPreviewUrl);
    }
    const url = URL.createObjectURL(new Blob([bytes.slice(0)], { type: mime }));
    setImgBytes(bytes);
    setImgMime(mime);
    setImgName(f.name);
    setImgPreviewUrl(url);
    setTemplateNotice('');
    setError('');
  };

  const handleRemoveCustomImage = () => {
    if (imgPreviewUrl && imgPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(imgPreviewUrl);
    }
    setImgBytes(undefined);
    setImgName('');
    setImgPreviewUrl('');
    setTemplateNotice('');
    if (imgInputRef.current) imgInputRef.current.value = '';
  };

  const handleSaveTemplateOffline = async () => {
    if (!imgBytes) return;
    try {
      await saveWatermarkTemplate(imgBytes, imgMime, imgName || 'Custom Watermark');
      const loaded = await loadWatermarkTemplate();
      setSavedTemplate(loaded);
      setHasSaved(true);
      setTemplateNotice('Saved offline in browser template cache.');
    } catch (e: any) {
      setError(e?.message || 'Could not save template offline.');
    }
  };

  const handleSelectMode = async (nextMode: WatermarkSourceMode) => {
    setError('');
    setTemplateNotice('');
    if (nextMode === 'vault') {
      const existing = getUnlockedWatermarkDataUrl();
      if (existing) {
        setVaultSvgUrl(existing);
        setMode('vault');
      } else {
        setVaultModalOpen(true);
      }
      return;
    }
    if (nextMode === 'saved') {
      setMode('saved');
      const loaded = await loadWatermarkTemplate();
      setSavedTemplate(loaded);
      setHasSaved(Boolean(loaded));
      return;
    }
    setMode(nextMode);
  };

  const handleDeleteSavedTemplate = async () => {
    await deleteWatermarkTemplate();
    setSavedTemplate(null);
    setHasSaved(false);
    setTemplateNotice('Saved template removed from offline cache.');
  };

  const applyPosPreset = (x: number, y: number, rot: number) => {
    setPosX(x);
    setPosY(y);
    setRotationDeg(rot);
  };

  const sourceReady =
    (mode === 'text' && text.trim().length > 0) ||
    (mode === 'image' && Boolean(imgBytes && imgPreviewUrl)) ||
    (mode === 'saved' && Boolean(savedTemplate)) ||
    (mode === 'vault' && Boolean(vaultSvgUrl));

  const tintedVaultPreview = vaultSvgUrl ? tintSvgDataUrl(vaultSvgUrl, vaultTint) : '';

  const handleRun = async () => {
    if (!file || !sourceReady || mode === 'none') return;
    setBusy(true);
    setError('');
    try {
      const out = await runPdfAddWatermark(file.bytes, {
        mode,
        text,
        fontSize,
        textColorHex: textColor,
        imageBytes: mode === 'saved' ? savedTemplate?.bytes : imgBytes,
        imageMime: mode === 'saved' ? savedTemplate?.mime : imgMime,
        vaultTintHex: vaultTint,
        scalePercent,
        opacity,
        rotationDeg,
        posXPercent: posX,
        posYPercent: posY,
        pageRange,
        baseName: file.name,
      });
      setOutputs([out]);
    } catch (e: any) {
      setError(e?.message || 'Failed to apply watermark');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-4">
      <PdfSingleFilePicker
        activeFile={file}
        onSelectFile={(f) => {
          setFile(f);
          setOutputs([]);
        }}
        sessionFiles={sessionFiles}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        <div className="lg:col-span-2 min-w-0 space-y-3">
          {/* Step 1: Source-First Selection */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
              1. Choose Watermark Source
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'none', label: 'None' },
                  { id: 'text', label: 'Text' },
                  { id: 'image', label: 'Custom Image' },
                  { id: 'saved', label: hasSaved ? 'Saved Template' : 'Saved Template (Empty)' },
                  { id: 'vault', label: vaultSvgUrl ? 'Protected Default (Unlocked)' : 'Protected Default' },
                ] as Array<{ id: WatermarkSourceMode; label: string }>
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelectMode(m.id)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                    mode === m.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {mode === 'none' && (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              Select a watermark source above first. Placement, size, opacity, and rotation controls appear once a source is ready.
            </div>
          )}

          {mode === 'text' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label className="sm:col-span-2 block p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <span className="text-[11px] font-bold text-slate-500 block">Watermark Text</span>
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Enter watermark text"
                  className="mt-1 w-full text-xs font-bold bg-transparent text-slate-900 dark:text-white focus:outline-none"
                />
              </label>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <label className="flex-1">
                  <span className="text-[11px] font-bold text-slate-500 block">Size (pt)</span>
                  <input
                    type="number"
                    min={10}
                    max={140}
                    value={fontSize}
                    onChange={(e) => setFontSize(parseInt(e.target.value, 10) || 36)}
                    className="mt-1 w-full text-xs font-bold bg-transparent"
                  />
                </label>
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  className="w-7 h-7 rounded cursor-pointer border-0"
                  title="Text Color"
                />
              </div>
            </div>
          )}

          {mode === 'image' && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
              <input
                ref={imgInputRef}
                type="file"
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImageUpload(f);
                }}
              />
              {!imgBytes ? (
                <button
                  type="button"
                  onClick={() => imgInputRef.current?.click()}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>Upload Watermark Image (PNG / JPG / SVG / WebP)</span>
                </button>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate max-w-full sm:max-w-xs">
                      {imgName || 'Custom Image Ready'}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => imgInputRef.current?.click()}
                        className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-indigo-500"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Replace</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveCustomImage}
                        className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-500/20"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveTemplateOffline}
                        className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Save Template (Offline)</span>
                      </button>
                    </div>
                  </div>

                  <label className="flex items-center gap-3 text-xs font-bold text-slate-700 dark:text-slate-200 min-w-0">
                    <span className="whitespace-nowrap shrink-0">Scale: {scalePercent}%</span>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={scalePercent}
                      onChange={(e) => setScalePercent(parseInt(e.target.value, 10))}
                      className="flex-1 min-w-0 w-full"
                    />
                  </label>
                </div>
              )}
            </div>
          )}

          {mode === 'saved' && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
              {!savedTemplate ? (
                <div className="text-xs text-slate-600 dark:text-slate-400 space-y-2">
                  <p>
                    No offline watermark template is cached yet. Switch to <strong>Custom Image</strong>, upload your logo, and click <strong>Save Template (Offline)</strong>.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 min-w-0 max-w-full truncate">
                      <Bookmark className="w-4 h-4 shrink-0" />
                      <span className="truncate">{savedTemplate.name} (Offline Cache)</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleDeleteSavedTemplate}
                      className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-500/20"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Saved Template</span>
                    </button>
                  </div>
                  <label className="flex items-center gap-3 text-xs font-bold text-slate-700 dark:text-slate-200 min-w-0">
                    <span className="whitespace-nowrap shrink-0">Scale: {scalePercent}%</span>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={scalePercent}
                      onChange={(e) => setScalePercent(parseInt(e.target.value, 10))}
                      className="flex-1 min-w-0 w-full"
                    />
                  </label>
                </div>
              )}
            </div>
          )}

          {mode === 'vault' && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              {!vaultSvgUrl ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    Protected Default watermark is locked.
                  </span>
                  <button
                    type="button"
                    onClick={() => setVaultModalOpen(true)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Enter Password</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck className="w-4 h-4" /> Protected Default Ready
                  </span>
                  <div className="flex flex-wrap items-center gap-3 min-w-0">
                    <label className="flex items-center gap-1.5 text-xs font-bold">
                      <span>Tint</span>
                      <input
                        type="color"
                        value={vaultTint}
                        onChange={(e) => setVaultTint(e.target.value)}
                        className="w-7 h-7 rounded cursor-pointer"
                      />
                    </label>
                    <label className="flex items-center gap-2 text-xs font-bold min-w-0">
                      <span className="whitespace-nowrap">Scale {scalePercent}%</span>
                      <input
                        type="range"
                        min={10}
                        max={95}
                        value={scalePercent}
                        onChange={(e) => setScalePercent(parseInt(e.target.value, 10))}
                        className="w-24 min-w-0"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}

          {templateNotice && (
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {templateNotice}
            </p>
          )}

          {/* Step 2: Placement & Opacity Controls — Hidden until selected source is ready */}
          {sourceReady && (
            <>
              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <label className="min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-bold text-slate-500 block font-mono tabular-nums truncate">
                    Opacity ({Math.round(opacity * 100)}%)
                  </span>
                  <input
                    type="range"
                    min={0.04}
                    max={0.95}
                    step={0.02}
                    value={opacity}
                    onChange={(e) => setOpacity(parseFloat(e.target.value))}
                    className="mt-1.5 w-full min-w-0"
                  />
                </label>

                <label className="min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-bold text-slate-500 block font-mono tabular-nums truncate">
                    Angle ({rotationDeg}°)
                  </span>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={5}
                    value={rotationDeg}
                    onChange={(e) => setRotationDeg(parseInt(e.target.value, 10))}
                    className="mt-1.5 w-full min-w-0"
                  />
                </label>

                <label className="min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-bold text-slate-500 block font-mono tabular-nums truncate">
                    X / Y ({posX}% / {posY}%)
                  </span>
                  <div className="mt-1 flex items-center gap-1 min-w-0">
                    <input
                      type="number"
                      min={5}
                      max={95}
                      value={posX}
                      onChange={(e) => setPosX(parseInt(e.target.value, 10) || 50)}
                      className="flex-1 min-w-0 w-full text-xs font-bold bg-white dark:bg-slate-900 px-1 py-0.5 rounded border border-slate-200 dark:border-slate-700"
                    />
                    <input
                      type="number"
                      min={5}
                      max={95}
                      value={posY}
                      onChange={(e) => setPosY(parseInt(e.target.value, 10) || 50)}
                      className="flex-1 min-w-0 w-full text-xs font-bold bg-white dark:bg-slate-900 px-1 py-0.5 rounded border border-slate-200 dark:border-slate-700"
                    />
                  </div>
                </label>

                <label className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-bold text-slate-500 block">Pages</span>
                  <input
                    type="text"
                    value={pageRange}
                    onChange={(e) => setPageRange(e.target.value)}
                    placeholder="all or 1-3"
                    className="mt-1 w-full text-xs font-mono bg-transparent text-slate-900 dark:text-white focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { label: 'Diagonal', x: 50, y: 50, r: -35 },
                    { label: 'Center', x: 50, y: 50, r: 0 },
                    { label: 'Top-Right', x: 78, y: 16, r: 0 },
                    { label: 'Bottom-Right', x: 78, y: 84, r: 0 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => applyPosPreset(p.x, p.y, p.r)}
                      className="min-h-[36px] px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/50"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={!file || busy}
                  onClick={handleRun}
                  className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{busy ? 'Applying…' : 'Apply Watermark'}</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Live A4 Proportional Preview Box (Visible when source is ready) */}
        {sourceReady && (
          <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <div className="relative w-36 h-52 bg-white text-slate-900 rounded shadow-md border border-slate-300 overflow-hidden select-none">
              <div className="p-2.5 space-y-1.5 opacity-25 pointer-events-none">
                <div className="h-1.5 bg-slate-400 rounded w-3/4" />
                <div className="h-1 bg-slate-300 rounded w-full" />
                <div className="h-1 bg-slate-300 rounded w-5/6" />
                <div className="h-1 bg-slate-300 rounded w-full" />
                <div className="h-1 bg-slate-300 rounded w-2/3" />
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: `${posX}%`,
                  top: `${posY}%`,
                  transform: `translate(-50%, -50%) rotate(${rotationDeg}deg)`,
                  opacity,
                  width: mode === 'text' ? 'auto' : `${scalePercent}%`,
                }}
                className="pointer-events-none flex items-center justify-center"
              >
                {mode === 'text' ? (
                  <span
                    style={{
                      color: textColor,
                      fontSize: `${Math.max(8, Math.round(fontSize * 0.25))}px`,
                    }}
                    className="font-extrabold whitespace-nowrap tracking-wider"
                  >
                    {text || 'WATERMARK'}
                  </span>
                ) : mode === 'image' && imgPreviewUrl ? (
                  <img src={imgPreviewUrl} alt="WM" className="w-full h-auto object-contain" />
                ) : mode === 'saved' && savedTemplate?.dataUrl ? (
                  <img
                    src={savedTemplate.dataUrl}
                    alt="Saved Template WM"
                    className="w-full h-auto object-contain"
                  />
                ) : mode === 'vault' && tintedVaultPreview ? (
                  <img
                    src={tintedVaultPreview}
                    alt="Vault WM"
                    className="w-full h-auto object-contain"
                  />
                ) : null}
              </div>
            </div>
          </div>
        )}
      </div>

      {error && <p className="text-xs font-bold text-rose-500">{error}</p>}

      <PdfOutputList
        artifacts={outputs}
        sourceToolLabel="Watermark"
        onSaveToRam={onSaveToRam}
        onClearOutputs={() => setOutputs([])}
      />

      <WatermarkPasswordModal
        open={vaultModalOpen}
        onClose={() => setVaultModalOpen(false)}
        onUnlocked={(svgUrl) => {
          setVaultSvgUrl(svgUrl);
          setMode('vault');
          setVaultModalOpen(false);
        }}
      />
    </div>
  );
};



// ============================================================================
// 9. VERIFIED STAMP VIEW
// ============================================================================
export const VerifiedStampToolView: React.FC<SubToolProps> = ({ sessionFiles, onSaveToRam }) => {
  const [file, setFile] = useState<ActivePdfFile | null>(null);
  const [label, setLabel] = useState('VERIFIED');
  const [subText, setSubText] = useState('Original Checked');
  const [includeDate, setIncludeDate] = useState(true);
  const [colorTheme, setColorTheme] = useState<'green' | 'blue' | 'red'>('green');
  const [position, setPosition] = useState<'br' | 'bl' | 'tr' | 'tl'>('br');
  const [sizePt, setSizePt] = useState(125);
  const [pageRange, setPageRange] = useState('all');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [outputs, setOutputs] = useState<PdfOutputArtifact[]>([]);

  const handleRun = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const out = await runPdfVerifiedStamp(file.bytes, {
        label,
        subText,
        includeDate,
        colorTheme,
        position,
        sizePt,
        pageRange,
        baseName: file.name,
      });
      setOutputs([out]);
    } catch (e: any) {
      setError(e?.message || 'Stamp failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-4">
      <PdfSingleFilePicker
        activeFile={file}
        onSelectFile={(f) => {
          setFile(f);
          setOutputs([]);
        }}
        sessionFiles={sessionFiles}
      />

      <div className="flex flex-wrap items-center gap-1.5">
        {['VERIFIED', 'SELF ATTESTED', 'APPROVED', 'TRUE COPY'].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setLabel(preset)}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border whitespace-nowrap ${
              label === preset
                ? 'bg-teal-600 text-white border-teal-600'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            {preset}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 min-[460px]:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <label className="min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-bold text-slate-500 block truncate">Stamp Heading</span>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="mt-1 w-full min-w-0 text-xs font-bold bg-transparent text-slate-900 dark:text-white focus:outline-none"
          />
        </label>

        <label className="min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-bold text-slate-500 block truncate">Sub-Text Note</span>
          <input
            type="text"
            value={subText}
            onChange={(e) => setSubText(e.target.value)}
            className="mt-1 w-full min-w-0 text-xs font-bold bg-transparent text-slate-900 dark:text-white focus:outline-none"
          />
        </label>

        <label className="min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-bold text-slate-500 block truncate">Corner & Ink</span>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 min-w-0">
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value as any)}
              className="flex-1 min-w-0 text-xs font-bold bg-transparent"
            >
              <option value="br">Bottom-Right</option>
              <option value="bl">Bottom-Left</option>
              <option value="tr">Top-Right</option>
              <option value="tl">Top-Left</option>
            </select>
            <select
              value={colorTheme}
              onChange={(e) => setColorTheme(e.target.value as any)}
              className="text-xs font-bold bg-transparent"
            >
              <option value="green">Green</option>
              <option value="blue">Blue</option>
              <option value="red">Red</option>
            </select>
          </div>
        </label>

        <div className="min-w-0 flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <label className="inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={includeDate}
              onChange={(e) => setIncludeDate(e.target.checked)}
              className="rounded text-teal-600"
            />
            <span>Date</span>
          </label>
          <button
            type="button"
            disabled={!file || busy}
            onClick={handleRun}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white disabled:opacity-40 whitespace-nowrap"
          >
            {busy ? 'Stamping…' : 'Stamp PDF'}
          </button>
        </div>
      </div>

      {error && <p className="text-xs font-bold text-rose-500">{error}</p>}

      <PdfOutputList
        artifacts={outputs}
        sourceToolLabel="Stamp"
        onSaveToRam={onSaveToRam}
        onClearOutputs={() => setOutputs([])}
      />
    </div>
  );
};

// ============================================================================
// 10. UNLOCK PDF VIEW
// ============================================================================
export const UnlockPdfToolView: React.FC<SubToolProps> = ({ sessionFiles, onSaveToRam }) => {
  const [file, setFile] = useState<ActivePdfFile | null>(null);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [outputs, setOutputs] = useState<PdfOutputArtifact[]>([]);

  const handleRun = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const out = await runPdfUnlock(file.bytes, password, file.name);
      setOutputs([out]);
    } catch (e: any) {
      setError(e?.message || 'Failed to unlock PDF. Verify password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-4">
      <PdfSingleFilePicker
        activeFile={file}
        onSelectFile={(f) => {
          setFile(f);
          setOutputs([]);
        }}
        sessionFiles={sessionFiles}
      />

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full min-w-0">
        <div className="relative flex-1 min-w-0 w-full">
          <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleRun()}
            placeholder="Document password (or leave blank for owner-locked PDFs)"
            className="w-full min-w-0 pl-8 pr-3 py-2 rounded-xl text-xs font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          />
        </div>
        <button
          type="button"
          disabled={!file || busy}
          onClick={handleRun}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-500 text-white disabled:opacity-40 shrink-0 whitespace-nowrap"
        >
          <Unlock className="w-3.5 h-3.5" />
          <span>{busy ? 'Unlocking…' : 'Unlock & Save Copy'}</span>
        </button>
      </div>

      {error && <p className="text-xs font-bold text-rose-500">{error}</p>}

      <PdfOutputList
        artifacts={outputs}
        sourceToolLabel="Unlock"
        onSaveToRam={onSaveToRam}
        onClearOutputs={() => setOutputs([])}
      />
    </div>
  );
};

// ============================================================================
// 11. PDF TO IMAGE VIEW
// ============================================================================
export const PdfToImageToolView: React.FC<SubToolProps> = ({ sessionFiles }) => {
  const [file, setFile] = useState<ActivePdfFile | null>(null);
  const [dpi, setDpi] = useState<72 | 150 | 300>(150);
  const [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const [pageRange, setPageRange] = useState('all');
  const [progress, setProgress] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [outputs, setOutputs] = useState<PdfOutputArtifact[]>([]);

  const handleRun = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    setProgress('Starting…');
    try {
      const res = await runPdfToImages(
        file.bytes,
        {
          dpi,
          format,
          pageRange,
          baseName: file.name,
        },
        (done, total) => setProgress(`Rendered ${done}/${total}`)
      );
      setOutputs(res);
      setProgress('');
    } catch (e: any) {
      setError(e?.message || 'Image rendering failed');
      setProgress('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-4">
      <PdfSingleFilePicker
        activeFile={file}
        onSelectFile={(f) => {
          setFile(f);
          setOutputs([]);
        }}
        sessionFiles={sessionFiles}
      />

      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <label className="min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-bold text-slate-500 block truncate">Resolution (DPI)</span>
          <select
            value={dpi}
            onChange={(e) => setDpi(parseInt(e.target.value, 10) as 72 | 150 | 300)}
            className="mt-1 w-full min-w-0 text-xs font-bold bg-transparent"
          >
            <option value={72}>72 DPI (Screen)</option>
            <option value={150}>150 DPI (Standard)</option>
            <option value={300}>300 DPI (Print HQ)</option>
          </select>
        </label>

        <label className="min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-bold text-slate-500 block truncate">Format</span>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as 'png' | 'jpeg')}
            className="mt-1 w-full min-w-0 text-xs font-bold bg-transparent"
          >
            <option value="png">PNG (Lossless)</option>
            <option value="jpeg">JPEG (Compact)</option>
          </select>
        </label>

        <label className="min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-bold text-slate-500 block truncate">Pages</span>
          <input
            type="text"
            value={pageRange}
            onChange={(e) => setPageRange(e.target.value)}
            placeholder="all or 1-3"
            className="mt-1 w-full min-w-0 text-xs font-mono bg-transparent"
          />
        </label>

        <div className="min-w-0 flex items-center justify-end p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            disabled={!file || busy}
            onClick={handleRun}
            className="w-full py-1.5 px-3 rounded-xl text-xs font-bold bg-fuchsia-600 hover:bg-fuchsia-500 text-white disabled:opacity-40 whitespace-nowrap"
          >
            {busy ? progress || 'Rendering…' : 'Render Images'}
          </button>
        </div>
      </div>

      {error && <p className="text-xs font-bold text-rose-500">{error}</p>}

      <PdfOutputList
        artifacts={outputs}
        sourceToolLabel="PDF2Img"
        onClearOutputs={() => setOutputs([])}
      />
    </div>
  );
};

// ============================================================================
// 12. COLOUR INVERT (Dark Mode Reader & Inverted PDF Exporter)
// ============================================================================
export const ColorInvertToolView: React.FC<SubToolProps> = ({ sessionFiles, onSaveToRam }) => {
  const [file, setFile] = useState<ActivePdfFile | null>(null);
  const [dpi, setDpi] = useState<100 | 150 | 200>(150);
  const [pageRange, setPageRange] = useState('all');
  const [previewPage, setPreviewPage] = useState(1);
  const [invertPreview, setInvertPreview] = useState(true);
  const [previewDataUrl, setPreviewDataUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [outputs, setOutputs] = useState<PdfOutputArtifact[]>([]);

  useEffect(() => {
    if (!file || file.info.pageCount === 0) {
      setPreviewDataUrl('');
      return;
    }
    let cancelled = false;
    renderPdfPagePreview(file.bytes, previewPage, 1.15, invertPreview)
      .then((res) => {
        if (!cancelled) setPreviewDataUrl(res.dataUrl);
      })
      .catch(() => {
        if (!cancelled) setPreviewDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [file, previewPage, invertPreview]);

  const handleExportPdf = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    setProgress('Inverting…');
    try {
      const out = await runPdfColorInvert(
        file.bytes,
        dpi,
        pageRange,
        file.name,
        (done, total) => setProgress(`Page ${done}/${total}`)
      );
      setOutputs([out]);
      setProgress('');
    } catch (e: any) {
      setError(e?.message || 'Color inversion failed');
      setProgress('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-4">
      <PdfSingleFilePicker
        activeFile={file}
        onSelectFile={(f) => {
          setFile(f);
          setPreviewPage(1);
          setOutputs([]);
        }}
        sessionFiles={sessionFiles}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 min-w-0">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setInvertPreview((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border whitespace-nowrap ${
              invertPreview
                ? 'bg-slate-900 text-white border-slate-700 dark:bg-indigo-600'
                : 'bg-white text-slate-800 border-slate-200'
            }`}
          >
            <Contrast className="w-3.5 h-3.5" />
            <span>{invertPreview ? 'Inverted Preview: ON' : 'Normal View'}</span>
          </button>

          <select
            value={dpi}
            onChange={(e) => setDpi(parseInt(e.target.value, 10) as 100 | 150 | 200)}
            className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 min-w-0"
          >
            <option value={100}>100 DPI (Fast)</option>
            <option value={150}>150 DPI (Balanced)</option>
            <option value={200}>200 DPI (Crisp)</option>
          </select>

          <input
            type="text"
            value={pageRange}
            onChange={(e) => setPageRange(e.target.value)}
            placeholder="all or 1-5"
            className="w-24 min-w-0 text-xs font-mono px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
          />
        </div>

        <button
          type="button"
          disabled={!file || busy}
          onClick={handleExportPdf}
          className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 whitespace-nowrap shrink-0"
        >
          {busy ? progress || 'Building…' : 'Export Inverted PDF'}
        </button>
      </div>

      {file && previewDataUrl && (
        <div className="flex flex-col items-center p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <button
              type="button"
              disabled={previewPage <= 1}
              onClick={() => setPreviewPage((p) => Math.max(1, p - 1))}
              className="p-1 rounded bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span>
              Page {previewPage} / {file.info.pageCount}
            </span>
            <button
              type="button"
              disabled={previewPage >= file.info.pageCount}
              onClick={() => setPreviewPage((p) => Math.min(file.info.pageCount, p + 1))}
              className="p-1 rounded bg-slate-800 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <img
            src={previewDataUrl}
            alt={`Inverted Page ${previewPage}`}
            className="max-h-96 w-auto rounded shadow-lg border border-slate-700"
          />
        </div>
      )}

      {error && <p className="text-xs font-bold text-rose-500">{error}</p>}

      <PdfOutputList
        artifacts={outputs}
        sourceToolLabel="Invert"
        onSaveToRam={onSaveToRam}
        onClearOutputs={() => setOutputs([])}
      />
    </div>
  );
};
