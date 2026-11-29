export type PdfToolId =
  | 'booklet'
  | 'merge'
  | 'split'
  | 'compress'
  | 'nup'
  | 'rearrange'
  | 'to-image'
  | 'add-watermark'
  | 'remove-watermark'
  | 'unlock'
  | 'stamp'
  | 'invert';

export type PdfToolCategory = 'Layout & Print' | 'Organize & Optimize' | 'Security & Render';

export interface PdfToolMeta {
  id: PdfToolId;
  title: string;
  shortTag: string;
  category: PdfToolCategory;
  accent: string;
}

export interface PdfRamFile {
  id: string;
  name: string;
  bytes: Uint8Array;
  pageCount: number;
  sizeBytes: number;
  sourceTool: string;
  createdAt: number;
}

export interface PdfInspectInfo {
  pageCount: number;
  widthMm: number;
  heightMm: number;
  title: string;
  author: string;
  creator: string;
  encrypted: boolean;
}

export interface PdfOutputArtifact {
  id: string;
  filename: string;
  label: string;
  mimeType: 'application/pdf' | 'image/png' | 'image/jpeg';
  bytes?: Uint8Array;
  dataUrl?: string;
  sizeBytes: number;
  pageCount?: number;
  metaBadge?: string;
}

export const PDF_TOOLS_CATALOG: ReadonlyArray<PdfToolMeta> = [
  {
    id: 'booklet',
    title: 'Booklet Imposition',
    shortTag: '4n Saddle-Stitch',
    category: 'Layout & Print',
    accent: 'indigo',
  },
  {
    id: 'nup',
    title: 'N-up Sheet Layout',
    shortTag: '2-up / 4-up / 9-up',
    category: 'Layout & Print',
    accent: 'violet',
  },
  {
    id: 'merge',
    title: 'PDF Merge',
    shortTag: 'Combine & Order',
    category: 'Organize & Optimize',
    accent: 'blue',
  },
  {
    id: 'split',
    title: 'PDF Split',
    shortTag: 'Ranges & Chunks',
    category: 'Organize & Optimize',
    accent: 'sky',
  },
  {
    id: 'rearrange',
    title: 'Rearrange Pages',
    shortTag: 'Reorder & Prune',
    category: 'Organize & Optimize',
    accent: 'cyan',
  },
  {
    id: 'compress',
    title: 'PDF Compress',
    shortTag: 'Object Streams',
    category: 'Organize & Optimize',
    accent: 'emerald',
  },
  {
    id: 'add-watermark',
    title: 'Add Watermark',
    shortTag: 'Text / Image / Vault',
    category: 'Security & Render',
    accent: 'amber',
  },
  {
    id: 'remove-watermark',
    title: 'Remove Watermark',
    shortTag: 'Clean & Redact',
    category: 'Security & Render',
    accent: 'rose',
  },
  {
    id: 'stamp',
    title: 'Verified Stamp',
    shortTag: 'Vector Seal',
    category: 'Security & Render',
    accent: 'teal',
  },
  {
    id: 'unlock',
    title: 'Unlock PDF',
    shortTag: 'Decrypt Copy',
    category: 'Security & Render',
    accent: 'orange',
  },
  {
    id: 'to-image',
    title: 'PDF to Image',
    shortTag: '72–300 DPI PNG/JPG',
    category: 'Security & Render',
    accent: 'fuchsia',
  },
  {
    id: 'invert',
    title: 'Colour Invert',
    shortTag: 'Dark Mode PDF',
    category: 'Security & Render',
    accent: 'slate',
  },
];
