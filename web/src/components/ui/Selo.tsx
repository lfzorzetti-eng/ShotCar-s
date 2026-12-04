/** Selo de raridade. A cor vem do CSS por data-r; o texto sempre diz o nível (cor nunca é a única pista). */
import type { CSSProperties, ReactNode } from 'react';
import { ROTULO_RARIDADE } from '@/entities';
import type { Raridade } from '@/models';

interface SeloProps {
  readonly raridade: Raridade | null;
  /** Texto no lugar do rótulo (ex.: "Raro 2/5"). */
  readonly children?: ReactNode;
  readonly className?: string;
  readonly style?: CSSProperties;
  /** Põe data-r no selo (precisa quando o pai não define a cor). */
  readonly comCor?: boolean;
}

export function Selo({ raridade, children, className = '', style, comCor = true }: SeloProps) {
  return (
    <span className={`badge ${className}`.trim()} data-r={comCor ? (raridade ?? 'comum') : undefined} style={style}>
      {children ?? (raridade ? ROTULO_RARIDADE[raridade] : 'Sem raridade')}
    </span>
  );
}
export type { SeloProps };
