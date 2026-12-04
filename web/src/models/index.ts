/** Formato das respostas da API (server/rotas). Só tipos. */

export const RARIDADES = ['comum', 'incomum', 'raro', 'epico', 'lendario'] as const;
export type Raridade = (typeof RARIDADES)[number];

export interface Marca {
  readonly slug: string;
  readonly nome: string;
}

export interface Progresso {
  readonly capturados: number;
  readonly total: number;
}

/** Modelo do catálogo como aparece no resultado de uma captura. */
export interface ModeloResumo {
  readonly slug: string;
  readonly nome: string;
  /** Slug da marca. */
  readonly marca: string;
  readonly raridade: Raridade | null;
  /** false = vai para a Garagem. */
  readonly noAlbum: boolean;
}

/** Um espaço do álbum ou um carro da Garagem. */
export interface Cartao {
  readonly slug: string;
  readonly nome: string;
  readonly raridade: Raridade | null;
  readonly capturado: boolean;
  readonly vezes: number;
  readonly fotoUrl: string | null;
  readonly geracao: string | null;
  readonly primeiraEm: string | null;
}

/** GET /albuns */
export interface AlbumResumo {
  readonly slug: string;
  readonly nome: string;
  readonly progresso: Progresso;
  /** Quantos carros dessa marca estão na Garagem. */
  readonly garagem: number;
  readonly melhorRaridade: Raridade | null;
  /** Capturas no álbum de nível raro ou acima. */
  readonly raros: number;
}

/** GET /album/:marca */
export interface Album {
  readonly marca: Marca;
  readonly progresso: Progresso;
  readonly porRaridade: Partial<Record<Raridade, Progresso>>;
  readonly espacos: readonly Cartao[];
  readonly garagem: readonly Cartao[];
}

/** GET /garagem */
export interface GrupoGaragem {
  readonly marca: Marca;
  readonly carros: readonly Cartao[];
}

/** POST /auth/cadastro e /auth/login */
export interface Token {
  readonly token: string;
}

/** POST /capturas e /capturas/:id/confirmar */
export type ResultadoCaptura =
  | {
      readonly resultado: 'capturado';
      readonly modelo: ModeloResumo;
      readonly novo: boolean;
      readonly confianca?: number;
      readonly fotoUrl: string | null;
    }
  | {
      readonly resultado: 'confirmar';
      readonly capturaId: string;
      readonly palpites: readonly ModeloResumo[];
      readonly fotoUrl: string | null;
    }
  | { readonly resultado: 'desconhecido' }
  | { readonly resultado: 'descartado' };
