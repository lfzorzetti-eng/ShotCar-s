import { api } from '@/infrastructure';
import type { AlbumResumo } from '@/models';
import { useCarregamento } from './useCarregamento';

/** Totais do topo da tela de álbuns. */
export function resumoGeral(albuns: readonly AlbumResumo[]) {
  const soma = (f: (a: AlbumResumo) => number) => albuns.reduce((s, a) => s + f(a), 0);
  return { capturados: soma((a) => a.progresso.capturados), espacos: soma((a) => a.progresso.total), raros: soma((a) => a.raros) };
}

/** 0 a 100, arredondado. Álbum sem espaço conta como 0%. */
export const porcentagem = (capturados: number, total: number) => (total ? Math.round((capturados / total) * 100) : 0);

export function useAlbunsController() {
  const { estado } = useCarregamento(api.albuns.todos, 'albuns');
  const resumo = estado.tipo === 'sucesso' ? resumoGeral(estado.dados) : null;
  return { estado, resumo };
}
