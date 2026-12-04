/** Catálogo e conta de exemplo do back-end falso. Os álbuns vêm do mesmo curadoria.json que o banco real usa. */
import curadoria from '../../../../curadoria.json';
import { USUARIO_TESTE } from '@/entities';
import type { Raridade } from '@/models';

export interface MarcaMock {
  readonly slug: string;
  readonly nome: string;
}

/** Mesmo formato do documento em `modelos` no Mongo; `_id` é o próprio slug. */
export interface ModeloMock {
  readonly _id: string;
  readonly slug: string;
  readonly marca: string;
  readonly nome: string;
  readonly raridade: Raridade | null;
  readonly noAlbum: boolean;
  readonly ordemAlbum: number | null;
}

interface Curadoria {
  marcas: Record<string, { nome: string; album: { slug: string; nome: string; raridade: string }[] }>;
}

const marcasCuradas = Object.entries((curadoria as Curadoria).marcas);

export const MARCAS: readonly MarcaMock[] = marcasCuradas.map(([slug, { nome }]) => ({ slug, nome }));

/** Reconhecidos pela IA, mas sem espaço no álbum: vão para a Garagem. */
const FORA_DO_ALBUM: readonly ModeloMock[] = [
  { _id: 'volkswagen-amarok', slug: 'volkswagen-amarok', marca: 'volkswagen', nome: 'Amarok', raridade: null, noAlbum: false, ordemAlbum: null },
  { _id: 'chevrolet-tracker', slug: 'chevrolet-tracker', marca: 'chevrolet', nome: 'Tracker', raridade: 'comum', noAlbum: false, ordemAlbum: null },
  { _id: 'fiat-toro', slug: 'fiat-toro', marca: 'fiat', nome: 'Toro', raridade: null, noAlbum: false, ordemAlbum: null },
];

export const MODELOS: readonly ModeloMock[] = [
  ...marcasCuradas.flatMap(([marca, { album }]) =>
    album.map((m, i) => ({ _id: m.slug, slug: m.slug, marca, nome: m.nome, raridade: m.raridade as Raridade, noAlbum: true, ordemAlbum: i + 1 })),
  ),
  ...FORA_DO_ALBUM,
];

/** O que o usuário de teste já capturou quando o mock começa. */
export const CAPTURAS_DO_TESTE: readonly { slug: string; vezes: number }[] = [
  { slug: 'volkswagen-gol', vezes: 3 },
  { slug: 'volkswagen-fusca', vezes: 1 },
  { slug: 'porsche-911', vezes: 1 },
  { slug: 'chevrolet-onix', vezes: 2 },
  { slug: 'fiat-toro', vezes: 1 },
].filter((c) => MODELOS.some((m) => m.slug === c.slug));

export { USUARIO_TESTE };
