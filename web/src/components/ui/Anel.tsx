/** Anel de progresso de um álbum. Enche quando o bloco aparece. */
import type { CSSProperties } from 'react';
import { useVisivel } from './Revelar';

export function Anel({ porcentagem }: { readonly porcentagem: number }) {
  const visivel = useVisivel() ?? true;
  return (
    <div className="ring" style={{ '--p': visivel ? porcentagem : 0 } as CSSProperties}>
      <span>{porcentagem}%</span>
    </div>
  );
}
