/** Rotas por hash (#/albuns). Funciona em hospedagem estática sem regra de reescrita. */

export type Rota =
  | { readonly tela: 'inicio' }
  | { readonly tela: 'camera' }
  | { readonly tela: 'albuns' }
  | { readonly tela: 'album'; readonly marca: string }
  | { readonly tela: 'garagem' };

export type Tela = Rota['tela'];

/** Telas que exigem login. */
export const TELAS_PROTEGIDAS: readonly Tela[] = ['camera', 'albuns', 'album', 'garagem'];

/** "#/album/porsche" → { tela: 'album', marca: 'porsche' }. Qualquer coisa desconhecida vira início. */
export function lerRota(hash: string): Rota {
  const [primeira, segunda] = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (primeira === 'album' && segunda) {
    try {
      return { tela: 'album', marca: decodeURIComponent(segunda) };
    } catch {
      return { tela: 'inicio' };
    }
  }
  if (primeira === 'camera' || primeira === 'albuns' || primeira === 'garagem') return { tela: primeira };
  return { tela: 'inicio' };
}

/** Rota → hash. */
export function caminhoDe(rota: Rota): string {
  return rota.tela === 'inicio' ? '#/' : rota.tela === 'album' ? `#/album/${encodeURIComponent(rota.marca)}` : `#/${rota.tela}`;
}

export const navegacao = Object.freeze({
  hash: () => location.hash,
  ir(hash: string, { substituir = false } = {}) {
    if (substituir) {
      history.replaceState(null, '', hash);
      dispatchEvent(new HashChangeEvent('hashchange'));
    } else {
      location.hash = hash;
    }
  },
  aoMudar(f: () => void) {
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  },
});
