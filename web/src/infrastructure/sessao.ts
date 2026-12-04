/** Token JWT guardado no navegador. Quem precisa reagir a mudanças assina com `aoMudar`. */
const CHAVE = 'shotcars-token';

let emMemoria: string | null = null; // Safari privado pode bloquear o localStorage.
const ouvintes = new Set<() => void>();

function ler(): string | null {
  try {
    return localStorage.getItem(CHAVE);
  } catch {
    return emMemoria;
  }
}

function gravar(valor: string | null) {
  emMemoria = valor;
  try {
    if (valor) localStorage.setItem(CHAVE, valor);
    else localStorage.removeItem(CHAVE);
  } catch {
    // fica só na memória
  }
  ouvintes.forEach((f) => f());
}

export const sessao = Object.freeze({
  token: ler,
  entrar: (token: string) => gravar(token),
  sair: () => gravar(null),
  aoMudar(f: () => void) {
    ouvintes.add(f);
    return () => ouvintes.delete(f);
  },
});

/** E-mail que vem no próprio token, só para a inicial do avatar. */
export function emailDoToken(token: string | null): string {
  if (!token) return '';
  try {
    const parte = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return String(JSON.parse(atob(parte)).email ?? '');
  } catch {
    return '';
  }
}
