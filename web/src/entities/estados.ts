/** Estados de tela como uniões discriminadas. Puro, sem React. */
import type { ModeloResumo } from '@/models';

// ------------------------------------------------------------ carregamento

export type Carregamento<T> =
  | { readonly tipo: 'carregando' }
  | { readonly tipo: 'vazio' }
  | { readonly tipo: 'sucesso'; readonly dados: T }
  | { readonly tipo: 'erro'; readonly mensagem: string };

export const Carregamento = Object.freeze({
  carregando: { tipo: 'carregando' } as Carregamento<never>,
  vazio: { tipo: 'vazio' } as Carregamento<never>,
  sucesso: <T>(dados: T): Carregamento<T> => ({ tipo: 'sucesso', dados }),
  erro: (mensagem: string): Carregamento<never> => ({ tipo: 'erro', mensagem }),
  /** Lista vazia vira `vazio`; o resto vira `sucesso`. */
  de: <T>(dados: T): Carregamento<T> => (Array.isArray(dados) && dados.length === 0 ? Carregamento.vazio : Carregamento.sucesso(dados)),
});

// ------------------------------------------------------------ envio de formulário

export type Envio = { readonly tipo: 'parado' } | { readonly tipo: 'enviando' } | { readonly tipo: 'falhou'; readonly mensagem: string };

export const Envio = Object.freeze({
  parado: { tipo: 'parado' } as Envio,
  enviando: { tipo: 'enviando' } as Envio,
  falhou: (mensagem: string): Envio => ({ tipo: 'falhou', mensagem }),
  podeEnviar: (e: Envio) => e.tipo !== 'enviando',
});

// ------------------------------------------------------------ câmera

export type EstadoCamera =
  | { readonly fase: 'desligada' }
  | { readonly fase: 'indisponivel' }
  | { readonly fase: 'abrindo' }
  | { readonly fase: 'bloqueada'; readonly mensagem: string }
  /** `descartou` = o usuário acabou de dizer "nenhum desses". */
  | { readonly fase: 'pronta'; readonly descartou: boolean }
  | { readonly fase: 'reconhecendo' }
  | { readonly fase: 'capturado'; readonly modelo: ModeloResumo; readonly novo: boolean; readonly confianca: number | null }
  | { readonly fase: 'confirmar'; readonly capturaId: string; readonly palpites: readonly ModeloResumo[]; readonly enviando: boolean }
  | { readonly fase: 'desconhecido' }
  | { readonly fase: 'falha'; readonly mensagem: string };

export const EstadoCamera = Object.freeze({
  desligada: { fase: 'desligada' } as EstadoCamera,
  pronta: (descartou = false): EstadoCamera => ({ fase: 'pronta', descartou }),
  /** Câmera ligada (mostra o vídeo e libera o resultado anterior). */
  temImagem: (e: EstadoCamera) => !['desligada', 'indisponivel', 'abrindo', 'bloqueada'].includes(e.fase),
  podeCapturar: (e: EstadoCamera) => e.fase === 'pronta',
});
