import { describe, expect, it } from 'vitest';
import type { EstadoCamera } from '@/entities';
import { temResultado, textoLateral } from '@/screens/camera/regras';
import { passoAtivo, poseDaCarta, preenchimentoPassos, suave, trecho } from '@/screens/inicio/regras';

describe('carta que gira', () => {
  it('curvas começam em 0 e terminam em 1', () => {
    expect(suave(0)).toBe(0);
    expect(suave(1)).toBe(1);
    expect(trecho(0.5, 0, 1)).toBe(0.5);
    expect(trecho(2, 0, 1)).toBe(1);
  });
  it('troca de passo nos limites', () => {
    expect([0, 0.21, 0.22, 0.5, 0.72, 1].map(passoAtivo)).toEqual([0, 0, 1, 2, 3, 3]);
  });
  it('no fim, a carta está encaixada e todas as bolinhas cheias', () => {
    expect(poseDaCarta(1).fantasma).toBe('1.00');
    expect(preenchimentoPassos(1)).toEqual([1, 1, 1, 1]);
    expect(poseDaCarta(0).transform).toBe('translateY(180px) rotateX(58deg) rotateY(0deg) rotateZ(-20deg) scale(0.55)');
  });
});

describe('texto ao lado da câmera', () => {
  const modelo = { slug: 's', nome: 'N', marca: 'm', raridade: null, noAlbum: false };
  it.each<[EstadoCamera, string]>([
    [{ fase: 'indisponivel' }, 'Câmera indisponível'],
    [{ fase: 'pronta', descartou: true }, 'Captura descartada'],
    [{ fase: 'capturado', modelo, novo: true, confianca: 0.9 }, 'Novo carro!'],
    [{ fase: 'capturado', modelo, novo: false, confianca: 0.9 }, 'Capturado de novo'],
    [{ fase: 'falha', mensagem: 'A IA não respondeu.' }, 'Algo deu errado'],
  ])('%o', (estado, titulo) => expect(textoLateral(estado).titulo).toBe(titulo));
  it('carro fora do álbum diz que foi para a Garagem', () => {
    expect(textoLateral({ fase: 'capturado', modelo, novo: true, confianca: null }).texto).toBe('Foi para a Garagem da marca.');
  });
  it('painel de resultado só nos estados finais', () => {
    expect(temResultado({ fase: 'reconhecendo' })).toBe(false);
    expect(temResultado({ fase: 'desconhecido' })).toBe(true);
  });
});
