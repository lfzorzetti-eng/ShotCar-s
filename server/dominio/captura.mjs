/** Abaixo disso a IA não decide sozinha: o usuário escolhe entre os palpites. */
export const CONFIANCA_MINIMA = 0.6;

/**
 * O que fazer com o resultado da IA.
 * @returns {'desconhecido' | 'capturado' | 'confirmar'}
 */
export function classificarReconhecimento({ slug, confianca }) {
  if (slug === 'desconhecido') return 'desconhecido';
  return confianca >= CONFIANCA_MINIMA ? 'capturado' : 'confirmar';
}

/** Formato público de um modelo do catálogo (sem _id). */
export const resumoModelo = (m) => ({ slug: m.slug, nome: m.nome, marca: m.marca, raridade: m.raridade ?? null, noAlbum: Boolean(m.noAlbum) });
