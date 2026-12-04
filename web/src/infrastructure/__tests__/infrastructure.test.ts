import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErroApi, caminhoDe, emailDoToken, lerRota, mensagemErro, sessao, tamanhoDoQuadro } from '@/infrastructure';
import { criarTransporteHttp } from '@/infrastructure/http';

describe('lerRota / caminhoDe', () => {
  it.each([
    ['', { tela: 'inicio' }],
    ['#/', { tela: 'inicio' }],
    ['#/camera', { tela: 'camera' }],
    ['#/albuns', { tela: 'albuns' }],
    ['#/album/porsche', { tela: 'album', marca: 'porsche' }],
    ['#/album/mercedes%20benz', { tela: 'album', marca: 'mercedes benz' }],
    ['#/album', { tela: 'inicio' }],
    ['#/qualquer', { tela: 'inicio' }],
    ['#/album/%E0%A4%A', { tela: 'inicio' }],
  ])('%s', (hash, rota) => {
    expect(lerRota(hash)).toEqual(rota);
  });
  it('ida e volta', () => {
    expect(lerRota(caminhoDe({ tela: 'album', marca: 'mercedes benz' }))).toEqual({ tela: 'album', marca: 'mercedes benz' });
  });
});

describe('sessao', () => {
  it('guarda, avisa e apaga o token', () => {
    const ouvinte = vi.fn();
    const parar = sessao.aoMudar(ouvinte);
    sessao.entrar('a.b.c');
    expect(sessao.token()).toBe('a.b.c');
    sessao.sair();
    expect(sessao.token()).toBeNull();
    expect(ouvinte).toHaveBeenCalledTimes(2);
    parar();
  });
  it('lê o e-mail de dentro do JWT', () => {
    const payload = btoa(JSON.stringify({ email: 'ana@mail.com' })).replace(/=+$/, '');
    expect(emailDoToken(`x.${payload}.y`)).toBe('ana@mail.com');
    expect(emailDoToken('lixo')).toBe('');
    expect(emailDoToken(null)).toBe('');
  });
});

describe('tamanhoDoQuadro', () => {
  it('reduz o lado maior para 1280 e não aumenta foto pequena', () => {
    expect(tamanhoDoQuadro(1920, 1080)).toEqual({ largura: 1280, altura: 720 });
    expect(tamanhoDoQuadro(1080, 1920)).toEqual({ largura: 720, altura: 1280 });
    expect(tamanhoDoQuadro(640, 480)).toEqual({ largura: 640, altura: 480 });
  });
});

describe('mensagemErro', () => {
  it('usa a frase da API e esconde erro de programação', () => {
    expect(mensagemErro(new ErroApi('E-mail inválido'))).toBe('E-mail inválido');
    expect(mensagemErro(new TypeError('x is undefined'), 'Padrão')).toBe('Padrão');
  });
});

describe('transporte HTTP', () => {
  afterEach(() => vi.useRealTimers());
  const resposta = (status: number, corpo: unknown) => new Response(JSON.stringify(corpo), { status });

  it('manda token e JSON e devolve o corpo', async () => {
    const fetcher = vi.fn(async () => resposta(200, { ok: 1 }));
    const t = criarTransporteHttp('/api', fetcher as unknown as typeof fetch);
    await expect(t.enviar({ metodo: 'POST', endpoint: '/x', json: { a: 1 }, token: 'tk' })).resolves.toEqual({ ok: 1 });
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/x');
    expect(init.headers).toEqual({ authorization: 'Bearer tk', 'content-type': 'application/json' });
    expect(init.body).toBe('{"a":1}');
  });

  it('erro da API vira ErroApi com a frase e semLogin no 401', async () => {
    const t = criarTransporteHttp('/api', (async () => resposta(401, { erro: 'Faça login de novo' })) as unknown as typeof fetch);
    await expect(t.enviar({ metodo: 'GET', endpoint: '/albuns' })).rejects.toMatchObject({ message: 'Faça login de novo', status: 401, semLogin: true });
  });

  it('sem corpo de erro, usa o status', async () => {
    const t = criarTransporteHttp('/api', (async () => new Response('<html>', { status: 502 })) as unknown as typeof fetch);
    await expect(t.enviar({ metodo: 'GET', endpoint: '/x' })).rejects.toThrow('Erro 502');
  });

  it('rede fora vira offline', async () => {
    const t = criarTransporteHttp('/api', (async () => {
      throw new TypeError('Failed to fetch');
    }) as unknown as typeof fetch);
    await expect(t.enviar({ metodo: 'GET', endpoint: '/x' })).rejects.toMatchObject({ offline: true, message: expect.stringMatching(/Sem conexão/) });
  });

  it('demora demais vira offline com outra frase', async () => {
    const fetcher = (_: string, init: RequestInit) =>
      new Promise<Response>((_ok, falha) => init.signal!.addEventListener('abort', () => falha(new DOMException('abort', 'AbortError'))));
    const t = criarTransporteHttp('/api', fetcher as unknown as typeof fetch);
    await expect(t.enviar({ metodo: 'GET', endpoint: '/x', timeoutMs: 5 })).rejects.toThrow(/demorou/);
  });
});
