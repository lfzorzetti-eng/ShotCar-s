/** Número que sobe de 0 até o alvo quando o bloco aparece. */
import { useEffect, useState } from 'react';
import { useReduzirMovimento } from './movimento';
import { useVisivel } from './Revelar';

export const DURACAO_CONTADOR_MS = 1100;
/** Espera o bloco terminar de entrar antes de contar. */
export const ATRASO_CONTADOR_MS = 400;

/** Curva de saída cúbica: rápido no começo, devagar no fim. 0 → 0, 1 → 1. */
export const desacelerar = (k: number) => 1 - Math.pow(1 - k, 3);

interface ContadorProps {
  readonly alvo: number;
  /** Força o início (sem esperar o `Revelar`). */
  readonly ativo?: boolean;
}

export function Contador({ alvo, ativo }: ContadorProps) {
  const visivel = useVisivel();
  const comecar = ativo ?? visivel ?? true;
  const reduzir = useReduzirMovimento();
  const [valor, setValor] = useState(0);

  useEffect(() => {
    if (!comecar || reduzir) return;
    let quadro = 0;
    const atraso = setTimeout(
      () => {
        const t0 = performance.now();
        const passo = (t: number) => {
          const k = Math.min(1, (t - t0) / DURACAO_CONTADOR_MS);
          setValor(Math.round(alvo * desacelerar(k)));
          if (k < 1) quadro = requestAnimationFrame(passo);
        };
        quadro = requestAnimationFrame(passo);
      },
      ativo === undefined ? ATRASO_CONTADOR_MS : 0,
    );
    return () => {
      clearTimeout(atraso);
      cancelAnimationFrame(quadro);
    };
  }, [comecar, reduzir, alvo, ativo]);

  return <span>{!comecar ? 0 : reduzir ? alvo : valor}</span>;
}
export type { ContadorProps };
