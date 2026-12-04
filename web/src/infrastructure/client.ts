/** Escolhe o transporte, injeta o token e derruba a sessão quando a API responde 401. */
import { BASE_URL, MODO_API } from './config';
import { ErroApi } from './erros';
import { criarTransporteHttp } from './http';
import { sessao } from './sessao';
import type { Metodo, Requisicao, Transporte } from './transporte';

// O mock só entra no bundle quando é usado.
let transporte: Promise<Transporte> =
  MODO_API === 'mock' ? import('./mock').then((m) => m.transporteMock) : Promise.resolve(criarTransporteHttp(BASE_URL));

/** Para testes: troca o transporte. */
export function usarTransporte(t: Transporte) {
  transporte = Promise.resolve(t);
}

async function pedir<T>(metodo: Metodo, endpoint: string, extra: Omit<Requisicao, 'metodo' | 'endpoint' | 'token'> = {}): Promise<T> {
  const token = sessao.token();
  try {
    return await (await transporte).enviar<T>({ metodo, endpoint, token, ...extra });
  } catch (e) {
    if (e instanceof ErroApi && e.semLogin && token) sessao.sair();
    throw e;
  }
}

export const http = Object.freeze({
  get: <T>(endpoint: string) => pedir<T>('GET', endpoint),
  post: <T>(endpoint: string, extra?: Omit<Requisicao, 'metodo' | 'endpoint' | 'token'>) => pedir<T>('POST', endpoint, extra),
});

/** Parte de caminho segura: "volks wagen" → "volks%20wagen". */
export const segmento = (valor: string) => encodeURIComponent(valor);
