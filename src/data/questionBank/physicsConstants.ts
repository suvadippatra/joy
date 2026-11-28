import { PhysicsConstant } from '../../types/questionBank';

export const DEFAULT_PHYSICS_CONSTANTS: PhysicsConstant[] = [
  {
    id: 'c',
    name: 'Speed of light in vacuum',
    symbol: '$c$',
    value: '2.998 \\times 10^{8}',
    unit: 'm s⁻¹',
    enabled: true,
  },
  {
    id: 'h',
    name: "Planck's constant",
    symbol: '$h$',
    value: '6.626 \\times 10^{-34}',
    unit: 'J s',
    enabled: true,
  },
  {
    id: 'hbar',
    name: "Reduced Planck's constant",
    symbol: '$\\hbar$',
    value: '1.055 \\times 10^{-34}',
    unit: 'J s',
    enabled: true,
  },
  {
    id: 'hc',
    name: 'Photon energy-wavelength product',
    symbol: '$hc$',
    value: '1240',
    unit: 'eV nm',
    enabled: true,
  },
  {
    id: 'G',
    name: 'Gravitational constant',
    symbol: '$G$',
    value: '6.674 \\times 10^{-11}',
    unit: 'N m² kg⁻²',
    enabled: true,
  },
  {
    id: 'e',
    name: 'Elementary charge',
    symbol: '$e$',
    value: '1.602 \\times 10^{-19}',
    unit: 'C',
    enabled: true,
  },
  {
    id: 'me',
    name: 'Electron rest mass',
    symbol: '$m_e$',
    value: '9.109 \\times 10^{-31}',
    unit: 'kg (0.511 MeV/c²)',
    enabled: true,
  },
  {
    id: 'mp',
    name: 'Proton rest mass',
    symbol: '$m_p$',
    value: '1.673 \\times 10^{-27}',
    unit: 'kg (938.3 MeV/c²)',
    enabled: true,
  },
  {
    id: 'kB',
    name: 'Boltzmann constant',
    symbol: '$k_B$',
    value: '1.381 \\times 10^{-23}',
    unit: 'J K⁻¹ (8.617×10⁻⁵ eV/K)',
    enabled: true,
  },
  {
    id: 'NA',
    name: 'Avogadro constant',
    symbol: '$N_A$',
    value: '6.022 \\times 10^{23}',
    unit: 'mol⁻¹',
    enabled: true,
  },
  {
    id: 'R',
    name: 'Molar gas constant',
    symbol: '$R$',
    value: '8.314',
    unit: 'J mol⁻¹ K⁻¹',
    enabled: true,
  },
  {
    id: 'eps0',
    name: 'Vacuum permittivity',
    symbol: '$\\varepsilon_0$',
    value: '8.854 \\times 10^{-12}',
    unit: 'F m⁻¹',
    enabled: true,
  },
  {
    id: 'mu0',
    name: 'Vacuum permeability',
    symbol: '$\\mu_0$',
    value: '4\\pi \\times 10^{-7}',
    unit: 'N A⁻²',
    enabled: true,
  },
  {
    id: 'sigma',
    name: 'Stefan–Boltzmann constant',
    symbol: '$\\sigma$',
    value: '5.670 \\times 10^{-8}',
    unit: 'W m⁻² K⁻⁴',
    enabled: true,
  },
  {
    id: 'a0',
    name: 'Bohr radius',
    symbol: '$a_0$',
    value: '0.529 \\times 10^{-10}',
    unit: 'm',
    enabled: true,
  },
  {
    id: 'muB',
    name: 'Bohr magneton',
    symbol: '$\\mu_B$',
    value: '9.274 \\times 10^{-24}',
    unit: 'J T⁻¹',
    enabled: true,
  },
  {
    id: 'g',
    name: 'Standard gravity',
    symbol: '$g$',
    value: '9.8',
    unit: 'm s⁻²',
    enabled: true,
  },
  {
    id: 'amu',
    name: 'Atomic mass unit',
    symbol: '$1\\text{ u}$',
    value: '1.661 \\times 10^{-27}',
    unit: 'kg (931.5 MeV/c²)',
    enabled: true,
  },
];

const CONSTANTS_STORAGE_KEY = 'qb_physics_constants_v1';

export function loadSavedPhysicsConstants(): PhysicsConstant[] {
  try {
    const raw = localStorage.getItem(CONSTANTS_STORAGE_KEY);
    if (!raw) return DEFAULT_PHYSICS_CONSTANTS.map((c) => ({ ...c }));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_PHYSICS_CONSTANTS.map((c) => ({ ...c }));
    }
    return parsed;
  } catch {
    return DEFAULT_PHYSICS_CONSTANTS.map((c) => ({ ...c }));
  }
}

export function savePhysicsConstants(constants: PhysicsConstant[]): void {
  try {
    localStorage.setItem(CONSTANTS_STORAGE_KEY, JSON.stringify(constants));
  } catch {
    // ignore storage quota errors
  }
}
