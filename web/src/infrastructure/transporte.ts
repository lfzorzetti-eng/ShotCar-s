/** Contrato comum do HTTP real e do mock. */
export type Metodo = 'GET' | 'POST';

export interface Requisicao {
  readonly metodo: Metodo;
  /** Caminho depois de /api, ex.: "/album/porsche". */
  readonly endpoint: string;
  readonly json?: unknown;
  readonly form?: FormData;
  readonly token?: string | null;
  readonly timeoutMs?: number;
}

export interface Transporte {
  enviar<T>(req: Requisicao): Promise<T>;
}
