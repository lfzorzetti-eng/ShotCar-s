/**
 * O scroll define um alvo (0 a 1); a carta persegue o alvo com inércia, o que dá a sensação de mola
 * em vez de seguir o dedo de forma rígida. Estilos vão direto no DOM, a cada quadro, sem re-render.
 */
import { useEffect, useRef, useState } from 'react';
import { reduzirMovimento } from '@/components/ui';
import { PROGRESSO_PARADO, limitar, passoAtivo, poseDaCarta, preenchimentoPassos } from './regras';

/** Fração da distância percorrida por quadro. */
const INERCIA = 0.12;

export function useCartaGiratoria() {
  const secao = useRef<HTMLElement>(null);
  const carta = useRef<HTMLDivElement>(null);
  const luz = useRef<HTMLDivElement>(null);
  const fantasma = useRef<HTMLDivElement>(null);
  const pontos = useRef<(HTMLElement | null)[]>([]);
  const [passo, setPasso] = useState(0);

  useEffect(() => {
    const reduzir = reduzirMovimento();
    let alvo = 0;
    let atual = 0;
    let quadro = 0;

    const desenhar = (p: number) => {
      const pose = poseDaCarta(p);
      if (carta.current) {
        carta.current.style.transform = pose.transform;
        carta.current.style.setProperty('--sheen', pose.brilho);
      }
      luz.current?.style.setProperty('--glow', pose.luz);
      fantasma.current?.style.setProperty('--ghost', pose.fantasma);
      preenchimentoPassos(p).forEach((f, i) => pontos.current[i]?.style.setProperty('--f', f.toFixed(3)));
      setPasso(passoAtivo(p));
    };

    const progresso = () => {
      const r = secao.current?.getBoundingClientRect();
      return r ? limitar(-r.top / (r.height - innerHeight)) : 0;
    };

    const animar = () => {
      atual += (alvo - atual) * INERCIA;
      if (Math.abs(alvo - atual) < 0.0005) atual = alvo;
      desenhar(atual);
      quadro = atual !== alvo ? requestAnimationFrame(animar) : 0;
    };

    const aoRolar = () => {
      alvo = progresso();
      if (reduzir) return desenhar(PROGRESSO_PARADO);
      if (!quadro) quadro = requestAnimationFrame(animar);
    };

    desenhar(reduzir ? PROGRESSO_PARADO : 0);
    addEventListener('scroll', aoRolar, { passive: true });
    addEventListener('resize', aoRolar);
    return () => {
      removeEventListener('scroll', aoRolar);
      removeEventListener('resize', aoRolar);
      cancelAnimationFrame(quadro);
    };
  }, []);

  return { secao, carta, luz, fantasma, pontos, passo };
}
