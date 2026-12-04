/** Regras puras do álbum: recebem documentos já buscados e montam o formato da API. */
import { RARIDADES, nivel } from './raridades.mjs';

/**
 * Uma carta do álbum. `captura` é o grupo do aggregate (primeira captura + vezes) ou undefined.
 */
export function cartao(modelo, captura) {
  return {
    slug: modelo.slug,
    nome: modelo.nome,
    raridade: modelo.raridade ?? null,
    capturado: Boolean(captura),
    vezes: captura?.vezes ?? 0,
    fotoUrl: captura?.primeira.fotoUrl ?? null,
    geracao: captura?.primeira.geracao ?? null,
    primeiraEm: captura?.primeira.criadoEm ?? null,
  };
}

const porNome = (a, b) => a.nome.localeCompare(b.nome);

/** Álbum de uma marca: espaços em ordem, progresso, contagem por raridade e Garagem da marca. */
export function resumirAlbum(marcaDoc, espacosDocs, capturas) {
  const porModelo = new Map(capturas.map((c) => [String(c._id), c]));
  const espacos = espacosDocs.map((m) => cartao(m, porModelo.get(String(m._id))));

  // Fora da curadoria vai para a Garagem: não conta no progresso, mas mostra a raridade se já avaliada.
  const garagem = capturas
    .filter((c) => !c.modelo.noAlbum)
    .map((c) => cartao(c.modelo, c))
    .toSorted(porNome);

  const porRaridade = {};
  for (const r of RARIDADES) {
    const doNivel = espacos.filter((e) => e.raridade === r);
    if (doNivel.length) porRaridade[r] = { capturados: doNivel.filter((e) => e.capturado).length, total: doNivel.length };
  }

  return {
    marca: { slug: marcaDoc.slug, nome: marcaDoc.nome },
    progresso: { capturados: espacos.filter((e) => e.capturado).length, total: espacos.length },
    porRaridade,
    espacos,
    garagem,
  };
}

/** Lista de álbuns: só marcas com espaços no álbum. `totais` = [{ _id: marca, total }]. */
export function resumirMarcas(marcas, totais, capturas) {
  const totalPorMarca = new Map(totais.map((t) => [t._id, t.total]));
  return marcas
    .filter((m) => totalPorMarca.has(m.slug))
    .map((m) => {
      const daMarca = capturas.filter((c) => c.modelo.marca === m.slug);
      const noAlbum = daMarca.filter((c) => c.modelo.noAlbum);
      const niveis = noAlbum.map((c) => nivel(c.modelo.raridade));
      return {
        slug: m.slug,
        nome: m.nome,
        progresso: { capturados: noAlbum.length, total: totalPorMarca.get(m.slug) },
        garagem: daMarca.length - noAlbum.length,
        melhorRaridade: RARIDADES[Math.max(-1, ...niveis)] ?? null,
        raros: niveis.filter((n) => n >= nivel('raro')).length,
      };
    });
}

/** Garagem agrupada por marca, só com marcas que têm carro fora do álbum. */
export function agruparGaragem(marcas, capturas) {
  return marcas
    .map((m) => ({
      marca: { slug: m.slug, nome: m.nome },
      carros: capturas
        .filter((c) => c.modelo.marca === m.slug && !c.modelo.noAlbum)
        .map((c) => cartao(c.modelo, c))
        .toSorted(porNome),
    }))
    .filter((g) => g.carros.length);
}
