/** Níveis de raridade, do mais comum ao mais raro. A ordem é usada para comparar níveis. */
export const RARIDADES = Object.freeze(['comum', 'incomum', 'raro', 'epico', 'lendario']);

/** Posição do nível na régua (-1 quando não tem raridade). */
export const nivel = (raridade) => RARIDADES.indexOf(raridade);
