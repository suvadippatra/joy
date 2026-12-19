import React, { useState, useRef } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  Copy,
  RotateCcw,
  Plus,
  Play,
  ArrowLeftRight,
} from 'lucide-react';
import { PdfOutputArtifact, PdfRamFile } from '../../types/pdfTools';
import {
  formatByteSize,
  inspectPdfBytes,
  runBookletImposition,
  runPdfCompress,
  runPdfMerge,
  runPdfNup,
  runPdfRearrange,
  runPdfSplit,
} from '../../utils/pdfToolsEngine';
import { ActivePdfFile, PdfOutputList, PdfSingleFilePicker } from './PdfToolShared';

interface SubToolProps {
  sessionFiles: PdfRamFile[];
  onSaveToRam: (file: PdfRamFile) => void;
}

// ============================================================================
// 1. BOOKLET IMPOSITION VIEW
// ============================================================================
export const BookletToolView: React.FC<SubToolProps> = ({ sessionFiles, onSaveToRam }) => {
  const [file, setFile] = useState<ActivePdfFile | null>(null);
  const [sigs, setSigs] = useState<number>(1);
  const [spineGap, setSpineGap] = useState<number>(4);
  const [outerMargin, setOuterMargin] = useState<number>(5);
  const [drawGuides, setDrawGuides] = useState<boolean>(true);
  const [includeSteps, setIncludeSteps] = useState<boolean>(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState('');
  const [outputs, setOutputs] = useState<PdfOutputArtifact[]>([]);

  const handleRun = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const res = await runBookletImposition(file.bytes, {
        sheetsPerSignature: sigs,
        spineGapMm: spineGap,
        outerMarginMm: outerMargin,
        drawGuides,
        includeStep1And2: includeSteps,
        baseName: file.name,
      });
      setOutputs(res.artifacts);
      setSummary(res.summary);
    } catch (e: any) {
      setError(e?.message || 'Booklet imposition failed');
    } finally {
      setBusy(false);
    }
  };

  const cap = sigs * 4;
  const needPad = file ? (cap - (file.info.pageCount % cap)) % cap : 0;

  return (
    <div className="w-full min-w-0 space-y-4">
      <PdfSingleFilePicker
        activeFile={file}
        onSelectFile={(f) => {
          setFile(f);
          setOutputs([]);
          setSummary('');
        }}
        sessionFiles={sessionFiles}
      />

      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <label className="block min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block truncate">
            Sheets / Sig (4n)
          </span>
          <input
            type="number"
            min={1}
            max={20}
            value={sigs}
            onChange={(e) => setSigs(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="mt-1 w-full min-w-0 text-sm font-bold bg-transparent text-slate-900 dark:text-white focus:outline-none"
          />
        </label>

        <label className="block min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block truncate">
            Spine Gap (mm)
          </span>
          <input
            type="number"
            min={0}
            max={30}
            step={0.5}
            value={spineGap}
            onChange={(e) => setSpineGap(Math.max(0, parseFloat(e.target.value) || 0))}
            className="mt-1 w-full min-w-0 text-sm font-bold bg-transparent text-slate-900 dark:text-white focus:outline-none"
          />
        </label>

        <label className="block min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block truncate">
            Outer Margin (mm)
          </span>
          <input
            type="number"
            min={0}
            max={30}
            step={0.5}
            value={outerMargin}
            onChange={(e) => setOuterMargin(Math.max(0, parseFloat(e.target.value) || 0))}
            className="mt-1 w-full min-w-0 text-sm font-bold bg-transparent text-slate-900 dark:text-white focus:outline-none"
          />
        </label>

        <div className="min-w-0 flex flex-col justify-center gap-1.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={drawGuides}
              onChange={(e) => setDrawGuides(e.target.checked)}
              className="rounded text-indigo-600"
            />
            <span>Fold & Sig Guides</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={includeSteps}
              onChange={(e) => setIncludeSteps(e.target.checked)}
              className="rounded text-indigo-600"
            />
            <span>Step 1 & 2 PDFs</span>
          </label>
        </div>
      </div>

      {file && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/50 text-xs font-bold text-indigo-900 dark:text-indigo-200">
          <span>
            {file.info.pageCount}p + {needPad} blank pad → {file.info.pageCount + needPad} imposed (
            {(file.info.pageCount + needPad) / 4} physical A4 sheets)
          </span>
          <button
            type="button"
            onClick={handleRun}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-xs disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{busy ? 'Imposing…' : 'Generate Booklet'}</span>
          </button>
        </div>
      )}

      {error && <p className="text-xs font-bold text-rose-500">{error}</p>}
      {summary && <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{summary}</p>}

      <PdfOutputList
        artifacts={outputs}
        sourceToolLabel="Booklet"
        onSaveToRam={onSaveToRam}
        onClearOutputs={() => setOutputs([])}
      />
    </div>
  );
};

