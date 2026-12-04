/** Rotas montadas com banco falso: confere a fiação do criarApp sem Mongo nem IA. */
import { describe, expect, it } from 'vitest';
import { criarApp } from '../app.mjs';
import { criarCatalogo } from '../servicos/catalogo.mjs';

function bancoFalso() {
  const usuarios = [];
  return {
    collection(nome) {
      // Só usuarios é usada nestes testes; as outras existem para as rotas montarem.
      if (nome !== 'usuarios') return {};
      return {
        async insertOne(doc) {
          if (usuarios.some((u) => u.email === doc.email)) throw Object.assign(new Error('dup'), { code: 11000 });
          usuarios.push({ ...doc, _id: `id${usuarios.length + 1}` });
          return { insertedId: `id${usuarios.length}` };
        },
        findOne: async ({ email }) => usuarios.find((u) => u.email === email) ?? null,
      };
    },
  };
}

const montar = () =>
  criarApp({
    db: bancoFalso(),
    jwtSecret: 'segredo-de-teste',
    reconhecedor: { nome: 'nenhum', identify: async () => ({}) },
    catalogo: async () => [],
    fotos: { salvar: async () => '/fotos/x.jpg', apagar: async () => {} },
  });

describe('criarApp', () => {
  it('exige JWT_SECRET', async () => {
    await expect(criarApp({ db: bancoFalso() })).rejects.toThrow(/JWT_SECRET/);
  });

  it('cadastra, recusa e-mail repetido e faz login', async () => {
    const app = await montar();
    const corpo = { email: 'ana@mail.com', senha: '123456' };
    const cadastro = await app.inject({ method: 'POST', url: '/api/auth/cadastro', payload: corpo });
    expect(cadastro.statusCode).toBe(201);
    expect(cadastro.json().token).toEqual(expect.any(String));

    const repetido = await app.inject({ method: 'POST', url: '/api/auth/cadastro', payload: corpo });
    expect(repetido.statusCode).toBe(409);

    const login = await app.inject({ method: 'POST', url: '/api/auth/login', payload: corpo });
    expect(login.statusCode).toBe(200);
    const errado = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { ...corpo, senha: 'outra-senha' } });
    expect(errado.json()).toEqual({ erro: 'E-mail ou senha incorretos' });
  });

  it('devolve erro de validação com a frase para a tela', async () => {
    const app = await montar();
    const r = await app.inject({ method: 'POST', url: '/api/auth/login', payload: { email: 'x', senha: '123456' } });
    expect(r.statusCode).toBe(400);
    expect(r.json()).toEqual({ erro: 'E-mail inválido' });
  });

  it('rotas privadas pedem login', async () => {
    const app = await montar();
    for (const [method, url] of [
      ['GET', '/api/albuns'],
      ['GET', '/api/garagem'],
      ['GET', '/api/album/porsche'],
      ['POST', '/api/capturas'],
    ]) {
      const r = await app.inject({ method, url });
      expect({ url, status: r.statusCode }).toEqual({ url, status: 401 });
    }
  });
});

describe('criarCatalogo', () => {
  it('guarda em memória pelo tempo do TTL', async () => {
    let buscas = 0;
    let agora = 0;
    const db = { collection: () => ({ find: () => ({ toArray: async () => [{ slug: `m${++buscas}` }] }) }) };
    const catalogo = criarCatalogo(db, { ttlMs: 1000, agora: () => agora });
    await catalogo();
    agora = 500;
    expect(await catalogo()).toEqual([{ slug: 'm1' }]);
    agora = 1501;
    expect(await catalogo()).toEqual([{ slug: 'm2' }]);
  });
});
