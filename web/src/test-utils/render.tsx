/** Render com os provedores do app e o back-end falso ligado. */
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { ToastProvider } from '@/components/ui';
import { JanelaLoginProvider, SessaoProvider } from '@/controllers';
import { USUARIO_TESTE } from '@/entities';
import { api, sessao, usarTransporte } from '@/infrastructure';
import { resetarMock, transporteMock, type Sorteio } from '@/infrastructure/mock';

export function ligarMock(opcoes: { sortear?: () => Sorteio } = {}) {
  resetarMock({ semEspera: true, ...opcoes });
  usarTransporte(transporteMock);
}

/** Liga o mock e entra com o usuário de teste. */
export async function entrarComoTeste() {
  ligarMock();
  const { token } = await api.auth.entrar(USUARIO_TESTE.email, USUARIO_TESTE.senha);
  sessao.entrar(token);
}

export function renderizar(ui: ReactElement) {
  return render(
    <SessaoProvider>
      <JanelaLoginProvider>
        <ToastProvider>{ui}</ToastProvider>
      </JanelaLoginProvider>
    </SessaoProvider>,
  );
}
