/** Guards de rota: quem não está logado não entra nas funcionalidades; quem está não volta à apresentação. */
import { useEffect, type ReactNode } from 'react';
import { caminhoDe, navegacao } from '@/infrastructure';
import { useJanelaLogin } from './janelaLogin';
import { useRota } from './useRota';
import { useSessao } from './sessao';

/** Espera curta para a landing aparecer antes da janela de login. */
export const ATRASO_LOGIN_MS = 300;

export function AuthGuard({ children }: { children: ReactNode }) {
  const { logado } = useSessao();
  const { abrir } = useJanelaLogin();
  // Lido no render: depois do redirecionamento o hash já é "#/".
  const destino = caminhoDe(useRota());

  useEffect(() => {
    if (logado) return;
    navegacao.ir('#/', { substituir: true });
    // Sem cancelar na desmontagem: o guard some assim que a rota vira "#/", e a janela ainda precisa abrir.
    setTimeout(() => abrir('entrar', destino), ATRASO_LOGIN_MS);
  }, [logado, abrir, destino]);

  return logado ? children : null;
}

/**
 * Logado na apresentação vai para o destino do login (ou álbuns). É o único lugar que navega depois de entrar:
 * se o controller do login também navegasse, os dois disputariam o endereço.
 */
export function GuestGuard({ children }: { children: ReactNode }) {
  const { logado } = useSessao();
  const { destino } = useJanelaLogin();
  useEffect(() => {
    if (logado) navegacao.ir(destino(), { substituir: true });
  }, [logado, destino]);
  return logado ? null : children;
}
