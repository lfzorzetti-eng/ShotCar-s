import { useCallback } from 'react';
import { api } from '@/infrastructure';
import { useCarregamento } from './useCarregamento';

/** Frase de progresso embaixo do nome da marca. */
export function textoFaltam(capturados: number, total: number): string {
  const faltam = total - capturados;
  if (faltam <= 0) return 'Álbum completo.';
  return faltam === 1 ? 'Falta 1 carro para completar.' : `Faltam ${faltam} carros para completar.`;
}

export function useAlbumController(marca: string) {
  const buscar = useCallback(() => api.albuns.daMarca(marca), [marca]);
  const { estado } = useCarregamento(buscar, marca);
  return { estado };
}
