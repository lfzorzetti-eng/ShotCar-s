import { useSyncExternalStore } from 'react';
import { lerRota, navegacao, type Rota } from '@/infrastructure';

/** Rota atual, a partir do hash. */
export function useRota(): Rota {
  const hash = useSyncExternalStore(navegacao.aoMudar, navegacao.hash);
  return lerRota(hash);
}

export const ir = navegacao.ir;

/** Hash de uma rota, para href. */
export { caminhoDe } from '@/infrastructure';
