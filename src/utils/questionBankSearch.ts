import { QuestionRecord } from '../types/questionBank';

/**
 * Precomputed inverted-token + normalized-haystack search index for a Question Bank portal.
 * Built once per bank update so searching 589–10,000+ questions runs in sub-millisecond time.
 */
export interface QuestionSearchIndex {
  questions: QuestionRecord[];
  haystacks: string[];
  tokenPostings: Map<string, number[]>;
  sortedTokens: string[];
}

const TOKEN_SPLIT_RE = /[^a-z0-9]+/g;

function extractTokens(text: string): string[] {
  if (!text) return [];
  const raw = text.split(TOKEN_SPLIT_RE);
  const out: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    const tok = raw[i];
    if (tok.length >= 2) out.push(tok);
  }
  return out;
}

/**
 * Builds a pre-lowercased haystack and sorted inverted token index in a single linear pass.
 */
export function buildQuestionSearchIndex(questions: QuestionRecord[]): QuestionSearchIndex {
  const haystacks: string[] = new Array(questions.length);
  const tokenPostings = new Map<string, number[]>();

  for (let idx = 0; idx < questions.length; idx++) {
    const q = questions[idx];
    const optText =
      q.options.length > 0 ? q.options.map((o) => o.text).join(' ') : '';
    const hay = `${q.uniqueId} ${q.exam} ${q.year} ${q.field} ${q.fieldCode} ${q.subField} ${q.subFieldCode} ${q.tags.join(' ')} ${q.questionText} ${optText}`.toLowerCase();
    haystacks[idx] = hay;

    const seenTokens = new Set<string>();
    const tokens = extractTokens(hay);
    for (let t = 0; t < tokens.length; t++) {
      const tok = tokens[t];
      if (seenTokens.has(tok)) continue;
      seenTokens.add(tok);
      let list = tokenPostings.get(tok);
      if (!list) {
        list = [];
        tokenPostings.set(tok, list);
      }
      list.push(idx);
    }
  }

  const sortedTokens = Array.from(tokenPostings.keys()).sort();

  return {
    questions,
    haystacks,
    tokenPostings,
    sortedTokens,
  };
}

/**
 * Binary search for the first sorted token >= prefix.
 */
function lowerBound(sorted: string[], prefix: string): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (sorted[mid] < prefix) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * Collects unique candidate indices whose tokens start with `prefix`.
 */
function collectPrefixCandidates(index: QuestionSearchIndex, prefix: string): Set<number> {
  const result = new Set<number>();
  const { sortedTokens, tokenPostings } = index;
  let pos = lowerBound(sortedTokens, prefix);
  while (pos < sortedTokens.length && sortedTokens[pos].startsWith(prefix)) {
    const posting = tokenPostings.get(sortedTokens[pos]);
    if (posting) {
      for (let i = 0; i < posting.length; i++) {
        result.add(posting[i]);
      }
    }
    pos++;
  }
  return result;
}

/**
 * Returns matching indices from the precomputed index using inverted prefix intersection
 * plus exact pre-lowercased substring verification (handles LaTeX symbols, hyphens, phrases).
 */
function findMatchingIndices(
  index: QuestionSearchIndex,
  rawQuery: string,
  limit?: number
): number[] {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return [];

  const words = trimmed.split(/\s+/).filter(Boolean);
  const alphaTerms = extractTokens(trimmed).sort((a, b) => b.length - a.length);

  let candidates: Set<number> | null = null;

  // Use inverted prefix index only when alphanumeric terms are long enough to be selective
  for (let i = 0; i < alphaTerms.length; i++) {
    const term = alphaTerms[i];
    if (term.length < 2) continue;
    const matchedSet = collectPrefixCandidates(index, term);
    if (matchedSet.size === 0) {
      // Fallback: maybe user searched a mid-word substring (e.g. "grang" for "lagrangian")
      candidates = null;
      break;
    }
    if (candidates === null) {
      candidates = matchedSet;
    } else {
      const next = new Set<number>();
      const [smaller, larger] =
        candidates.size <= matchedSet.size
          ? [candidates, matchedSet]
          : [matchedSet, candidates];
      smaller.forEach((docIdx) => {
        if (larger.has(docIdx)) next.add(docIdx);
      });
      candidates = next;
      if (candidates.size === 0) {
        candidates = null;
        break;
      }
    }
  }

  const results: number[] = [];
  const { haystacks } = index;

  if (candidates !== null) {
    // Check narrowed candidate pool against all query terms (preserves original order)
    const sortedCandidates = Array.from(candidates).sort((a, b) => a - b);
    for (let i = 0; i < sortedCandidates.length; i++) {
      const docIdx = sortedCandidates[i];
      const hay = haystacks[docIdx];
      let allMatch = true;
      for (let w = 0; w < words.length; w++) {
        if (!hay.includes(words[w])) {
          allMatch = false;
          break;
        }
      }
      if (allMatch) {
        results.push(docIdx);
        if (limit && results.length >= limit) break;
      }
    }
    return results;
  }

  // Fast pre-lowercased linear scan fallback (e.g. for symbol-only queries like "\int" or mid-word substrings)
  for (let docIdx = 0; docIdx < haystacks.length; docIdx++) {
    const hay = haystacks[docIdx];
    let allMatch = true;
    for (let w = 0; w < words.length; w++) {
      if (!hay.includes(words[w])) {
        allMatch = false;
        break;
      }
    }
    if (allMatch) {
      results.push(docIdx);
      if (limit && results.length >= limit) break;
    }
  }

  return results;
}

/**
 * Fast sub-millisecond search returning matching QuestionRecord items.
 */
export function searchQuestionBank(
  index: QuestionSearchIndex | undefined,
  query: string,
  limit?: number
): QuestionRecord[] {
  if (!index || !query.trim()) return [];
  const indices = findMatchingIndices(index, query, limit);
  const out: QuestionRecord[] = new Array(indices.length);
  for (let i = 0; i < indices.length; i++) {
    out[i] = index.questions[indices[i]];
  }
  return out;
}

/**
 * Returns an O(1) Set of matching uniqueIds for combining search with Field/Exam/Year/Tag filters.
 */
export function getMatchingQuestionIdSet(
  index: QuestionSearchIndex | undefined,
  query: string
): Set<string> | null {
  if (!index || !query.trim()) return null;
  const indices = findMatchingIndices(index, query);
  const set = new Set<string>();
  for (let i = 0; i < indices.length; i++) {
    set.add(index.questions[indices[i]].uniqueId);
  }
  return set;
}
