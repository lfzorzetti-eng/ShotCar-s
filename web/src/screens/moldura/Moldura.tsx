/** O que aparece em toda tela: fundo, navegação, barra de abas no celular e a janela de login. */
import { useEffect, type ReactNode } from 'react';
import { DefinicoesSilhuetas, IconeAlbuns, IconeCamera, IconeGaragem, useToast } from '@/components/ui';
import { ir, useJanelaLogin, useRota, useSessao } from '@/controllers';
import { JanelaLogin } from '../login/JanelaLogin';

const ABAS = [
  { tela: 'camera', rotulo: 'Câmera', Icone: IconeCamera },
  { tela: 'albuns', rotulo: 'Álbuns', Icone: IconeAlbuns },
  { tela: 'garagem', rotulo: 'Garagem', Icone: IconeGaragem },
] as const;

export function Moldura({ children }: { children: ReactNode }) {
  const rota = useRota();
  const { logado, inicial, sair } = useSessao();
  const { abrir } = useJanelaLogin();
  const toast = useToast();
  const aba = rota.tela === 'album' ? 'albuns' : rota.tela;

  // O CSS usa body[data-view] e body.is-logged (fundo da câmera, o que aparece logado).
  useEffect(() => {
    document.body.dataset.view = rota.tela;
  }, [rota.tela]);
  useEffect(() => {
    document.body.classList.toggle('is-logged', logado);
  }, [logado]);

  const atual = (tela: string) => (tela === aba ? ('page' as const) : undefined);

  return (
    <>
      <div className="field" aria-hidden="true" />
      <DefinicoesSilhuetas />

      <nav className="nav glass" aria-label="Principal">
        <a className="brand" href={logado ? '#/albuns' : '#/'}>
          <span className="brand-mark" aria-hidden="true" />
          ShotCar's
        </a>
        <div className="tabs">
          {ABAS.map((a) => (
            <a key={a.tela} className="tab" href={`#/${a.tela}`} aria-current={atual(a.tela)}>
              {a.rotulo}
            </a>
          ))}
        </div>
        <div className="nav-right">
          <button className="btn btn-primary btn-sm guest-only" type="button" onClick={() => abrir('entrar')}>
            Entrar
          </button>
          <div className="account">
            <span className="avatar" aria-hidden="true">
              {inicial}
            </span>
            <button
              className="link-btn"
              type="button"
              onClick={() => {
                sair();
                toast('Você saiu da conta');
                ir('#/');
              }}
            >
              Sair
            </button>
          </div>
        </div>
      </nav>

      <nav className="tabbar glass" aria-label="Abas">
        {ABAS.map(({ tela, rotulo, Icone }) => (
          <a key={tela} href={`#/${tela}`} aria-current={atual(tela)}>
            <Icone />
            {rotulo}
          </a>
        ))}
      </nav>

      <main>{children}</main>
      <JanelaLogin />
    </>
  );
}
