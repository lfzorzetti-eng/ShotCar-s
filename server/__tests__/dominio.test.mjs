import { describe, expect, it } from 'vitest';
import { agruparGaragem, cartao, resumirAlbum, resumirMarcas } from '../dominio/album.mjs';
import { CONFIANCA_MINIMA, classificarReconhecimento, resumoModelo } from '../dominio/captura.mjs';
import { lerCredenciais } from '../dominio/credenciais.mjs';
import { normalizar, resolverMarca, slugify } from '../dominio/normalizar.mjs';
import { RARIDADES, nivel } from '../dominio/raridades.mjs';

const modelo = (slug, marca, raridade, noAlbum = true) => ({ _id: slug, slug, marca, nome: slug.split('-').slice(1).join(' '), raridade, noAlbum });
const grupo = (m, vezes = 1) => ({ _id: m._id, primeira: { fotoUrl: `/fotos/${m.slug}.jpg`, geracao: null, criadoEm: '2026-11-01' }, vezes, modelo: m });

const gol = modelo('vw-gol', 'vw', 'comum');
const fusca = modelo('vw-fusca', 'vw', 'incomum');
const sp2 = modelo('vw-sp2', 'vw', 'epico');
const amarok = modelo('vw-amarok', 'vw', null, false);
const vw = { slug: 'vw', nome: 'Volkswagen' };

describe('raridades', () => {
  it('ordena do comum ao lendário', () => {
    expect(RARIDADES).toEqual(['comum', 'incomum', 'raro', 'epico', 'lendario']);
    expect(nivel('raro')).toBe(2);
    expect(nivel(null)).toBe(-1);
  });
});

describe('cartao', () => {
  it('espaço vazio não tem foto nem vezes', () => {
    expect(cartao(gol, undefined)).toMatchObject({ capturado: false, vezes: 0, fotoUrl: null });
  });
  it('espaço capturado traz a primeira foto e as vezes', () => {
    expect(cartao(gol, grupo(gol, 3))).toMatchObject({ capturado: true, vezes: 3, fotoUrl: '/fotos/vw-gol.jpg' });
  });
});

describe('resumirAlbum', () => {
  const album = resumirAlbum(vw, [gol, fusca, sp2], [grupo(gol), grupo(amarok)]);

  it('conta o progresso só com espaços do álbum', () => {
    expect(album.progresso).toEqual({ capturados: 1, total: 3 });
  });
  it('separa por raridade só os níveis que existem', () => {
    expect(album.porRaridade).toEqual({ comum: { capturados: 1, total: 1 }, incomum: { capturados: 0, total: 1 }, epico: { capturados: 0, total: 1 } });
  });
  it('carro fora da curadoria vai para a Garagem da marca', () => {
    expect(album.garagem.map((g) => g.slug)).toEqual(['vw-amarok']);
  });
});

describe('resumirMarcas', () => {
  it('ignora marca sem espaço e calcula a melhor raridade', () => {
    const marcas = [vw, { slug: 'kia', nome: 'Kia' }];
    const [r] = resumirMarcas(marcas, [{ _id: 'vw', total: 3 }], [grupo(gol), grupo(sp2), grupo(amarok)]);
    expect(r).toMatchObject({ slug: 'vw', progresso: { capturados: 2, total: 3 }, garagem: 1, melhorRaridade: 'epico', raros: 1 });
  });
  it('sem captura, melhorRaridade é null', () => {
    expect(resumirMarcas([vw], [{ _id: 'vw', total: 3 }], [])[0].melhorRaridade).toBeNull();
  });
});

describe('agruparGaragem', () => {
  it('só marcas com carro fora do álbum', () => {
    expect(agruparGaragem([vw], [grupo(gol)])).toEqual([]);
    expect(agruparGaragem([vw], [grupo(amarok)])[0].carros).toHaveLength(1);
  });
});

describe('classificarReconhecimento', () => {
  it('decide pelo limite de confiança', () => {
    expect(classificarReconhecimento({ slug: 'desconhecido', confianca: 1 })).toBe('desconhecido');
    expect(classificarReconhecimento({ slug: 'vw-gol', confianca: CONFIANCA_MINIMA })).toBe('capturado');
    expect(classificarReconhecimento({ slug: 'vw-gol', confianca: CONFIANCA_MINIMA - 0.01 })).toBe('confirmar');
  });
  it('resumoModelo não vaza _id', () => {
    expect(resumoModelo(amarok)).toEqual({ slug: 'vw-amarok', nome: 'amarok', marca: 'vw', raridade: null, noAlbum: false });
  });
});

describe('lerCredenciais', () => {
  it('normaliza o e-mail', () => {
    expect(lerCredenciais({ email: '  Ana@Mail.COM ', senha: '123456' })).toEqual({ email: 'ana@mail.com', senha: '123456' });
  });
  it('recusa e-mail inválido e senha curta com 400', () => {
    expect(() => lerCredenciais({ email: 'ana', senha: '123456' })).toThrow(expect.objectContaining({ statusCode: 400, message: 'E-mail inválido' }));
    expect(() => lerCredenciais({ email: 'a@b.co', senha: '123' })).toThrow(/pelo menos 6/);
  });
});

describe('normalizar', () => {
  it('tira acento e símbolo', () => {
    expect(normalizar('Citroën C4-Cactus!')).toBe('citroen c4 cactus');
    expect(slugify('Karmann Ghia')).toBe('karmann-ghia');
  });
  it('resolve sinônimos e sub-marcas', () => {
    expect(resolverMarca('VW - Volkswagen').marca).toBe('volkswagen');
    expect(resolverMarca('Mercedes-AMG')).toMatchObject({ marca: 'mercedes-benz', prefixo: 'amg' });
  });
});
