import { useSyncExternalStore } from 'react';

const consulta = () => matchMedia('(prefers-reduced-motion: reduce)');

/** true quando o sistema pede "reduzir movimento". Toda animação em JS consulta isto. */
export function useReduzirMovimento(): boolean {
  return useSyncExternalStore(
    (f) => {
      const m = consulta();
      m.addEventListener('change', f);
      return () => m.removeEventListener('change', f);
    },
    () => consulta().matches,
    () => false,
  );
}

/** Para código fora de componente (handlers, efeitos). */
export const reduzirMovimento = () => consulta().matches;
