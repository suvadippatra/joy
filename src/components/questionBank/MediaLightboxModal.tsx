import { useState, useEffect } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, X } from 'lucide-react';

interface MediaLightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  sanitizedSvg?: string;
  imageUrl?: string;
  alt?: string;
}

const MIN_ZOOM = 0.4;
const MAX_ZOOM = 4;

/**
 * Full-screen interactive zoom popup layer for any attached SVG diagram, Base64 image, or GIF.
 * Supports Zoom Out, Zoom In, Reset, Escape to close, and scroll/pan inside the lightbox.
 */
export function MediaLightboxModal({
  isOpen,
  onClose,
  sanitizedSvg,
  imageUrl,
  alt = 'Diagram preview',
}: MediaLightboxModalProps) {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!isOpen) {
      setZoom(1);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(MAX_ZOOM, Number((z + 0.25).toFixed(2))));
      else if (e.key === '-') setZoom((z) => Math.max(MIN_ZOOM, Number((z - 0.25).toFixed(2))));
      else if (e.key === '0') setZoom(1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || (!sanitizedSvg && !imageUrl)) return null;

  const zoomOut = () => setZoom((z) => Math.max(MIN_ZOOM, Number((z - 0.25).toFixed(2))));
  const zoomIn = () => setZoom((z) => Math.min(MAX_ZOOM, Number((z + 0.25).toFixed(2))));

  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-950/85 backdrop-blur-sm flex flex-col"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={alt}
    >
      {/* Top Zoom Toolbar */}
      <div
        className="px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2 bg-slate-900/90 border-b border-slate-800 text-white shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= MIN_ZOOM}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 transition-colors"
            title="Zoom Out (-)"
            aria-label="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="min-w-[3.25rem] text-center text-xs font-mono font-bold tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= MAX_ZOOM}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 transition-colors"
            title="Zoom In (+)"
            aria-label="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
            title="Reset Zoom (0)"
            aria-label="Reset Zoom"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-lg bg-slate-800 hover:bg-rose-600 transition-colors"
          title="Close Preview (Esc)"
          aria-label="Close Preview"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Zoom Canvas */}
      <div
        className="flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-2xl p-4 sm:p-6 shadow-2xl border border-slate-200 transition-transform duration-150 origin-center"
          style={{ transform: `scale(${zoom})` }}
          onClick={(e) => e.stopPropagation()}
        >
          {sanitizedSvg ? (
            <div
              className="qb-svg-container min-w-[240px] max-w-[85vw] sm:max-w-[75vw] flex items-center justify-center [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-h-[70vh]"
              dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
            />
          ) : imageUrl ? (
            <img
              src={imageUrl}
              alt={alt}
              className="max-w-[88vw] max-h-[76vh] object-contain"
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
