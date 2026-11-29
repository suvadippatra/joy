import { useMemo, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { renderTextWithKatex, sanitizeSvgMarkup } from '../../utils/svgSanitizer';
import { MediaLightboxModal } from './MediaLightboxModal';

interface MathTextProps {
  text: string;
  className?: string;
  inline?: boolean;
  preserveParagraphs?: boolean;
}

export function MathText({
  text,
  className = '',
  inline = false,
  preserveParagraphs,
}: MathTextProps) {
  const shouldPreserveParagraphs = preserveParagraphs ?? !inline;
  const html = useMemo(
    () => renderTextWithKatex(text, { preserveParagraphs: shouldPreserveParagraphs }),
    [text, shouldPreserveParagraphs]
  );
  const Tag = inline ? 'span' : 'div';

  return (
    <Tag
      className={`cbt-rendered-content break-words max-w-full ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

interface QuestionDiagramProps {
  svg?: string;
  imageUrl?: string;
  description?: string;
  compact?: boolean;
}

/**
 * Renders a lazily sanitized vector SVG or Base64 image/GIF on a crisp high-contrast plate.
 * Clicking/tapping opens the interactive zoom popup layer.
 */
export function QuestionDiagram({
  svg,
  imageUrl,
  description,
  compact = false,
}: QuestionDiagramProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const hasImage = Boolean(imageUrl);
  const sanitizedSvg = useMemo(
    () => (!hasImage && svg ? sanitizeSvgMarkup(svg) : undefined),
    [hasImage, svg]
  );

  if (!hasImage && !sanitizedSvg) return null;

  return (
    <>
      <figure
        aria-label={description || 'Question diagram'}
        className={`w-full ${compact ? '' : 'my-1'}`}
      >
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          title="Tap to zoom diagram"
          aria-label="Open zoomable diagram preview"
          className="group relative w-full bg-white rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-400 p-2.5 flex items-center justify-center overflow-hidden transition-colors cursor-zoom-in"
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={description || 'Question diagram'}
              className="max-w-full h-auto max-h-60 object-contain"
              loading="lazy"
            />
          ) : sanitizedSvg ? (
            <div
              className="qb-svg-container flex items-center justify-center w-full [&>svg]:max-w-full [&>svg]:h-auto"
              dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
            />
          ) : null}

          <span className="absolute bottom-1.5 right-1.5 p-1 rounded-md bg-slate-900/70 text-white opacity-75 group-hover:opacity-100 transition-opacity pointer-events-none">
            <Maximize2 className="w-3 h-3" />
          </span>
        </button>
      </figure>

      <MediaLightboxModal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        sanitizedSvg={imageUrl ? undefined : sanitizedSvg}
        imageUrl={imageUrl}
        alt={description || 'Question diagram'}
      />
    </>
  );
}

interface ZoomableImageProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Clickable option image/GIF wrapper that opens in the zoom popup layer without
 * bubbling click events to parent MCQ option buttons.
 */
export function ZoomableImage({ src, alt, className = '' }: ZoomableImageProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <span
        role="button"
        tabIndex={0}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
          }
        }}
        title="Tap to zoom image"
        className="group relative inline-block max-w-full cursor-zoom-in"
      >
        <img src={src} alt={alt} className={className} loading="lazy" />
        <span className="absolute bottom-1 right-1 p-1 rounded bg-slate-900/70 text-white opacity-75 group-hover:opacity-100 transition-opacity pointer-events-none">
          <Maximize2 className="w-2.5 h-2.5" />
        </span>
      </span>

      <MediaLightboxModal
        isOpen={open}
        onClose={() => setOpen(false)}
        imageUrl={src}
        alt={alt}
      />
    </>
  );
}
