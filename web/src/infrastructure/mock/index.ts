/**
 * Back-end falso. Implementa as mesmas rotas de server/rotas com o banco no localStorage,
 * e monta as respostas com as mesmas regras puras do back (server/dominio).
 */
import { agruparGaragem, resumirAlbum, resumirMarcas } from '@dominio/album.mjs';
import { classificarReconhecimento, resumoModelo } from '@dominio/captura.mjs';
import { lerCredenciais } from '@dominio/credenciais.mjs';
import { erroApi } from '../erros';
import type { Requisicao, Transporte } from '../transporte';
import { CAPTURAS_DO_TESTE, MARCAS, MODELOS, USUARIO_TESTE, type ModeloMock } from './dados';

export const LATENCIA_MS = 350;
export const LATENCIA_IA_MS = 1400;
const CHAVE = 'shotcars-mock';

interface UsuarioMock {
  id: string;
  email: string;
  senha: string;
}

interface CapturaMock {
  id: string;
  usuarioId: string;
  slug: string;
  status: 'confirmada' | 'pendente';
  palpites?: string[];
  confianca: number;
  criadoEm: string;
}

interface Banco {
  proximoId: number;
  usuarios: UsuarioMock[];
  capturas: CapturaMock[];
}

/** Resultado sorteado da "IA". Trocável nos testes. */
export interface Sorteio {
  slug: string;
  confianca: number;
  palpites: string[];
}

const sortearPadrao = (): Sorteio => {
  const qualquer = () => MODELOS[Math.floor(Math.random() * MODELOS.length)].slug;
  // 1 em 8 não reconhece, para dar para ver esse caminho na demo.
  if (Math.random() < 0.125) return { slug: 'desconhecido', confianca: 0, palpites: [] };
  const slug = qualquer();
  return { slug, confianca: Math.random(), palpites: [...new Set([slug, qualquer(), qualquer()])] };
};

/** E2E: um resultado fixo em localStorage["shotcars-mock-sorteio"] (JSON de Sorteio) substitui o sorteio. */
export const CHAVE_SORTEIO_FIXO = 'shotcars-mock-sorteio';

function sorteioFixo(): Sorteio | null {
  try {
    const fixo = localStorage.getItem(CHAVE_SORTEIO_FIXO);
    return fixo ? (JSON.parse(fixo) as Sorteio) : null;
  } catch {
    return null;
  }
}

let sortear = () => sorteioFixo() ?? sortearPadrao();
let esperar = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

function bancoInicial(): Banco {
  const banco: Banco = { proximoId: 2, usuarios: [{ id: 'u1', ...USUARIO_TESTE }], capturas: [] };
  const dia = 24 * 60 * 60 * 1000;
  CAPTURAS_DO_TESTE.forEach(({ slug, vezes }, i) => {
    for (let n = 0; n < vezes; n++) {
      banco.capturas.push({ id: `c${banco.proximoId++}`, usuarioId: 'u1', slug, status: 'confirmada', confianca: 0.9, criadoEm: new Date(Date.UTC(2026, 10, 1) + (i * 3 + n) * dia).toISOString() });
    }
  });
  return banco;
}

function carregar(): Banco {
  try {
    const salvo = localStorage.getItem(CHAVE);
    if (salvo) return JSON.parse(salvo) as Banco;
  } catch {
    // banco novo
  }
  return bancoInicial();
}

let banco = carregar();

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(banco));
  } catch {
    // sem localStorage: fica só na memória
  }
}

/** Para testes: volta ao banco inicial e permite trocar o sorteio e a espera. */
export function resetarMock(opcoes: { sortear?: () => Sorteio; semEspera?: boolean } = {}) {
  banco = bancoInicial();
  sortear = opcoes.sortear ?? (() => sorteioFixo() ?? sortearPadrao());
  esperar = opcoes.semEspera ? () => Promise.resolve() : (ms) => new Promise<void>((ok) => setTimeout(ok, ms));
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // nada
  }
}

// ------------------------------------------------------------ token falso no formato de JWT

const base64url = (texto: string) => btoa(texto).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const tokenDe = (u: UsuarioMock) => ({ token: `mock.${base64url(JSON.stringify({ sub: u.id, email: u.email }))}.mock` });

function usuarioDoToken(token: string | null | undefined): UsuarioMock {
  try {
    const parte = token!.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { sub } = JSON.parse(atob(parte));
    const usuario = banco.usuarios.find((u) => u.id === sub);
    if (usuario) return usuario;
  } catch {
    // cai no 401
  }
  throw erroApi('Faça login de novo', { status: 401, semLogin: true });
}

// ------------------------------------------------------------ o que o aggregate do Mongo devolveria

const modeloPorSlug = new Map(MODELOS.map((m) => [m.slug, m]));

function capturasAgrupadas(usuarioId: string, marca?: string) {
  const grupos = new Map<string, { _id: string; primeira: { fotoUrl: null; geracao: null; criadoEm: string }; vezes: number; modelo: ModeloMock }>();
  const doUsuario = banco.capturas.filter((c) => c.usuarioId === usuarioId && c.status === 'confirmada').toSorted((a, b) => a.criadoEm.localeCompare(b.criadoEm));
  for (const c of doUsuario) {
    const modelo = modeloPorSlug.get(c.slug);
    if (!modelo || (marca && modelo.marca !== marca)) continue;
    const grupo = grupos.get(c.slug);
    if (grupo) grupo.vezes++;
    else grupos.set(c.slug, { _id: c.slug, primeira: { fotoUrl: null, geracao: null, criadoEm: c.criadoEm }, vezes: 1, modelo });
  }
  return [...grupos.values()];
}

