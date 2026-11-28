import day1To6DemoRaw from './sheets/day_1_6_demo_104.txt?raw';
import day1PyqRaw from './sheets/day_1_tifr_csir_75.txt?raw';
import day2PyqRaw from './sheets/day_2_tifr_csir_57.txt?raw';
import day3PyqRaw from './sheets/day_3_tifr_csir_71.txt?raw';
import day4PyqRaw from './sheets/day_4_tifr_csir_83.txt?raw';
import day5To6PyqRaw from './sheets/day_5_6_tifr_csir_199.txt?raw';
import { ParsedPortalBank, PortalDefinition } from '../../types/questionBank';
import { buildParsedPortalBank } from '../../utils/questionBankParser';

/**
 * Generalized Question Bank Portal Registry.
 * Add new raw .txt sheets into `sheets` array of any portal, or register additional portals
 * (e.g. Advanced Mathematics, Physical Chemistry) without modifying UI or exam engine code.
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
      // Ready for future physics sheets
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
    sheets: [
      {
        id: 'day_1_6_demo_104',
        label: 'Day 1–6 Demo Questions (TIFR & CSIR NET · 104 Qs)',
        rawText: day1To6DemoRaw,
      },
      {
        id: 'day_1_tifr_csir_75',
        label: 'Day 1 TIFR & CSIR NET PYQs (75 Qs)',
        rawText: day1PyqRaw,
      },
      {
        id: 'day_2_tifr_csir_57',
        label: 'Day 2 TIFR & CSIR NET PYQs (57 Qs)',
        rawText: day2PyqRaw,
      },
      {
        id: 'day_3_tifr_csir_71',
        label: 'Day 3 TIFR & CSIR NET PYQs (71 Qs)',
        rawText: day3PyqRaw,
      },
      {
        id: 'day_4_tifr_csir_83',
        label: 'Day 4 TIFR & CSIR NET PYQs (83 Qs)',
        rawText: day4PyqRaw,
      },
      {
        id: 'day_5_6_tifr_csir_199',
        label: 'Day 5–6 TIFR & CSIR NET PYQs (199 Qs)',
        rawText: day5To6PyqRaw,
      },
    ],
  },
];

// Memoized parsed portal cache (built once on first access, 0ms thereafter)
const parsedBankCache = new Map<string, ParsedPortalBank>();

export function getPortalDefinition(portalId: string): PortalDefinition | undefined {
  return QUESTION_BANK_PORTALS.find((p) => p.id.toLowerCase() === portalId.toLowerCase());
}

export function getParsedPortalBank(portalId: string): ParsedPortalBank | undefined {
  const def = getPortalDefinition(portalId);
  if (!def) return undefined;
  let cached = parsedBankCache.get(def.id);
  if (!cached) {
    cached = buildParsedPortalBank(def);
    parsedBankCache.set(def.id, cached);
  }
  return cached;
}

export function getAllParsedPortalBanks(): ParsedPortalBank[] {
  return QUESTION_BANK_PORTALS.map((def) => getParsedPortalBank(def.id)!);
}
