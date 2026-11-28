import { useMemo } from 'react';
import { getAllParsedPortalBanks, getParsedPortalBank } from '../data/questionBank/registry';
import { ParsedPortalBank } from '../types/questionBank';

export function useQuestionBank(portalId: string): ParsedPortalBank | undefined {
  return useMemo(() => getParsedPortalBank(portalId), [portalId]);
}

export function useAllQuestionBanks(): ParsedPortalBank[] {
  return useMemo(() => getAllParsedPortalBanks(), []);
}