const marcasPorNome = () => MARCAS.toSorted((a, b) => a.nome.localeCompare(b.nome));

const jaCapturou = (usuarioId: string, slug: string) => banco.capturas.some((c) => c.usuarioId === usuarioId && c.slug === slug && c.status === 'confirmada');

// ------------------------------------------------------------ rotas

type Rota = (req: Requisicao, params: string[]) => unknown;

function credenciais(json: unknown) {
  try {
    return lerCredenciais(json);
  } catch (e) {
    throw erroApi((e as Error).message, { status: 400 });
  }
}

const ROTAS: [string, RegExp, Rota][] = [
  [
    'POST',
    /^\/auth\/cadastro$/,
    ({ json }) => {
      const { email, senha } = credenciais(json);
      if (banco.usuarios.some((u) => u.email === email)) throw erroApi('Já existe uma conta com esse e-mail', { status: 409 });
      const usuario = { id: `u${banco.proximoId++}`, email, senha };
      banco.usuarios.push(usuario);
      return tokenDe(usuario);
    },
  ],
  [
    'POST',
    /^\/auth\/login$/,
    ({ json }) => {
      const { email, senha } = credenciais(json);
      const usuario = banco.usuarios.find((u) => u.email === email && u.senha === senha);
      if (!usuario) throw erroApi('E-mail ou senha incorretos', { status: 401 });
      return tokenDe(usuario);
    },
  ],
  [
    'POST',
    /^\/capturas$/,
    ({ token, form }) => {
      const usuario = usuarioDoToken(token);
      if (!(form?.get('foto') instanceof Blob)) throw erroApi('Envie uma foto no campo "foto"', { status: 400 });
      const r = sortear();
      const decisao = classificarReconhecimento(r);
      if (decisao === 'desconhecido') return { resultado: 'desconhecido' };
      const modelo = modeloPorSlug.get(r.slug)!;
      const captura: CapturaMock = { id: `c${banco.proximoId++}`, usuarioId: usuario.id, slug: modelo.slug, status: 'confirmada', confianca: r.confianca, criadoEm: new Date().toISOString() };
      if (decisao === 'capturado') {
        const novo = !jaCapturou(usuario.id, modelo.slug);
        banco.capturas.push(captura);
        return { resultado: 'capturado', modelo: resumoModelo(modelo), novo, confianca: r.confianca, fotoUrl: null };
      }
      const palpites = r.palpites.filter((s) => modeloPorSlug.has(s)).slice(0, 3);
      banco.capturas.push({ ...captura, status: 'pendente', palpites });
      return { resultado: 'confirmar', capturaId: captura.id, palpites: palpites.map((s) => resumoModelo(modeloPorSlug.get(s)!)), fotoUrl: null };
    },
  ],
  [
    'POST',
    /^\/capturas\/([^/]+)\/confirmar$/,
    ({ token, json }, [id]) => {
      const usuario = usuarioDoToken(token);
      const captura = banco.capturas.find((c) => c.id === id && c.usuarioId === usuario.id && c.status === 'pendente');
      if (!captura) throw erroApi('Captura não encontrada', { status: 404 });
      const slug = (json as { slug?: string | null } | undefined)?.slug ?? null;
      if (slug === null) {
        banco.capturas = banco.capturas.filter((c) => c !== captura);
        return { resultado: 'descartado' };
      }
      if (!captura.palpites?.includes(slug)) throw erroApi('Escolha um dos palpites', { status: 400 });
      const novo = !jaCapturou(usuario.id, slug);
      Object.assign(captura, { slug, status: 'confirmada', palpites: undefined });
      return { resultado: 'capturado', modelo: resumoModelo(modeloPorSlug.get(slug)!), novo, fotoUrl: null };
    },
  ],
  [
    'GET',
    /^\/albuns$/,
    ({ token }) => {
      const usuario = usuarioDoToken(token);
      const totais = MARCAS.map((m) => ({ _id: m.slug, total: MODELOS.filter((x) => x.marca === m.slug && x.noAlbum).length })).filter((t) => t.total);
      return resumirMarcas(marcasPorNome(), totais, capturasAgrupadas(usuario.id));
    },
  ],
  ['GET', /^\/garagem$/, ({ token }) => agruparGaragem(marcasPorNome(), capturasAgrupadas(usuarioDoToken(token).id))],
  [
    'GET',
    /^\/album\/([^/]+)$/,
    ({ token }, [marcaCodificada]) => {
      const usuario = usuarioDoToken(token);
      const marca = decodeURIComponent(marcaCodificada);
      const marcaDoc = MARCAS.find((m) => m.slug === marca);
      if (!marcaDoc) throw erroApi('Álbum não encontrado', { status: 404 });
      const espacos = MODELOS.filter((m) => m.marca === marca && m.noAlbum).toSorted((a, b) => (a.ordemAlbum ?? 0) - (b.ordemAlbum ?? 0));
      return resumirAlbum(marcaDoc, espacos, capturasAgrupadas(usuario.id, marca));
    },
  ],
];

export const transporteMock: Transporte = {
  async enviar<T>(req: Requisicao): Promise<T> {
    await esperar(req.endpoint === '/capturas' ? LATENCIA_IA_MS : LATENCIA_MS);
    for (const [metodo, padrao, rota] of ROTAS) {
      const achou = req.metodo === metodo && req.endpoint.match(padrao);
      if (achou) {
        // Cópia: quem chama nunca segura referência do banco.
        const resposta = structuredClone(rota(req, achou.slice(1)));
        salvar();
        return resposta as T;
      }
    }
    throw erroApi(`Rota não existe no mock: ${req.metodo} ${req.endpoint}`, { status: 404 });
  },
};
