import { describe, expect, it } from 'vitest';
import { validar } from '../infrastructure/reconhecimento/index.mjs';
import { lerJson } from '../infrastructure/reconhecimento/ollama.mjs';

const catalogo = [{ slug: 'vw-gol' }, { slug: 'vw-fusca' }, { slug: 'porsche-911' }];

describe('validar (a IA nunca inventa nomes)', () => {
  it('slug fora do catálogo vira desconhecido', () => {
    expect(validar({ slug: 'tesla-model-s', confianca: 0.9 }, catalogo).slug).toBe('desconhecido');
  });
  it('limita a confiança entre 0 e 1', () => {
    expect(validar({ slug: 'vw-gol', confianca: 7 }, catalogo).confianca).toBe(1);
    expect(validar({ slug: 'vw-gol', confianca: 'x' }, catalogo).confianca).toBe(0);
  });
  it('palpites: no máximo 3, sem repetir, só do catálogo, com o escolhido primeiro', () => {
    const r = validar({ slug: 'vw-gol', confianca: 0.4, palpites: ['vw-fusca', 'vw-gol', 'inventado', 'porsche-911', 'vw-fusca'] }, catalogo);
    expect(r.palpites).toEqual(['vw-gol', 'vw-fusca', 'porsche-911']);
  });
});

describe('lerJson', () => {
  it('aceita JSON puro ou cercado de texto', () => {
    expect(lerJson('{"slug":"vw-gol"}')).toEqual({ slug: 'vw-gol' });
    expect(lerJson('Claro! {"slug":"vw-gol"} pronto')).toEqual({ slug: 'vw-gol' });
  });
  it('falha com trecho da resposta quando não há JSON', () => {
    expect(() => lerJson('não sei')).toThrow(/sem JSON: não sei/);
  });
});
