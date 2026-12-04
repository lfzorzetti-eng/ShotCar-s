import { describe, expect, it } from 'vitest';
import { estadoDoResultado, porcentagem, resumoGeral, textoFaltam, validarLogin } from '@/controllers';
import type { AlbumResumo, ModeloResumo } from '@/models';

describe('validarLogin', () => {
  it('pede e-mail, confere formato e tamanho da senha', () => {
    expect(validarLogin('', '123456')).toEqual({ email: 'Digite seu e-mail.' });
    expect(validarLogin('ana@mail', '123456').email).toMatch(/não parece válido/);
    expect(validarLogin('ana@mail.com', '123')).toEqual({ senha: 'A senha precisa ter pelo menos 6 caracteres.' });
    expect(validarLogin('ana@mail.com', '123456')).toEqual({});
  });
});

describe('textoFaltam', () => {
  it.each([
    [7, 7, 'Álbum completo.'],
    [6, 7, 'Falta 1 carro para completar.'],
    [2, 7, 'Faltam 5 carros para completar.'],
  ])('%i de %i', (c, t, texto) => expect(textoFaltam(c, t)).toBe(texto));
});

describe('resumoGeral e porcentagem', () => {
  const album = (capturados: number, total: number, raros: number) => ({ progresso: { capturados, total }, raros }) as AlbumResumo;
  it('soma os álbuns', () => {
    expect(resumoGeral([album(2, 7, 1), album(1, 8, 0)])).toEqual({ capturados: 3, espacos: 15, raros: 1 });
  });
  it('arredonda e não divide por zero', () => {
    expect(porcentagem(3, 7)).toBe(43);
    expect(porcentagem(0, 0)).toBe(0);
  });
});

describe('estadoDoResultado', () => {
  const modelo: ModeloResumo = { slug: 's', nome: 'N', marca: 'm', raridade: 'raro', noAlbum: true };
  it('cada resposta da API vira um estado da tela', () => {
    expect(estadoDoResultado({ resultado: 'capturado', modelo, novo: true, fotoUrl: null })).toEqual({ fase: 'capturado', modelo, novo: true, confianca: null });
    expect(estadoDoResultado({ resultado: 'confirmar', capturaId: 'c1', palpites: [modelo], fotoUrl: null })).toMatchObject({ fase: 'confirmar', enviando: false });
    expect(estadoDoResultado({ resultado: 'descartado' })).toEqual({ fase: 'pronta', descartou: true });
    expect(estadoDoResultado({ resultado: 'desconhecido' })).toEqual({ fase: 'desconhecido' });
  });
});
