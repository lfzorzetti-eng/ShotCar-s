/** Estado da janela de login, aberta de qualquer lugar (nav, landing, guard). */
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

export type ModoLogin = 'entrar' | 'criar';

/** Para onde ir depois do login quando ninguém pediu outro lugar. */
export const DESTINO_PADRAO = '#/albuns';

interface JanelaLogin {
  readonly aberta: boolean;
  readonly modo: ModoLogin;
  readonly abrir: (modo?: ModoLogin, destino?: string) => void;
  readonly fechar: () => void;
  readonly definirModo: (modo: ModoLogin) => void;
  /** Para onde ir quando o login der certo (quem leva é o GuestGuard). */
  readonly destino: () => string;
}

const Contexto = createContext<JanelaLogin | null>(null);

export function JanelaLoginProvider({ children }: { children: ReactNode }) {
  const [aberta, setAberta] = useState(false);
  const [modo, definirModo] = useState<ModoLogin>('entrar');
  const destino = useRef(DESTINO_PADRAO);

  // Abrir sem destino (botões da landing) volta ao padrão: não herda o de uma tentativa antiga.
  const abrir = useCallback((m: ModoLogin = 'entrar', d: string = DESTINO_PADRAO) => {
    destino.current = d;
    definirModo(m);
    setAberta(true);
  }, []);
  const fechar = useCallback(() => setAberta(false), []);
  const lerDestino = useCallback(() => destino.current, []);

  const valor = useMemo(() => ({ aberta, modo, abrir, fechar, definirModo, destino: lerDestino }), [aberta, modo, abrir, fechar, lerDestino]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useJanelaLogin(): JanelaLogin {
  const j = useContext(Contexto);
  if (!j) throw new Error('useJanelaLogin fora do JanelaLoginProvider');
  return j;
}
