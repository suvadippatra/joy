import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  LayoutGrid,
  Combine,
  Scissors,
  ArrowUpDown,
  Minimize2,
  Stamp,
  Eraser,
  BadgeCheck,
  Unlock,
  FileImage,
  Contrast,
  Cpu,
  Trash2,
} from 'lucide-react';
import {
  PDF_TOOLS_CATALOG,
  PdfRamFile,
  PdfToolCategory,
  PdfToolId,
  PdfToolMeta,
} from '../types/pdfTools';
import { formatByteSize } from '../utils/pdfToolsEngine';
import {
  BookletToolView,
  CompressToolView,
  MergeToolView,
  NupToolView,
  RearrangeToolView,
  SplitToolView,
} from '../components/pdfTools/LayoutAndOrgTools';
import {
  AddWatermarkToolView,
  ColorInvertToolView,
  PdfToImageToolView,
  RemoveWatermarkToolView,
  UnlockPdfToolView,
  VerifiedStampToolView,
} from '../components/pdfTools/SecurityAndRenderTools';

const TOOL_ICON_MAP: Record<PdfToolId, React.ComponentType<{ className?: string }>> = {
  booklet: BookOpen,
  nup: LayoutGrid,
  merge: Combine,
  split: Scissors,
  rearrange: ArrowUpDown,
  compress: Minimize2,
  'add-watermark': Stamp,
  'remove-watermark': Eraser,
  stamp: BadgeCheck,
  unlock: Unlock,
  'to-image': FileImage,
  invert: Contrast,
};

const CATEGORIES: PdfToolCategory[] = [
  'Layout & Print',
  'Organize & Optimize',
  'Security & Render',
];

export const PdfToolsPage: React.FC = () => {
  const { toolId } = useParams<{ toolId?: string }>();
  const navigate = useNavigate();

  // Strictly volatile in-RAM buffer — never persisted to localStorage, sessionStorage, or IndexedDB
  const [sessionFiles, setSessionFiles] = useState<PdfRamFile[]>([]);

  useEffect(() => {
    return () => {
      // Zero out volatile buffers on unmount
      setSessionFiles([]);
    };
  }, []);

  const handleSaveToRam = (file: PdfRamFile) => {
    setSessionFiles((prev) => [file, ...prev.slice(0, 7)]);
  };

  const handlePurgeRam = () => {
    setSessionFiles((prev) => {
      prev.forEach((f) => {
        try {
          f.bytes.fill(0);
        } catch {
          // ignore
        }
      });
      return [];
    });
  };

  const activeTool: PdfToolMeta | undefined = PDF_TOOLS_CATALOG.find(
    (t) => t.id === (toolId as PdfToolId)
  );

  const totalRamBytes = sessionFiles.reduce((acc, f) => acc + f.sizeBytes, 0);

  const renderToolWorkspace = (id: PdfToolId) => {
    const props = { sessionFiles, onSaveToRam: handleSaveToRam };
    switch (id) {
      case 'booklet':
        return <BookletToolView {...props} />;
      case 'nup':
        return <NupToolView {...props} />;
      case 'merge':
        return <MergeToolView {...props} />;
      case 'split':
        return <SplitToolView {...props} />;
      case 'rearrange':
        return <RearrangeToolView {...props} />;
      case 'compress':
        return <CompressToolView {...props} />;
      case 'add-watermark':
        return <AddWatermarkToolView {...props} />;
      case 'remove-watermark':
        return <RemoveWatermarkToolView {...props} />;
      case 'stamp':
        return <VerifiedStampToolView {...props} />;
      case 'unlock':
        return <UnlockPdfToolView {...props} />;
      case 'to-image':
        return <PdfToImageToolView {...props} />;
      case 'invert':
        return <ColorInvertToolView {...props} />;
      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-5xl min-w-0 mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* Minimalist Top Bar */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800 min-w-0">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => (activeTool ? navigate('/pdf-tools') : navigate('/'))}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 shrink-0"
            title={activeTool ? 'Back to PDF Tools Hub' : 'Back to Home'}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-base sm:text-xl font-extrabold text-slate-900 dark:text-white truncate min-w-0">
            {activeTool ? activeTool.title : 'PDF Tools Suite'}
          </h1>
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0 whitespace-nowrap">
            <Cpu className="w-3 h-3" /> 100% RAM-Only
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {sessionFiles.length > 0 && (
            <button
              type="button"
              onClick={handlePurgeRam}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 whitespace-nowrap"
              title="Zero and release all in-RAM PDF buffers"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              <span>Purge ({formatByteSize(totalRamBytes)})</span>
            </button>
          )}
        </div>
      </div>

      {/* Subpage View vs Hub Grid View */}
      {activeTool ? (
        <div className="w-full min-w-0 max-w-full space-y-4">
          {/* Compact Subpage Switcher Bar */}
          <div className="w-full max-w-full min-w-0 flex items-center gap-1.5 overflow-x-auto pb-1.5 no-scrollbar">
            {PDF_TOOLS_CATALOG.map((tool) => {
              const Icon = TOOL_ICON_MAP[tool.id];
              const isCurrent = tool.id === activeTool.id;
              return (
                <Link
                  key={tool.id}
                  to={`/pdf-tools/${tool.id}`}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold shrink-0 whitespace-nowrap border transition-colors ${
                    isCurrent
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tool.title}</span>
                </Link>
              );
            })}
          </div>

          {/* Active Subpage Card */}
          <div className="w-full min-w-0 max-w-full p-3 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            {renderToolWorkspace(activeTool.id)}
          </div>
        </div>
      ) : (
        <div className="w-full min-w-0 space-y-5">
          {CATEGORIES.map((category) => {
            const tools = PDF_TOOLS_CATALOG.filter((t) => t.category === category);
            return (
              <div key={category} className="space-y-2.5 min-w-0">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1">
                  {category}
                </h2>
                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
                  {tools.map((tool) => {
                    const Icon = TOOL_ICON_MAP[tool.id];
                    return (
                      <Link
                        key={tool.id}
                        to={`/pdf-tools/${tool.id}`}
                        className="group min-w-0 flex items-center justify-between gap-2.5 p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-400 shadow-xs transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                            {tool.title}
                          </div>
                          <span className="block mt-0.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 truncate">
                            {tool.shortTag}
                          </span>
                        </div>
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                          <Icon className="w-4 h-4" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PdfToolsPage;
