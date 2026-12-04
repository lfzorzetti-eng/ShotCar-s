/** Espaço do álbum ou carro da Garagem. Sem foto, mostra a silhueta. */
import type { CSSProperties } from 'react';
import type { Cartao } from '@/models';
import { Selo } from './Selo';
import { Carro } from './Silhuetas';

export const vezesCapturado = (n: number) => (n === 1 ? 'Capturado 1 vez' : `Capturado ${n} vezes`);

interface CartaoCarroProps {
  readonly cartao: Cartao;
  /** Posição na grade, para a entrada em cascata. */
  readonly indice: number;
  /** Linha de baixo; o padrão diz quantas vezes foi capturado. */
  readonly meta?: string;
}

export function CartaoCarro({ cartao: c, indice, meta }: CartaoCarroProps) {
  return (
    <article className={`slot glass rc ${c.capturado ? '' : 'is-missing'}`} data-r={c.raridade ?? 'comum'} style={{ '--i': indice } as CSSProperties}>
      <div className="slot-art">{c.capturado && c.fotoUrl ? <img src={c.fotoUrl} alt={c.nome} loading="lazy" /> : <Carro tipo="coupe" />}</div>
      <div className="slot-top">
        <span className="slot-name">{c.capturado ? c.nome : '???'}</span>
        <Selo raridade={c.raridade} />
      </div>
      <div className="slot-meta">{meta ?? (c.capturado ? vezesCapturado(c.vezes) : 'Ainda não capturado')}</div>
    </article>
  );
}
export type { CartaoCarroProps };
