/** As três cartas do topo: distribuição na entrada, parallax com o scroll e inclinação com o ponteiro. */
import { useEffect, useRef, useState } from 'react';
import { reduzirMovimento } from '@/components/ui';

export const ATRASO_DISTRIBUIR_MS = 250;
export const ATRASO_ASSENTAR_MS = 1500;
/** O parallax para de crescer depois disso (px de scroll). */
const SCROLL_MAXIMO = 700;
const ABERTURA_MAXIMA = 400;

export function useBaralho() {
  const texto = useRef<HTMLDivElement>(null);
  const baralho = useRef<HTMLDivElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const frente = useRef<HTMLElement>(null);
  const [etapa, setEtapa] = useState(0);

  useEffect(() => {
    const reduzir = reduzirMovimento();
    const t1 = setTimeout(() => setEtapa(1), reduzir ? 0 : ATRASO_DISTRIBUIR_MS);
    const t2 = setTimeout(() => setEtapa(2), reduzir ? 0 : ATRASO_ASSENTAR_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    if (reduzirMovimento()) return;
    let quadro = 0;
    const aoRolar = () => {
      if (quadro) return;
      quadro = requestAnimationFrame(() => {
        const y = Math.min(scrollY, SCROLL_MAXIMO);
        texto.current?.style.setProperty('--sy', String(y));
        baralho.current?.style.setProperty('--sy', String(y));
        baralho.current?.querySelectorAll<HTMLElement>('.card').forEach((c) => c.style.setProperty('--spread', String(Math.min(y, ABERTURA_MAXIMA) * 0.25)));
        quadro = 0;
      });
    };
    addEventListener('scroll', aoRolar, { passive: true });
    return () => {
      removeEventListener('scroll', aoRolar);
      cancelAnimationFrame(quadro);
    };
  }, []);

  useEffect(() => {
    const p = palco.current;
    if (!p || reduzirMovimento() || !matchMedia('(pointer: fine)').matches) return;
    const mover = (e: PointerEvent) => {
      const r = baralho.current?.getBoundingClientRect();
      if (!r || !frente.current) return;
      const x = (e.clientX - (r.left + r.width / 2)) / r.width;
      const y = (e.clientY - (r.top + r.height / 2)) / r.height;
      frente.current.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 12}deg) translateZ(30px)`;
    };
    const sair = () => {
      if (frente.current) frente.current.style.transform = '';
    };
    p.addEventListener('pointermove', mover);
    p.addEventListener('pointerleave', sair);
    return () => {
      p.removeEventListener('pointermove', mover);
      p.removeEventListener('pointerleave', sair);
    };
  }, []);

  return { texto, baralho, palco, frente, distribuido: etapa >= 1, assentado: etapa >= 2 };
}
