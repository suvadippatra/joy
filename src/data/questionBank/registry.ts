import day1To6DemoRaw from './sheets/day_1_6_demo_104.txt?raw';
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
