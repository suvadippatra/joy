import day1To6DemoRaw from './sheets/day_1_6_demo_104.txt?raw';
import day1PyqRaw from './sheets/day_1_tifr_csir_75.txt?raw';
import day2PyqRaw from './sheets/day_2_tifr_csir_57.txt?raw';
import day3PyqRaw from './sheets/day_3_tifr_csir_71.txt?raw';
import day4PyqRaw from './sheets/day_4_tifr_csir_83.txt?raw';
import day5To6PyqRaw from './sheets/day_5_6_tifr_csir_199.txt?raw';
import day8PyqRaw from './sheets/day_8_tifr_csir_132.txt?raw';
import { SheetSource } from '../../types/questionBank';

/**
 * Isolated chunk for raw .txt question database sheets (~2 MB).
 * Loaded on-demand when entering Question Bank routes, using global search,
 * or pre-caching all data via the Settings Offline Data button.
 */
export const BUNDLED_PORTAL_SHEETS: Record<string, SheetSource[]> = {
  'advanced-physics': [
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
    {
      id: 'day_8_tifr_csir_132',
      label: 'Day 8 TIFR & CSIR NET PYQs (132 Qs)',
      rawText: day8PyqRaw,
    },
  ],
};
