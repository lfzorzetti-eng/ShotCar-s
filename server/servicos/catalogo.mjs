/** Catálogo em memória: vai junto no prompt a cada foto, não precisa ir ao banco toda vez. */
export const CATALOGO_TTL_MS = 60_000;

export function criarCatalogo(db, { ttlMs = CATALOGO_TTL_MS, agora = Date.now } = {}) {
  let cache = { em: -Infinity, modelos: [] };
  return async function catalogo() {
    if (agora() - cache.em > ttlMs) {
      const modelos = await db
        .collection('modelos')
        .find({}, { projection: { slug: 1, marca: 1, nome: 1, raridade: 1, noAlbum: 1 } })
        .toArray();
      cache = { em: agora(), modelos };
    }
    return cache.modelos;
  };
}
