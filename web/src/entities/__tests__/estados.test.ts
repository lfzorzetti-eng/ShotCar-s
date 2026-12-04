import { describe, expect, it } from 'vitest';
import { Carregamento, Envio, EstadoCamera } from '@/entities';

describe('Carregamento', () => {
  it('lista vazia vira vazio, o resto vira sucesso', () => {
    expect(Carregamento.de([])).toEqual({ tipo: 'vazio' });
    expect(Carregamento.de([1])).toEqual({ tipo: 'sucesso', dados: [1] });
    expect(Carregamento.de({ a: 1 })).toEqual({ tipo: 'sucesso', dados: { a: 1 } });
  });
});

describe('Envio', () => {
  it('trava enquanto envia', () => {
    expect(Envio.podeEnviar(Envio.parado)).toBe(true);
    expect(Envio.podeEnviar(Envio.enviando)).toBe(false);
    expect(Envio.podeEnviar(Envio.falhou('x'))).toBe(true);
  });
});

describe('EstadoCamera', () => {
  it('só captura quando está pronta', () => {
    expect(EstadoCamera.podeCapturar(EstadoCamera.pronta())).toBe(true);
    expect(EstadoCamera.podeCapturar({ fase: 'reconhecendo' })).toBe(false);
    expect(EstadoCamera.podeCapturar(EstadoCamera.desligada)).toBe(false);
  });
});
