/** Silhuetas genéricas (não reproduzem nenhum carro real). Montado uma vez; o resto usa <Carro tipo="coupe" />. */
import type { Silhueta } from '@/entities';
import { silhueta as cor } from '@/theme';

export function DefinicoesSilhuetas() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {/* slop:ok gradiente pintura das silhuetas, parte do visual aprovado */}
        <linearGradient id="paint" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={cor.claro} />
          <stop offset="1" stopColor={cor.escuro} />
        </linearGradient>
        <symbol id="coupe" viewBox="0 0 300 120">
          <path d="M18 88c0-10 6-16 18-19l44-10c14-14 34-26 62-27 32-1 56 10 76 26l40 6c14 2 24 9 24 20v8c0 4-3 6-7 6H25c-4 0-7-3-7-7z" fill="url(#paint)" />
          <path d="M92 60c12-12 28-21 50-22 22 0 40 8 54 20z" fill={cor.vidro} opacity=".85" />
          <Rodas x={[78, 232]} y={96} />
        </symbol>
        <symbol id="hatch" viewBox="0 0 300 120">
          <path d="M22 86c0-12 6-18 18-21l30-6c10-22 30-36 70-36h40c26 0 40 14 54 36l30 6c10 2 16 9 16 18v10c0 4-3 6-7 6H29c-4 0-7-3-7-7z" fill="url(#paint)" />
          <path d="M84 60c10-18 26-28 56-28h36c18 0 30 10 40 28z" fill={cor.vidro} opacity=".85" />
          <Rodas x={[80, 226]} y={96} />
        </symbol>
        <symbol id="classic" viewBox="0 0 300 120">
          <path d="M26 88c0-10 8-16 20-18 6-26 32-50 104-50s98 24 104 50c12 2 20 8 20 18v6c0 4-3 6-7 6H33c-4 0-7-2-7-6z" fill="url(#paint)" />
          <path d="M88 68c6-20 26-34 62-34s56 14 62 34z" fill={cor.vidro} opacity=".85" />
          <Rodas x={[84, 216]} y={98} raio={16} cubo={7} />
        </symbol>
        <symbol id="truck" viewBox="0 0 300 120">
          <path d="M20 90V62c0-6 4-10 10-10h40l20-26c4-5 9-7 15-7h52c6 0 10 3 12 8l10 25h91c6 0 10 4 10 10v28c0 4-3 7-7 7H27c-4 0-7-3-7-7z" fill="url(#paint)" />
          <path d="M96 50l16-22c2-3 5-4 8-4h40c3 0 6 2 7 5l9 21z" fill={cor.vidro} opacity=".85" />
          <Rodas x={[78, 230]} y={98} />
        </symbol>
      </defs>
    </svg>
  );
}

function Rodas({ x, y, raio = 17, cubo = 8 }: { x: readonly number[]; y: number; raio?: number; cubo?: number }) {
  return x.map((cx) => (
    <g key={cx}>
      <circle cx={cx} cy={y} r={raio} fill={cor.pneu} />
      <circle cx={cx} cy={y} r={cubo} fill={cor.roda} />
    </g>
  ));
}

interface CarroProps {
  readonly tipo: Silhueta;
  readonly className?: string;
}

export function Carro({ tipo, className }: CarroProps) {
  return (
    <svg className={className} viewBox="0 0 300 120" aria-hidden="true">
      <use href={`#${tipo}`} />
    </svg>
  );
}
export type { CarroProps };
