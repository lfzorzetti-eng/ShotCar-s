/** Sessão do usuário para toda a árvore. O token mora em infrastructure/sessao. */
import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import { emailDoToken, sessao } from '@/infrastructure';

interface Sessao {
  readonly logado: boolean;
  /** Inicial do avatar ("?" se o token não traz e-mail). */
  readonly inicial: string;
  readonly entrar: (token: string) => void;
  readonly sair: () => void;
}

const SessaoContexto = createContext<Sessao | null>(null);

export function SessaoProvider({ children }: { children: ReactNode }) {
  const token = useSyncExternalStore(sessao.aoMudar, sessao.token);
  const valor: Sessao = {
    logado: Boolean(token),
    inicial: emailDoToken(token).charAt(0).toUpperCase() || '?',
    entrar: sessao.entrar,
    sair: sessao.sair,
  };
  return <SessaoContexto.Provider value={valor}>{children}</SessaoContexto.Provider>;
}

export function useSessao(): Sessao {
  const s = useContext(SessaoContexto);
  if (!s) throw new Error('useSessao fora do SessaoProvider');
  return s;
}
