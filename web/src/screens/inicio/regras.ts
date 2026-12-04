/** Matemática da carta que gira com o scroll. Puro: recebe o progresso (0 a 1) e devolve a pose. */

export const limitar = (v: number) => Math.max(0, Math.min(1, v));
/** Quanto de [a, b] já passou, de 0 a 1. */
export const trecho = (p: number, a: number, b: number) => limitar((p - a) / (b - a));
/** Começa e termina devagar (smoothstep). */
export const suave = (k: number) => k * k * (3 - 2 * k);

/** Onde cada um dos 4 passos do texto começa e termina. */
export const LIMITES_PASSOS: readonly (readonly [number, number])[] = [
  [0, 0.22],
  [0.22, 0.45],
  [0.45, 0.72],
  [0.72, 1],
];

/** Com "reduzir movimento", a carta fica parada na pose do fim do primeiro passo. */
export const PROGRESSO_PARADO = 0.22;

export interface PoseCarta {
  readonly transform: string;
  readonly brilho: string;
  readonly luz: string;
  readonly fantasma: string;
}

export function poseDaCarta(p: number): PoseCarta {
  const pousa = suave(trecho(p, 0, 0.22));
  const inclina = suave(trecho(p, 0.22, 0.45));
  const vira = suave(trecho(p, 0.45, 0.72));
  const encaixa = suave(trecho(p, 0.72, 1));
  const rx = 58 * (1 - pousa) + 8 * inclina * (1 - vira) - 4 * encaixa;
  const ry = -32 * inclina + 212 * vira - 14 * encaixa;
  const rz = -20 * (1 - pousa) + 4 * inclina * (1 - vira);
  const s = 0.55 + 0.45 * pousa + 0.1 * vira - 0.12 * encaixa;
  const ty = 180 * (1 - pousa) - 30 * vira * (1 - encaixa);
  return {
    transform: `translateY(${ty}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`,
    brilho: ((ry % 360) / 3).toFixed(1),
    luz: (0.25 + 0.5 * pousa + 0.25 * vira).toFixed(2),
    fantasma: encaixa.toFixed(2),
  };
}

/** Índice do passo de texto em destaque. */
export function passoAtivo(p: number): number {
  const i = LIMITES_PASSOS.findIndex(([, fim]) => p < fim);
  return i === -1 ? LIMITES_PASSOS.length - 1 : i;
}

/** Quanto cada bolinha de progresso está cheia (0 a 1). */
export const preenchimentoPassos = (p: number) => LIMITES_PASSOS.map(([a, b]) => trecho(p, a, b));
