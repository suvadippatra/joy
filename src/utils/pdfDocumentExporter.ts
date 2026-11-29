import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

function sanitizePdfFilename(rawFilename: string, fallback = 'Document.pdf'): string {
  const cleaned = (rawFilename || fallback)
    .replace(/[<>:"/\\|?*]+/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .trim();
  const base = cleaned || 'Document';
  return base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`;
}

async function waitForImagesAndFonts(root: HTMLElement): Promise<void> {
  try {
    if (typeof document !== 'undefined' && 'fonts' in document) {
      await Promise.race([
        (document as Document & { fonts: FontFaceSet }).fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 1200)),
      ]);
    }
  } catch {
    // ignore font wait errors
  }

  const images = Array.from(root.querySelectorAll('img'));
  if (images.length > 0) {
    await Promise.all(
      images.map(
        (img) =>
          new Promise<void>((resolve) => {
            if (img.complete && img.naturalHeight > 0) {
              resolve();
              return;
            }
            const done = () => resolve();
            img.addEventListener('load', done, { once: true });
            img.addEventListener('error', done, { once: true });
            window.setTimeout(done, 1500);
          })
      )
    );
  }
}

/**
 * Generates and downloads a real `.pdf` file from a full standalone HTML document string
 * or an in-DOM container element. Slices tall multi-page content into A4 pages cleanly.
 */
export async function downloadHtmlStringAsPdf(
  htmlDocumentString: string,
  filename: string
): Promise<void> {
  const finalFilename = sanitizePdfFilename(filename, 'Question_Paper.pdf');

  // Create an off-screen A4 rendering stage
  const host = document.createElement('div');
  host.style.cssText =
    'position:fixed;left:-10000px;top:0;width:794px;background:#ffffff;color:#0f172a;z-index:-1;pointer-events:none;overflow:visible;';

  const parser = new DOMParser();
  const parsed = parser.parseFromString(htmlDocumentString, 'text/html');

  // Copy <style> blocks from parsed document scoped inside host
  const styleNodes = Array.from(parsed.querySelectorAll('style'));
  for (const s of styleNodes) {
    const styleClone = document.createElement('style');
    // Scope body selectors to our off-screen container so we don't affect the live app
    styleClone.textContent = (s.textContent || '').replace(
      /\bbody\b/g,
      '.pdf-render-stage-body'
    );
    host.appendChild(styleClone);
  }

  const stageBody = document.createElement('div');
  stageBody.className = 'pdf-render-stage-body';
  stageBody.style.cssText =
    'width:794px;background:#ffffff;color:#0f172a;padding:28px 34px;box-sizing:border-box;';
  stageBody.innerHTML = parsed.body.innerHTML;

  // Strip interactive screen-only toolbars inside the export HTML
  stageBody
    .querySelectorAll('.qp-toolbar, .no-print, script, button')
    .forEach((el) => el.remove());

  const sheet = stageBody.querySelector('.qp-sheet') as HTMLElement | null;
  if (sheet) {
    sheet.style.margin = '0';
    sheet.style.padding = '0';
    sheet.style.maxWidth = '100%';
    sheet.style.boxShadow = 'none';
    sheet.style.border = 'none';
  }

  host.appendChild(stageBody);
  document.body.appendChild(host);

  try {
    await waitForImagesAndFonts(stageBody);
    await new Promise((resolve) => window.setTimeout(resolve, 80));

    await renderElementToMultiPagePdf(stageBody, finalFilename);
  } finally {
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  }
}

/**
 * Renders any DOM element into a multi-page A4 PDF and triggers an immediate `.pdf` download.
 */
export async function downloadElementAsPdf(
  sourceElement: HTMLElement,
  filename: string
): Promise<void> {
  const finalFilename = sanitizePdfFilename(filename, 'Report.pdf');

  const host = document.createElement('div');
  host.style.cssText =
    'position:fixed;left:-10000px;top:0;width:794px;background:#ffffff;color:#0f172a;z-index:-1;pointer-events:none;overflow:visible;padding:24px 30px;box-sizing:border-box;';

  const clone = sourceElement.cloneNode(true) as HTMLElement;
  clone.classList.remove('qb-print-only', 'hidden');
  clone.style.display = 'block';
  clone.style.width = '100%';
  clone.style.background = '#ffffff';
  clone.style.color = '#0f172a';

  host.appendChild(clone);
  document.body.appendChild(host);

  try {
    await waitForImagesAndFonts(host);
    await new Promise((resolve) => window.setTimeout(resolve, 80));

    await renderElementToMultiPagePdf(host, finalFilename);
  } finally {
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  }
}

async function renderElementToMultiPagePdf(
  element: HTMLElement,
  finalFilename: string
): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false,
    windowWidth: 794,
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidthMm = 210;
  const pageHeightMm = 297;
  const marginMm = 10;
  const usableWidthMm = pageWidthMm - marginMm * 2;
  const usableHeightMm = pageHeightMm - marginMm * 2;

  // Height in canvas pixels that corresponds to one A4 usable page height
  const pageSliceHeightPx = Math.floor((canvas.width * usableHeightMm) / usableWidthMm);
  const totalHeightPx = canvas.height;

  let offsetY = 0;
  let pageIndex = 0;

  while (offsetY < totalHeightPx) {
    if (pageIndex > 0) {
      pdf.addPage();
    }

    const sliceHeightPx = Math.min(pageSliceHeightPx, totalHeightPx - offsetY);
    const pageCanvas = document.createElement('canvas');
    pageCanvas.width = canvas.width;
    pageCanvas.height = sliceHeightPx;

    const ctx = pageCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      ctx.drawImage(
        canvas,
        0,
        offsetY,
        canvas.width,
        sliceHeightPx,
        0,
        0,
        canvas.width,
        sliceHeightPx
      );
    }

    const sliceDataUrl = pageCanvas.toDataURL('image/jpeg', 0.95);
    const renderedSliceHeightMm = (sliceHeightPx * usableWidthMm) / canvas.width;

    pdf.addImage(
      sliceDataUrl,
      'JPEG',
      marginMm,
      marginMm,
      usableWidthMm,
      renderedSliceHeightMm,
      undefined,
      'FAST'
    );

    offsetY += sliceHeightPx;
    pageIndex++;
  }

  pdf.save(finalFilename);
}

/**
 * Triggers native browser printing of a standalone HTML document using an in-DOM print container
 * (instead of a 0x0 iframe that fails on mobile browsers and prints the parent website page).
 */
export function printHtmlDocumentInDom(htmlDocumentString: string): void {
  const existing = document.getElementById('qp-direct-print-root');
  if (existing) existing.remove();

  const parser = new DOMParser();
  const parsed = parser.parseFromString(htmlDocumentString, 'text/html');

  const printRoot = document.createElement('div');
  printRoot.id = 'qp-direct-print-root';
  printRoot.className = 'qp-direct-print-root';

  const styleNodes = Array.from(parsed.querySelectorAll('style'));
  for (const s of styleNodes) {
    const styleClone = document.createElement('style');
    styleClone.textContent = (s.textContent || '').replace(
      /\bbody\b/g,
      '.qp-direct-print-root'
    );
    printRoot.appendChild(styleClone);
  }

  const contentWrap = document.createElement('div');
  contentWrap.innerHTML = parsed.body.innerHTML;
  contentWrap.querySelectorAll('.qp-toolbar, .no-print, script').forEach((el) => el.remove());
  printRoot.appendChild(contentWrap);

  document.body.appendChild(printRoot);
  document.body.classList.add('qp-direct-printing');

  const cleanup = () => {
    document.body.classList.remove('qp-direct-printing');
    const node = document.getElementById('qp-direct-print-root');
    if (node) node.remove();
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);
  window.setTimeout(() => {
    window.print();
    window.setTimeout(cleanup, 1200);
  }, 100);
}
