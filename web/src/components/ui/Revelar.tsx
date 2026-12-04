/** Entrada por scroll: o bloco ganha `.reveal.is-in` quando aparece, e os filhos sabem disso pelo contexto. */
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react';

export const LIMIAR_REVELAR = 0.18;

const VisivelContexto = createContext<boolean | null>(null);

/** true depois que o `Revelar` mais próximo apareceu; null se não há `Revelar` acima. */
export const useVisivel = () => useContext(VisivelContexto);

/** true depois que o elemento aparece na tela (uma vez só). */
export function useApareceu<T extends Element>(): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [apareceu, setApareceu] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const el = ref.current;
    if (!el || apareceu) return;
    const io = new IntersectionObserver(
      ([entrada]) => {
        if (entrada?.isIntersecting) {
          setApareceu(true);
          io.disconnect();
        }
      },
      { threshold: LIMIAR_REVELAR },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [apareceu]);
  return [ref, apareceu];
}

interface RevelarProps {
  readonly as?: ElementType;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly id?: string;
  readonly children?: ReactNode;
  readonly 'aria-label'?: string;
}

export function Revelar({ as: Tag = 'div', className = '', children, ...resto }: RevelarProps) {
  const [ref, visivel] = useApareceu<HTMLElement>();
  return (
    <VisivelContexto.Provider value={visivel}>
      <Tag ref={ref} className={`reveal ${visivel ? 'is-in' : ''} ${className}`.trim()} {...resto}>
        {children}
      </Tag>
    </VisivelContexto.Provider>
  );
}
export type { RevelarProps };
