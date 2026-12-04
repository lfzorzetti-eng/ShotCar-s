/** Janela de entrar / criar conta. Fica sempre montada para a transição de abrir e fechar. */
import { useEffect, useRef } from 'react';
import { useToast } from '@/components/ui';
import { useLoginController, type Campo, type ModoLogin } from '@/controllers';

const TEXTOS: Record<ModoLogin, { titulo: string; sub: string; botao: string; autocomplete: string }> = {
  entrar: { titulo: 'Entrar', sub: 'Seus álbuns continuam de onde você parou.', botao: 'Entrar', autocomplete: 'current-password' },
  criar: { titulo: 'Criar conta', sub: 'Leva menos de um minuto. Depois é só apontar a câmera.', botao: 'Criar conta', autocomplete: 'new-password' },
};

/** Espera a janela começar a abrir antes de pôr o foco no e-mail. */
const ATRASO_FOCO_MS = 150;

export function JanelaLogin() {
  const toast = useToast();
  const c = useLoginController({
    aoEntrar: (criou) => toast(criou ? 'Conta criada. Aponte a câmera para o primeiro carro.' : 'Que bom ver você de novo'),
  });
  const cartao = useRef<HTMLDivElement>(null);
  const campoEmail = useRef<HTMLInputElement>(null);
  const t = TEXTOS[c.modo];
  const { aberta, fechar, recusas } = c;

  useEffect(() => {
    if (!aberta) return;
    const foco = setTimeout(() => campoEmail.current?.focus(), ATRASO_FOCO_MS);
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && fechar();
    addEventListener('keydown', aoTeclar);
    return () => {
      clearTimeout(foco);
      removeEventListener('keydown', aoTeclar);
    };
  }, [aberta, fechar]);

  // Tentativa recusada: sacode o cartão (remove e recoloca a classe para repetir a animação).
  useEffect(() => {
    const el = cartao.current;
    if (!recusas || !el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }, [recusas]);

  const campo = (nome: Campo, rotulo: string, tipo: string, autocomplete: string, dica: string) => (
    <div className="field-row">
      <label htmlFor={`f-${nome}`}>{rotulo}</label>
      <input
        ref={nome === 'email' ? campoEmail : undefined}
        id={`f-${nome}`}
        name={nome}
        type={tipo}
        autoComplete={autocomplete}
        placeholder={dica}
        value={c[nome]}
        aria-invalid={c.erros[nome] ? true : undefined}
        aria-describedby={`e-${nome}`}
        onChange={(e) => c.alterar(nome, e.target.value)}
      />
      <span className="err" id={`e-${nome}`}>
        {c.erros[nome] ?? ''}
      </span>
    </div>
  );

  return (
    // Clique no fundo fecha; pelo teclado fecha com Esc (efeito acima) ou pelo botão ×.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div className={`auth ${c.aberta ? 'is-open' : ''}`} aria-hidden={!c.aberta} onClick={(e) => e.target === e.currentTarget && c.fechar()}>
      <div className="auth-card glass" role="dialog" aria-modal="true" aria-labelledby="auth-title" ref={cartao}>
        <button className="auth-close" type="button" aria-label="Fechar" onClick={c.fechar}>
          ×
        </button>
        <h2 id="auth-title">{t.titulo}</h2>
        <p className="auth-sub">{t.sub}</p>
        <div className="seg" role="group" aria-label="Tipo de acesso">
          {(['entrar', 'criar'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={c.modo === m} onClick={() => c.definirModo(m)}>
              {TEXTOS[m].titulo}
            </button>
          ))}
        </div>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void c.enviar();
          }}
        >
          {campo('email', 'E-mail', 'email', 'email', 'voce@email.com')}
          {campo('senha', 'Senha', 'password', t.autocomplete, 'Mínimo de 6 caracteres')}
          <button className="btn btn-primary" type="submit" disabled={c.enviando}>
            {t.botao}
          </button>
          {c.modoMock && (
            <button className="btn btn-glass" type="button" disabled={c.enviando} onClick={() => void c.entrarComoTeste()}>
              Entrar com a conta de teste
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
