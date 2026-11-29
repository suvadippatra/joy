import { useEffect, useMemo, useSyncExternalStore } from 'react';
import {
  areBundledSheetsLoaded,
  ensureBundledSheetsLoaded,
  getAllParsedPortalBanks,
  getParsedPortalBank,
} from '../data/questionBank/registry';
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
    void ensureBundledSheetsLoaded();
  }, []);

  return useMemo(() => getParsedPortalBank(portalId), [portalId, store.version]);
}

export function useAllQuestionBanks(options?: { lazy?: boolean }): ParsedPortalBank[] {
  const lazy = Boolean(options?.lazy);
  const store = useSyncExternalStore(
    subscribeQuestionBankStore,
    getQuestionBankStoreSnapshot,
    getQuestionBankStoreSnapshot
  );

  useEffect(() => {
    void hydrateQuestionBankStore();
    if (!lazy) {
      void ensureBundledSheetsLoaded();
    }
  }, [lazy]);

  return useMemo(() => {
    if (lazy && !areBundledSheetsLoaded() && !store.offlineBanks) {
      return [];
    }
    return getAllParsedPortalBanks();
  }, [lazy, store.version, store.offlineBanks]);
}

