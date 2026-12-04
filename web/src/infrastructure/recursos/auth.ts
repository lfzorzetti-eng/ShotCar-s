import type { Token } from '@/models';
import { http } from '../client';

export const auth = Object.freeze({
  /** Cria a conta e já devolve o token. 409 se o e-mail já existe. */
  cadastrar: (email: string, senha: string) => http.post<Token>('/auth/cadastro', { json: { email, senha } }),
  entrar: (email: string, senha: string) => http.post<Token>('/auth/login', { json: { email, senha } }),
});
