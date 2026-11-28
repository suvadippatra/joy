import katex from 'katex';

const ALLOWED_SVG_TAGS = new Set([
  'svg',
  'g',
  'path',
  'line',
  'circle',
  'ellipse',
  'rect',
  'polygon',
  'polyline',
  'text',
  'tspan',
  'defs',
  'marker',
  'lineargradient',
  'radialgradient',
  'stop',
  'clippath',
  'title',
  'desc',
]);

const ALLOWED_SVG_ATTRS = new Set([
  'xmlns',
  'viewbox',
  'width',
  'height',
  'preserveaspectratio',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'd',
  'points',
  'fill',
  'fill-opacity',
  'fill-rule',
  'stroke',
  'stroke-width',
  'stroke-dasharray',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-opacity',
  'opacity',
  'transform',
  'font-size',
  'font-family',
  'font-weight',
  'font-style',
  'text-anchor',
  'dominant-baseline',
  'dx',
  'dy',
  'offset',
  'stop-color',
  'stop-opacity',
  'id',
  'markerwidth',
  'markerheight',
  'refx',
  'refy',
  'orient',
  'marker-end',
  'marker-start',
]);

/**
 * Decodes HTML entities commonly found in bundled raw text sheets (e.g., &lt;svg&gt;).
 */
export function decodeHtmlEntities(input: string): string {
  if (!input) return '';
  return input
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

/**
 * Escapes plain text for safe HTML injection before KaTeX substitution.
 */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const svgSanitizeCache = new Map<string, string>();
const MAX_SVG_CACHE = 400;

/**
 * Sanitizes an SVG string via DOMParser using a strict tag and attribute allowlist.
 * Results are cached by input string so repeated renders cost 0ms.
 */
export function sanitizeSvgMarkup(rawSvg: string): string | undefined {
  if (!rawSvg || !rawSvg.trim()) return undefined;
  const trimmed = rawSvg.trim();
  const cached = svgSanitizeCache.get(trimmed);
  if (cached !== undefined) return cached;

  let decoded = decodeHtmlEntities(trimmed);
  if (decoded.includes('&lt;svg')) {
    decoded = decodeHtmlEntities(decoded);
  }

  const svgMatch = decoded.match(/<svg[\s\S]*<\/svg>/i);
  if (!svgMatch) return undefined;

  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return svgMatch[0];
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgMatch[0], 'image/svg+xml');
    const parseError = doc.querySelector('parsererror');
    let result: string | undefined;
    if (parseError) {
      const htmlDoc = parser.parseFromString(svgMatch[0], 'text/html');
      const htmlSvg = htmlDoc.querySelector('svg');
      if (!htmlSvg) return undefined;
      sanitizeNodeTree(htmlSvg);
      result = htmlSvg.outerHTML;
    } else {
      const svgEl = doc.documentElement;
      if (!svgEl || svgEl.tagName.toLowerCase() !== 'svg') return undefined;
      sanitizeNodeTree(svgEl);
      result = new XMLSerializer().serializeToString(svgEl);
    }

    if (result) {
      if (svgSanitizeCache.size >= MAX_SVG_CACHE) {
        const firstKey = svgSanitizeCache.keys().next().value;
        if (firstKey !== undefined) svgSanitizeCache.delete(firstKey);
      }
      svgSanitizeCache.set(trimmed, result);
    }
    return result;
  } catch {
    return undefined;
  }
}

function sanitizeNodeTree(root: Element): void {
  const children = Array.from(root.children);
  for (const child of children) {
    const tag = child.tagName.toLowerCase();
    if (!ALLOWED_SVG_TAGS.has(tag)) {
      child.remove();
      continue;
    }
    sanitizeElementAttributes(child);
    sanitizeNodeTree(child);
  }
  sanitizeElementAttributes(root);
}

function sanitizeElementAttributes(el: Element): void {
  const attrs = Array.from(el.attributes);
  for (const attr of attrs) {
    const nameLower = attr.name.toLowerCase();
    const val = attr.value || '';
    if (
      nameLower.startsWith('on') ||
      !ALLOWED_SVG_ATTRS.has(nameLower) ||
      /javascript:|data:text\/html/i.test(val)
    ) {
      el.removeAttribute(attr.name);
    }
  }
}

const katexRenderCache = new Map<string, string>();
const MAX_KATEX_CACHE = 3000;

/**
 * Renders mixed plain text + LaTeX math ($...$, $$...$$, \(...\), \[...\]) into safe HTML
 * using the bundled offline KaTeX library (zero CDN dependencies) with LRU memoization.
 */
export function renderTextWithKatex(input: string): string {
  if (!input) return '';
  const cached = katexRenderCache.get(input);
  if (cached !== undefined) return cached;

  const tokenRegex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$(?:\\\$|[^$\n])+?\$)/g;
  let result = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      const plainChunk = input.slice(lastIndex, match.index);
      result += escapeHtml(plainChunk).replace(/\n/g, '<br />');
    }

    const token = match[0];
    let expr = token;
    let displayMode = false;

    if (token.startsWith('$$') && token.endsWith('$$')) {
      expr = token.slice(2, -2).trim();
      displayMode = true;
    } else if (token.startsWith('\\[') && token.endsWith('\\]')) {
      expr = token.slice(2, -2).trim();
      displayMode = true;
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      expr = token.slice(2, -2).trim();
      displayMode = false;
    } else if (token.startsWith('$') && token.endsWith('$')) {
      expr = token.slice(1, -1).trim();
      displayMode = false;
    }

    try {
      result += katex.renderToString(expr, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      result += `<code class="font-mono text-xs">${escapeHtml(token)}</code>`;
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < input.length) {
    result += escapeHtml(input.slice(lastIndex)).replace(/\n/g, '<br />');
  }

  if (katexRenderCache.size >= MAX_KATEX_CACHE) {
    const firstKey = katexRenderCache.keys().next().value;
    if (firstKey !== undefined) katexRenderCache.delete(firstKey);
  }
  katexRenderCache.set(input, result);

  return result;
}
