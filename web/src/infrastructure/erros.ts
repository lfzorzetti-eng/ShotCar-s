/** Erro de API com a frase que vai para a tela. */
export class ErroApi extends Error {
  readonly status: number | null;
  /** 401: a sessão acabou. */
  readonly semLogin: boolean;
  /** Não chegou ao servidor (rede ou tempo). */
  readonly offline: boolean;

  constructor(mensagem: string, { status = null, semLogin = false, offline = false }: { status?: number | null; semLogin?: boolean; offline?: boolean } = {}) {
    super(mensagem);
    this.name = 'ErroApi';
    this.status = status;
    this.semLogin = semLogin;
    this.offline = offline;
  }
}

export const erroApi = (mensagem: string, opcoes?: ConstructorParameters<typeof ErroApi>[1]) => new ErroApi(mensagem, opcoes);

/** Frase de tela para qualquer erro. Erro de programação vira a mensagem padrão. */
export function mensagemErro(e: unknown, padrao = 'Algo deu errado. Tente de novo.'): string {
  return e instanceof ErroApi && e.message ? e.message : padrao;
}
