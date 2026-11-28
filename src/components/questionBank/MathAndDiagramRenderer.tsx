import { useMemo } from 'react';
import { renderTextWithKatex } from '../../utils/svgSanitizer';

interface MathTextProps {
  text: string;
  className?: string;
  inline?: boolean;
}

export function MathText({ text, className = '', inline = false }: MathTextProps) {
  const html = useMemo(() => renderTextWithKatex(text), [text]);
  const Tag = inline ? 'span' : 'div';

  return (
    <Tag
      className={`cbt-rendered-content break-words ${className}`}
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
 * Renders a sanitized vector SVG or image diagram on a crisp high-contrast plate.
 * Intentionally omits visible diagram description text to keep layout compact;
 * description is preserved as accessible aria-label / alt metadata.
 */
export function QuestionDiagram({
  svg,
  imageUrl,
  description,
  compact = false,
}: QuestionDiagramProps) {
  if (!svg && !imageUrl) return null;

  return (
    <figure
      aria-label={description || 'Question diagram'}
      className={`w-full ${compact ? '' : 'my-1'}`}
    >
      <div className="bg-white rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 flex items-center justify-center overflow-x-auto">
        {svg ? (
          <div
            className="qb-svg-container flex items-center justify-center w-full [&>svg]:max-w-full [&>svg]:h-auto"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : imageUrl ? (
          <img
            src={imageUrl}
            alt={description || 'Question diagram'}
            className="max-w-full h-auto max-h-60 object-contain"
            loading="lazy"
          />
        ) : null}
      </div>
    </figure>
  );
}
