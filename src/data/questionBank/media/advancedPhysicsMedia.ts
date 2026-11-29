/**
 * Separate Base64 Image Storage for Advanced Physics Questions & Options.
 *
 * Keep large Base64 image strings completely decoupled from text question sheets (.txt).
 * For any question Unique ID, attach a question-level `diagram` image and/or per-option
 * images (`a`, `b`, `c`, `d` or `1`, `2`, `3`, `4`).
 *
 * Supported formats for every string value:
 * - Full Data URI: `data:image/png;base64,...`, `data:image/jpeg;base64,...`, `data:image/webp;base64,...`
 * - Raw Base64 payload (auto-prefixed as PNG data URI by the resolver)
 * - Relative local asset path (e.g. `/assets/questions/...`)
 *
 * Example entry:
 * ```ts
 * 'CSIR-202512-CM-BMC-MCQ-035-00017': {
 *   diagram: 'data:image/png;base64,iVBORw0KGgo...',
 *   options: {
 *     '1': 'data:image/png;base64,...',
 *     '2': 'data:image/png;base64,...',
 *     '3': 'data:image/png;base64,...',
 *     '4': 'data:image/png;base64,...',
 *   },
 * },
 * ```
 */

import { BUNDLED_PHYSICS_DIAGRAMS } from './bundledPhysicsImages';

export interface QuestionMediaBundle {
  /** Base64 data URI (or local path) for the main question figure/diagram */
  diagram?: string;
  /** Optional base64 data URIs keyed by option label ('a'|'b'|'c'|'d' or '1'|'2'|'3'|'4') */
  options?: Record<string, string>;
}

/**
 * Primary Advanced Physics media map keyed by Question Unique ID.
 * Future base64 image batches can be dropped directly here or split into sibling
 * files (e.g. `day1Media.ts`, `day2Media.ts`) and spread into `ADVANCED_PHYSICS_MEDIA`.
 */
export const ADVANCED_PHYSICS_MEDIA: Record<string, QuestionMediaBundle> = {
  ...Object.fromEntries(
    Object.entries(BUNDLED_PHYSICS_DIAGRAMS).map(([uniqueId, diagram]) => [
      uniqueId,
      { diagram },
    ])
  ),
};

/**
 * Optional standalone named media keys referenced via `media:<key>` or `[img:<key>]`
 * inside raw text sheets (e.g., shared figures reused across multiple questions).
 */
export const NAMED_MEDIA_ASSETS: Record<string, string> = {
  // Example: 'SHARED_CARNOT_CYCLE': 'data:image/png;base64,...'
};