// ============================================================================
// 2. N-UP SHEET LAYOUT VIEW
// ============================================================================
export const NupToolView: React.FC<SubToolProps> = ({ sessionFiles, onSaveToRam }) => {
  const [file, setFile] = useState<ActivePdfFile | null>(null);
  const [cols, setCols] = useState(2);
  const [rows, setRows] = useState(1);
  const [paperSize, setPaperSize] = useState<'A4' | 'Letter'>('A4');
  const [orientation, setOrientation] = useState<'landscape' | 'portrait'>('landscape');
  const [marginMm, setMarginMm] = useState(8);
  const [gapMm, setGapMm] = useState(4);
  const [drawBorders, setDrawBorders] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [outputs, setOutputs] = useState<PdfOutputArtifact[]>([]);

  const applyPreset = (c: number, r: number, orient: 'landscape' | 'portrait') => {
    setCols(c);
    setRows(r);
    setOrientation(orient);
  };

  const handleRun = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const out = await runPdfNup(file.bytes, {
        cols,
        rows,
        paperSize,
        orientation,
        marginMm,
        gapMm,
        drawCellBorders: drawBorders,
        baseName: file.name,
      });
      setOutputs([out]);
    } catch (e: any) {
      setError(e?.message || 'N-up generation failed');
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
        {[
          { label: '2-up (2×1)', c: 2, r: 1, o: 'landscape' as const },
          { label: '4-up (2×2)', c: 2, r: 2, o: 'portrait' as const },
          { label: '6-up (3×2)', c: 3, r: 2, o: 'landscape' as const },
          { label: '9-up (3×3)', c: 3, r: 3, o: 'portrait' as const },
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => applyPreset(p.c, p.r, p.o)}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap ${
              cols === p.c && rows === p.r
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 min-[440px]:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <label className="block min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-bold text-slate-500 block truncate">Columns × Rows</span>
          <div className="mt-1 flex items-center gap-1.5 min-w-0">
            <input
              type="number"
              min={1}
              max={6}
              value={cols}
              onChange={(e) => setCols(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="flex-1 min-w-0 w-full text-sm font-bold bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700"
            />
            <span className="text-xs font-bold shrink-0">×</span>
            <input
              type="number"
              min={1}
              max={6}
              value={rows}
              onChange={(e) => setRows(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="flex-1 min-w-0 w-full text-sm font-bold bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700"
            />
          </div>
        </label>

        <label className="block min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-bold text-slate-500 block truncate">Sheet Orientation</span>
          <select
            value={`${paperSize}-${orientation}`}
            onChange={(e) => {
              const [ps, or] = e.target.value.split('-');
              setPaperSize(ps as 'A4' | 'Letter');
              setOrientation(or as 'landscape' | 'portrait');
            }}
            className="mt-1 w-full min-w-0 text-xs font-bold bg-transparent text-slate-900 dark:text-white focus:outline-none"
          >
            <option value="A4-landscape">A4 Landscape</option>
            <option value="A4-portrait">A4 Portrait</option>
            <option value="Letter-landscape">Letter Landscape</option>
            <option value="Letter-portrait">Letter Portrait</option>
          </select>
        </label>

        <label className="block min-w-0 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-bold text-slate-500 block truncate">Margin / Spacing (mm)</span>
          <div className="mt-1 flex items-center gap-1.5 min-w-0">
            <input
              type="number"
              min={0}
              max={30}
              value={marginMm}
              onChange={(e) => setMarginMm(Math.max(0, parseFloat(e.target.value) || 0))}
              className="flex-1 min-w-0 w-full text-sm font-bold bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700"
            />
            <input
              type="number"
              min={0}
              max={30}
              value={gapMm}
              onChange={(e) => setGapMm(Math.max(0, parseFloat(e.target.value) || 0))}
              className="flex-1 min-w-0 w-full text-sm font-bold bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700"
            />
          </div>
        </label>

        <div className="min-w-0 flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={drawBorders}
              onChange={(e) => setDrawBorders(e.target.checked)}
              className="rounded text-indigo-600"
            />
            <span>Cell Borders</span>
          </label>
          <button
            type="button"
            disabled={!file || busy}
            onClick={handleRun}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 whitespace-nowrap"
          >
            {busy ? 'Building…' : 'Build N-up'}
          </button>
        </div>
      </div>

      {error && <p className="text-xs font-bold text-rose-500">{error}</p>}

      <PdfOutputList
        artifacts={outputs}
        sourceToolLabel="N-up"
        onSaveToRam={onSaveToRam}
        onClearOutputs={() => setOutputs([])}
      />
    </div>
  );
};

// ============================================================================
// 3. PDF MERGE VIEW
// ============================================================================
interface MergeQueueItem {
  id: string;
  name: string;
  bytes: Uint8Array;
  pageCount: number;
}

export const MergeToolView: React.FC<SubToolProps> = ({ sessionFiles, onSaveToRam }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [queue, setQueue] = useState<MergeQueueItem[]>([]);
  const [outName, setOutName] = useState('merged_output.pdf');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [outputs, setOutputs] = useState<PdfOutputArtifact[]>([]);

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setBusy(true);
    setError('');
    try {
      const added: MergeQueueItem[] = [];
      for (let i = 0; i < fileList.length; i++) {
        const f = fileList[i];
        const bytes = new Uint8Array(await f.arrayBuffer());
        const info = await inspectPdfBytes(bytes);
        added.push({
          id: `mq-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
          name: f.name,
          bytes,
          pageCount: info.pageCount,
        });
      }
      setQueue((prev) => [...prev, ...added]);
    } catch (e: any) {
      setError(e?.message || 'Failed to read PDF');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const addRamFileToQueue = (rf: PdfRamFile) => {
    setQueue((prev) => [
      ...prev,
      {
        id: `mq-ram-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: rf.name,
        bytes: rf.bytes.slice(0),
        pageCount: rf.pageCount,
      },
    ]);
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= queue.length) return;
    setQueue((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const handleMerge = async () => {
    setBusy(true);
    setError('');
    try {
      const artifact = await runPdfMerge(
        queue.map((q) => ({ name: q.name, bytes: q.bytes })),
        outName
      );
      setOutputs([artifact]);
    } catch (e: any) {
      setError(e?.message || 'Merge failed');
    } finally {
      setBusy(false);
    }
  };

  const totalPages = queue.reduce((acc, q) => acc + q.pageCount, 0);

  return (
    <div className="w-full min-w-0 space-y-3.5">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        className="hidden"
        onChange={(e) => handleFilesSelected(e.target.files)}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add PDF Files</span>
        </button>

        {queue.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto min-w-0">
            <input
              type="text"
              value={outName}
              onChange={(e) => setOutName(e.target.value)}
              placeholder="merged_output.pdf"
              className="flex-1 min-w-0 sm:w-48 text-xs font-mono px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            />
            <button
              type="button"
              disabled={queue.length < 2 || busy}
              onClick={handleMerge}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>
                {busy ? 'Merging…' : `Merge ${queue.length} PDFs (${totalPages}p)`}
              </span>
            </button>
          </div>
        )}
      </div>

      {sessionFiles.length > 0 && (
        <div className="w-full max-w-full min-w-0 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <span className="text-[10px] font-bold uppercase text-slate-400 shrink-0 whitespace-nowrap">+ From RAM:</span>
          {sessionFiles.map((rf) => (
            <button
              key={rf.id}
              type="button"
              onClick={() => addRamFileToQueue(rf)}
              className="px-2 py-1 rounded-md text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-slate-700 dark:text-slate-200 shrink-0 whitespace-nowrap"
            >
              + {rf.name} ({rf.pageCount}p)
            </button>
          ))}
        </div>
      )}

      {queue.length > 0 && (
        <div className="space-y-1.5 min-w-0">
          {queue.map((item, idx) => (
            <div
              key={item.id}
              className="min-w-0 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <span className="w-5 h-5 rounded-md bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 text-[11px] font-extrabold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                  {item.name}
                </span>
                <span className="text-[11px] font-semibold text-slate-500 shrink-0">
                  {item.pageCount}p · {formatByteSize(item.bytes.byteLength)}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === queue.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setQueue((prev) => prev.filter((q) => q.id !== item.id))}
                  className="p-1 rounded text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-xs font-bold text-rose-500">{error}</p>}

      <PdfOutputList
        artifacts={outputs}
        sourceToolLabel="Merge"
        onSaveToRam={onSaveToRam}
        onClearOutputs={() => setOutputs([])}
      />
    </div>
  );
};

// ============================================================================
// 4. PDF SPLIT VIEW
// ============================================================================
export const SplitToolView: React.FC<SubToolProps> = ({ sessionFiles, onSaveToRam }) => {
  const [file, setFile] = useState<ActivePdfFile | null>(null);
  const [mode, setMode] = useState<'ranges' | 'interval' | 'extract'>('ranges');
  const [param, setParam] = useState('1-2, 3-4');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [outputs, setOutputs] = useState<PdfOutputArtifact[]>([]);

  const handleRun = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const res = await runPdfSplit(file.bytes, mode, param, file.name);
      setOutputs(res);
    } catch (e: any) {
      setError(e?.message || 'Split failed');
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
          if (f && f.info.pageCount > 1) {
            const mid = Math.ceil(f.info.pageCount / 2);
            setParam(`1-${mid}, ${mid + 1}-${f.info.pageCount}`);
          }
        }}
        sessionFiles={sessionFiles}
      />

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'ranges', label: 'Custom Ranges (Multi-PDF)' },
            { id: 'interval', label: 'Every N Pages' },
            { id: 'extract', label: 'Extract to Single PDF' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setMode(m.id);
              if (m.id === 'interval') setParam('2');
              else if (file) setParam(`1-${Math.min(3, file.info.pageCount)}`);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border whitespace-nowrap ${
              mode === m.id
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full min-w-0">
        <input
          type="text"
          value={param}
          onChange={(e) => setParam(e.target.value)}
          placeholder={
            mode === 'interval' ? 'Pages per chunk (e.g. 2)' : 'Page ranges (e.g. 1-3, 5, 7-9)'
          }
          className="w-full sm:flex-1 min-w-0 text-xs font-mono px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
        />
        <button
          type="button"
          disabled={!file || busy}
          onClick={handleRun}
          className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 shrink-0 whitespace-nowrap"
        >
          {busy ? 'Splitting…' : 'Split PDF'}
        </button>
      </div>

      {error && <p className="text-xs font-bold text-rose-500">{error}</p>}

      <PdfOutputList
        artifacts={outputs}
        sourceToolLabel="Split"
        onSaveToRam={onSaveToRam}
        onClearOutputs={() => setOutputs([])}
      />
    </div>
  );
};

// ============================================================================
// 5. REARRANGE PAGES VIEW
// ============================================================================
export const RearrangeToolView: React.FC<SubToolProps> = ({ sessionFiles, onSaveToRam }) => {
  const [file, setFile] = useState<ActivePdfFile | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [outputs, setOutputs] = useState<PdfOutputArtifact[]>([]);

  const initOrder = (f: ActivePdfFile | null) => {
    setFile(f);
    setOutputs([]);
    if (f && f.info.pageCount > 0) {
      setOrder(Array.from({ length: f.info.pageCount }, (_, i) => i));
    } else {
      setOrder([]);
    }
  };

  const moveChip = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= order.length) return;
    setOrder((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const duplicateChip = (idx: number) => {
    setOrder((prev) => {
      const copy = [...prev];
      copy.splice(idx + 1, 0, prev[idx]);
      return copy;
    });
  };

  const removeChip = (idx: number) => {
    if (order.length <= 1) return;
    setOrder((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleRun = async () => {
    if (!file || order.length === 0) return;
    setBusy(true);
    setError('');
    try {
      const out = await runPdfRearrange(file.bytes, order, file.name);
      setOutputs([out]);
    } catch (e: any) {
      setError(e?.message || 'Rearrange failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-4">
      <PdfSingleFilePicker
        activeFile={file}
        onSelectFile={initOrder}
        sessionFiles={sessionFiles}
      />

      {file && order.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setOrder((prev) => [...prev].reverse())}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" /> Reverse
              </button>
              <button
                type="button"
                onClick={() =>
                  setOrder(Array.from({ length: file.info.pageCount }, (_, i) => i))
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleRun}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white whitespace-nowrap"
            >
              {busy ? 'Saving…' : `Build PDF (${order.length}p)`}
            </button>
          </div>

          <div className="grid grid-cols-2 min-[480px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 max-h-64 overflow-y-auto p-1">
            {order.map((origIdx, posIdx) => (
              <div
                key={`${posIdx}-${origIdx}`}
                className="min-w-0 flex flex-col justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400">#{posIdx + 1}</span>
                  <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                    Page {origIdx + 1}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-0.5 pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
                  <button
                    type="button"
                    disabled={posIdx === 0}
                    onClick={() => moveChip(posIdx, -1)}
                    className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
                    title="Move Left"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    disabled={posIdx === order.length - 1}
                    onClick={() => moveChip(posIdx, 1)}
                    className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
                    title="Move Right"
                  >
                    →
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateChip(posIdx)}
                    className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                    title="Duplicate Page"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={order.length <= 1}
                    onClick={() => removeChip(posIdx)}
                    className="p-1 rounded hover:bg-rose-500/10 text-rose-500 disabled:opacity-30"
                    title="Delete Page"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {error && <p className="text-xs font-bold text-rose-500">{error}</p>}

      <PdfOutputList
        artifacts={outputs}
        sourceToolLabel="Rearrange"
        onSaveToRam={onSaveToRam}
        onClearOutputs={() => setOutputs([])}
      />
    </div>
  );
};

// ============================================================================
// 6. PDF COMPRESS VIEW
// ============================================================================
export const CompressToolView: React.FC<SubToolProps> = ({ sessionFiles, onSaveToRam }) => {
  const [file, setFile] = useState<ActivePdfFile | null>(null);
  const [stripMeta, setStripMeta] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState('');
  const [outputs, setOutputs] = useState<PdfOutputArtifact[]>([]);

  const handleRun = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const res = await runPdfCompress(file.bytes, stripMeta, file.name);
      setOutputs([res.artifact]);
      setReport(
        `Original: ${formatByteSize(res.originalSize)} → Optimized: ${formatByteSize(
          res.artifact.sizeBytes
        )} (${res.savedPercent > 0 ? `-${res.savedPercent}%` : 'Stream Repacked'})`
      );
    } catch (e: any) {
      setError(e?.message || 'Compression failed');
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
          setReport('');
        }}
        sessionFiles={sessionFiles}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
        <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={stripMeta}
            onChange={(e) => setStripMeta(e.target.checked)}
            className="rounded text-indigo-600"
          />
          <span>Strip Document Metadata & Unused Objects</span>
        </label>
        <button
          type="button"
          disabled={!file || busy}
          onClick={handleRun}
          className="px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-40"
        >
          {busy ? 'Compressing…' : 'Compress PDF'}
        </button>
      </div>

      {report && (
        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{report}</p>
      )}
      {error && <p className="text-xs font-bold text-rose-500">{error}</p>}

      <PdfOutputList
        artifacts={outputs}
        sourceToolLabel="Compress"
        onSaveToRam={onSaveToRam}
        onClearOutputs={() => setOutputs([])}
      />
    </div>
  );
};
