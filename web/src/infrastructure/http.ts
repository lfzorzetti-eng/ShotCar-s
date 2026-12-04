/** Transporte real: fetch com tempo limite e erro em frase de tela. */
import { TIMEOUT_MS } from './config';
import { erroApi } from './erros';
import type { Requisicao, Transporte } from './transporte';

export function criarTransporteHttp(baseUrl: string, fetcher: typeof fetch = (...a) => fetch(...a)): Transporte {
  return {
    async enviar<T>({ metodo, endpoint, json, form, token, timeoutMs = TIMEOUT_MS }: Requisicao): Promise<T> {
      const headers: Record<string, string> = {};
      if (token) headers.authorization = `Bearer ${token}`;
      if (json !== undefined) headers['content-type'] = 'application/json';

      const controle = new AbortController();
      const relogio = setTimeout(() => controle.abort(), timeoutMs);
      let resposta: Response;
      try {
        resposta = await fetcher(`${baseUrl}${endpoint}`, {
          method: metodo,
          headers,
          body: json !== undefined ? JSON.stringify(json) : form,
          signal: controle.signal,
        });
      } catch {
        const demorou = controle.signal.aborted;
        throw erroApi(demorou ? 'O servidor demorou para responder. Tente de novo.' : 'Sem conexão com o servidor. Confira a internet e tente de novo.', {
          offline: true,
        });
      } finally {
        clearTimeout(relogio);
      }

      const corpo = await resposta.json().catch(() => ({}));
      if (!resposta.ok) {
        throw erroApi(corpo?.erro || `Erro ${resposta.status}`, { status: resposta.status, semLogin: resposta.status === 401 });
      }
      return corpo as T;
    },
  };
}
