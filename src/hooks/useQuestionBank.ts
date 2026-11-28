import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { getAllParsedPortalBanks, getParsedPortalBank } from '../data/questionBank/registry';
import { ParsedPortalBank } from '../types/questionBank';
import {
  getQuestionBankStoreSnapshot,
  hydrateQuestionBankStore,
  subscribeQuestionBankStore,
} from '../utils/questionBankStorage';

export function useQuestionBank(portalId: string): ParsedPortalBank | undefined {
  const store = useSyncExternalStore(
    subscribeQuestionBankStore,
    getQuestionBankStoreSnapshot,
    getQuestionBankStoreSnapshot
  );

  useEffect(() => {
    void hydrateQuestionBankStore();
  }, []);

  return useMemo(() => getParsedPortalBank(portalId), [portalId, store.version]);
}

export function useAllQuestionBanks(): ParsedPortalBank[] {
  const store = useSyncExternalStore(
    subscribeQuestionBankStore,
    getQuestionBankStoreSnapshot,
    getQuestionBankStoreSnapshot
  );

  useEffect(() => {
    void hydrateQuestionBankStore();
  }, []);

  return useMemo(() => getAllParsedPortalBanks(), [store.version]);
}
