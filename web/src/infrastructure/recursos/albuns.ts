import type { Album, AlbumResumo, GrupoGaragem } from '@/models';
import { http, segmento } from '../client';

export const albuns = Object.freeze({
  todos: () => http.get<AlbumResumo[]>('/albuns'),
  daMarca: (marca: string) => http.get<Album>(`/album/${segmento(marca)}`),
  garagem: () => http.get<GrupoGaragem[]>('/garagem'),
});
