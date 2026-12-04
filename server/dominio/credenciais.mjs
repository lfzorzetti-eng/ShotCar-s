import { erroHttp } from './erros.mjs';

export const SENHA_MINIMA = 6;

/** Normaliza e valida e-mail e senha do corpo da requisição. Lança 400 com frase de tela. */
export function lerCredenciais(corpo) {
  const email = String(corpo?.email ?? '').trim().toLowerCase();
  const senha = String(corpo?.senha ?? '');
  if (!/^\S+@\S+\.\S+$/.test(email)) throw erroHttp(400, 'E-mail inválido');
  if (senha.length < SENHA_MINIMA) throw erroHttp(400, `A senha precisa de pelo menos ${SENHA_MINIMA} caracteres`);
  return { email, senha };
}
