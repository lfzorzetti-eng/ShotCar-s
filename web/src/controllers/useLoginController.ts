/** Formulário de entrar / criar conta. */
import { useCallback, useRef, useState } from 'react';
import { Envio, SENHA_MINIMA, USUARIO_TESTE } from '@/entities';
import { MODO_API, api, mensagemErro } from '@/infrastructure';
import { useJanelaLogin } from './janelaLogin';
import { useSessao } from './sessao';

export type Campo = 'email' | 'senha';
export type ErrosLogin = Partial<Record<Campo, string>>;

/** Validação antes de mandar. Mensagens dizem o que fazer. */
export function validarLogin(email: string, senha: string): ErrosLogin {
  const erros: ErrosLogin = {};
  if (!email) erros.email = 'Digite seu e-mail.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) erros.email = 'Esse e-mail não parece válido. Confira se tem @ e domínio.';
  if (senha.length < SENHA_MINIMA) erros.senha = `A senha precisa ter pelo menos ${SENHA_MINIMA} caracteres.`;
  return erros;
}

export function useLoginController({ aoEntrar }: { aoEntrar?: (criouConta: boolean) => void } = {}) {
  const janela = useJanelaLogin();
  const sessao = useSessao();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<ErrosLogin>({});
  const [envio, setEnvio] = useState<Envio>(Envio.parado);
  /** Sobe a cada tentativa recusada: a tela sacode o cartão. */
  const [recusas, setRecusas] = useState(0);
  const enviando = useRef(false); // trava clique duplo antes do re-render

  const alterar = useCallback((campo: Campo, valor: string) => {
    (campo === 'email' ? setEmail : setSenha)(valor);
    setErros((e) => ({ ...e, [campo]: undefined }));
  }, []);

  const definirModo = useCallback(
    (m: typeof janela.modo) => {
      janela.definirModo(m);
      setErros({});
    },
    [janela],
  );

  const enviar = useCallback(
    async (credenciais?: { email: string; senha: string }) => {
      if (enviando.current) return;
      const e = (credenciais?.email ?? email).trim();
      const s = credenciais?.senha ?? senha;
      const invalidos = validarLogin(e, s);
      setErros(invalidos);
      if (Object.keys(invalidos).length) {
        setRecusas((n) => n + 1);
        return;
      }

      const criar = janela.modo === 'criar';
      enviando.current = true;
      setEnvio(Envio.enviando);
      try {
        const { token } = await (criar ? api.auth.cadastrar(e, s) : api.auth.entrar(e, s));
        sessao.entrar(token);
        setEmail('');
        setSenha('');
        setEnvio(Envio.parado);
        janela.fechar();
        aoEntrar?.(criar); // a navegação fica com o GuestGuard
      } catch (erro) {
        const mensagem = mensagemErro(erro, 'Não consegui entrar. Tente de novo.');
        setErros({ [criar ? 'email' : 'senha']: mensagem });
        setEnvio(Envio.falhou(mensagem));
        setRecusas((n) => n + 1);
      } finally {
        enviando.current = false;
      }
    },
    [email, senha, janela, sessao, aoEntrar],
  );

  /** Só no modo mock: entra com a conta de exemplo. */
  const entrarComoTeste = useCallback(() => {
    janela.definirModo('entrar');
    setEmail(USUARIO_TESTE.email);
    setSenha(USUARIO_TESTE.senha);
    return enviar(USUARIO_TESTE);
  }, [janela, enviar]);

  return {
    aberta: janela.aberta,
    modo: janela.modo,
    definirModo,
    fechar: janela.fechar,
    email,
    senha,
    alterar,
    erros,
    enviando: envio.tipo === 'enviando',
    recusas,
    enviar,
    modoMock: MODO_API === 'mock',
    entrarComoTeste,
  };
}
