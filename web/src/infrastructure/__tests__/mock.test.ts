import { beforeEach, describe, expect, it } from 'vitest';
import { USUARIO_TESTE } from '@/entities';
import { api, sessao } from '@/infrastructure';
import { ligarMock } from '@/test-utils/render';

const foto = () => new Blob(['x'], { type: 'image/jpeg' });

async function entrar() {
  const { token } = await api.auth.entrar(USUARIO_TESTE.email, USUARIO_TESTE.senha);
  sessao.entrar(token);
}

describe('back-end falso', () => {
  beforeEach(() => ligarMock());

  it('o usuário de teste já tem capturas e álbuns', async () => {
    await entrar();
    const albuns = await api.albuns.todos();
    expect(albuns.length).toBeGreaterThan(0);
    expect(albuns.reduce((s, a) => s + a.progresso.capturados, 0)).toBeGreaterThan(0);
    const vw = await api.albuns.daMarca('volkswagen');
    expect(vw.espacos.find((e) => e.slug === 'volkswagen-gol')).toMatchObject({ capturado: true, vezes: 3 });
    expect((await api.albuns.garagem()).length).toBeGreaterThan(0);
  });

  it('cadastro valida como o back e recusa e-mail repetido', async () => {
    await expect(api.auth.cadastrar('sem-arroba', '123456')).rejects.toMatchObject({ status: 400, message: 'E-mail inválido' });
    await expect(api.auth.cadastrar(USUARIO_TESTE.email, '123456')).rejects.toMatchObject({ status: 409 });
    await expect(api.auth.cadastrar('nova@mail.com', '123456')).resolves.toHaveProperty('token');
  });

  it('senha errada não entra; rota privada sem login derruba a sessão', async () => {
    await expect(api.auth.entrar(USUARIO_TESTE.email, 'errada1')).rejects.toMatchObject({ status: 401 });
    sessao.entrar('token.invalido.x');
    await expect(api.albuns.todos()).rejects.toMatchObject({ semLogin: true });
    expect(sessao.token()).toBeNull();
  });

  it('captura com confiança alta entra no álbum; a segunda já não é nova', async () => {
    ligarMock({ sortear: () => ({ slug: 'porsche-911', confianca: 0.95, palpites: [] }) });
    await entrar();
    await expect(api.capturas.enviar(foto())).resolves.toMatchObject({ resultado: 'capturado', novo: false, modelo: { slug: 'porsche-911' } });
    ligarMock({ sortear: () => ({ slug: 'porsche-macan', confianca: 0.95, palpites: [] }) });
    await entrar();
    await expect(api.capturas.enviar(foto())).resolves.toMatchObject({ resultado: 'capturado', novo: true });
  });

  it('confiança baixa pede confirmação; "nenhum desses" descarta', async () => {
    ligarMock({ sortear: () => ({ slug: 'porsche-911', confianca: 0.3, palpites: ['porsche-911', 'porsche-cayenne'] }) });
    await entrar();
    const r = await api.capturas.enviar(foto());
    if (r.resultado !== 'confirmar') throw new Error('esperava confirmar');
    expect(r.palpites.map((p) => p.slug)).toEqual(['porsche-911', 'porsche-cayenne']);
    await expect(api.capturas.confirmar(r.capturaId, 'volkswagen-gol')).rejects.toThrow('Escolha um dos palpites');
    await expect(api.capturas.confirmar(r.capturaId, null)).resolves.toEqual({ resultado: 'descartado' });
    await expect(api.capturas.confirmar(r.capturaId, null)).rejects.toMatchObject({ status: 404 });
  });

  it('não reconhecido não salva nada', async () => {
    ligarMock({ sortear: () => ({ slug: 'desconhecido', confianca: 0, palpites: [] }) });
    await entrar();
    await expect(api.capturas.enviar(foto())).resolves.toEqual({ resultado: 'desconhecido' });
  });
});
