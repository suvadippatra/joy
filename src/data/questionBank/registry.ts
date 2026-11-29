import { ParsedPortalBank, PortalDefinition, SheetSource } from '../../types/questionBank';
import { buildParsedPortalBank } from '../../utils/questionBankParser';
import {
  getQuestionBankStoreSnapshot,
  notifyQuestionBankListeners,
} from '../../utils/questionBankStorage';

export interface PortalSummaryCardInfo {
  id: string;
  name: string;
  shortName: string;
  categoryLabel: string;
  description: string;
  totalQuestions: number;
  fieldCount: number;
  subFieldCount: number;
  mcqCount: number;
  natCount: number;
}

/**
 * Lightweight zero-KB portal metadata for instant Home screen rendering
 * without downloading or parsing the 1.5 MB raw .txt sheets on startup.
 */
export const PORTAL_SUMMARIES: PortalSummaryCardInfo[] = [
  {
    id: 'advanced-physics',
    name: 'Advanced Physics',
    shortName: 'Adv. Physics',
    categoryLabel: 'Advanced Physics',
    description: 'TIFR, CSIR NET, GATE & conceptual graduate-level physics question bank',
    totalQuestions: 589,
    fieldCount: 3,
    subFieldCount: 22,
    mcqCount: 571,
    natCount: 18,
  },
];

// Dynamically loaded raw sheets cache
let loadedBundledSheets: Record<string, SheetSource[]> | null = null;
let bundledSheetsPromise: Promise<Record<string, SheetSource[]>> | null = null;

/**
 * Generalized Question Bank Portal Registry.
 * Bundled `.txt` sheets are loaded lazily on demand or pre-cached via Settings Offline Mode.
 */
export const QUESTION_BANK_PORTALS: PortalDefinition[] = [
  {
    id: 'advanced-physics',
    name: 'Advanced Physics',
    shortName: 'Adv. Physics',
    categoryLabel: 'Advanced Physics',
    description: 'TIFR, CSIR NET, GATE & conceptual graduate-level physics question bank',
    accentFrom: 'from-indigo-600',
    accentTo: 'to-violet-600',
    subFieldLabels: {
      BMC: 'Basic Mechanics',
      GBF: 'Gamma and Beta Functions',
      DDF: 'Dirac Delta Function',
      BMT: 'Basic Mathematics',
      LCD: 'Limits, Continuity and Differentiation',
      DGB: 'Delta, Gamma, Beta and Integrals',
      MAT: 'Matrices and Linear Algebra',
      ROT: 'Rotational Motion',
      ODE: 'Ordinary Differential Equations',
      PDE: 'Partial Differential Equations',
      OSC: 'Oscillations',
      CMP: 'Complex Analysis',
      CFG: 'Central Forces and Gravitation',
      FRS: 'Fourier Series',
      FRT: 'Fourier Transform',
      LPT: 'Laplace Transform',
      FLA: 'Fourier and Laplace Analysis',
      PRB: 'Probability Theory',
      LGH: 'Lagrangian and Hamiltonian',
      GEO: 'Geometry',
      STR: 'Special Theory of Relativity',
      QMB: 'Particle in 1D Box & Bound States',
      QMO: 'Quantum Operators & Formalism',
      QMP: 'Perturbation Theory',
      EMT: 'Electrostatics & Magnetostatics',
      EDN: 'Electrodynamics & Waves',
      STM: 'Statistical Mechanics',
      THM: 'Thermodynamics',
      CMPH: 'Condensed Matter Physics',
      NUC: 'Nuclear & Particle Physics',
      AMP: 'Atomic & Molecular Physics',
      ELC: 'Electronics & Instrumentation',
    },
    sheets: [],
  },
];

// Version-stamped parsed portal cache (rebuilt ONLY when custom .txt sheets, media, or lazy sheets arrive)
const parsedBankCache = new Map<string, { version: number; sheetsReady: boolean; bank: ParsedPortalBank }>();

export function areBundledSheetsLoaded(): boolean {
  return loadedBundledSheets !== null;
}

export async function ensureBundledSheetsLoaded(): Promise<Record<string, SheetSource[]>> {
  if (loadedBundledSheets) return loadedBundledSheets;
  if (bundledSheetsPromise) return bundledSheetsPromise;

  bundledSheetsPromise = import('./bundledSheetsLoader')
    .then((mod) => {
      loadedBundledSheets = mod.BUNDLED_PORTAL_SHEETS;
      for (const portal of QUESTION_BANK_PORTALS) {
        if (loadedBundledSheets[portal.id]) {
          portal.sheets = loadedBundledSheets[portal.id];
        }
      }
      parsedBankCache.clear();
      notifyQuestionBankListeners();
      return loadedBundledSheets;
    })
    .finally(() => {
      bundledSheetsPromise = null;
    });

  return bundledSheetsPromise;
}

export function getPortalDefinition(portalId: string): PortalDefinition | undefined {
  return QUESTION_BANK_PORTALS.find((p) => p.id.toLowerCase() === portalId.toLowerCase());
}

export function getParsedPortalBank(portalId: string): ParsedPortalBank | undefined {
  const def = getPortalDefinition(portalId);
  if (!def) return undefined;

  const store = getQuestionBankStoreSnapshot();
  const sheetsReady = loadedBundledSheets !== null;

  // If bundled sheets haven't finished lazy-loading yet, check if we have an offline cached snapshot
  if (!sheetsReady && store.offlineBanks && store.offlineBanks[def.id]) {
    const offlineBank = store.offlineBanks[def.id];
    if (!(offlineBank.questionMap instanceof Map) && Array.isArray(offlineBank.questions)) {
      offlineBank.questionMap = new Map(offlineBank.questions.map((q) => [q.uniqueId, q]));
    }
    return offlineBank;
  }

  const cached = parsedBankCache.get(def.id);
  if (cached && cached.version === store.version && cached.sheetsReady === sheetsReady) {
    return cached.bank;
  }

  const activeDef: PortalDefinition = {
    ...def,
    sheets: loadedBundledSheets?.[def.id] || def.sheets,
  };

  const extraSheets: SheetSource[] = store.sheets
    .filter((s) => s.portalId.toLowerCase() === def.id.toLowerCase())
    .map((s) => ({
      id: s.id,
      label: s.label,
      rawText: s.rawText,
    }));

  const bank = buildParsedPortalBank(activeDef, {
    extraSheets,
    customMediaMap: store.mediaMap,
  });
  parsedBankCache.set(def.id, { version: store.version, sheetsReady, bank });
  return bank;
}

export function getAllParsedPortalBanks(): ParsedPortalBank[] {
  return QUESTION_BANK_PORTALS.map((def) => getParsedPortalBank(def.id)!);
}

