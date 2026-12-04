/** Visor de exemplo: varre, trava no carro e mostra o resultado quando o bloco aparece. */
import { useEffect, useState } from 'react';
import { Carro, Contador, Selo, useReduzirMovimento, useVisivel } from '@/components/ui';

/** Tempo da varredura antes de travar no carro. */
export const TEMPO_VARREDURA_MS = 1150;

export function DemoCamera() {
  const visivel = useVisivel() ?? true;
  const reduzir = useReduzirMovimento();
  const [rodada, setRodada] = useState(0);
  const [rodadaTravada, setRodadaTravada] = useState<number | null>(null);
  const travado = rodadaTravada === rodada;

  useEffect(() => {
    if (!visivel) return;
    const t = setTimeout(() => setRodadaTravada(rodada), reduzir ? 0 : TEMPO_VARREDURA_MS);
    return () => clearTimeout(t);
  }, [visivel, rodada, reduzir]);

  return (
    // key: cada rodada remonta o visor e reinicia as animações de CSS.
    <div key={rodada} className={`viewfinder ${visivel ? 'is-scanning' : ''} ${travado ? 'is-locked' : ''}`}>
      <span className="corner tl" />
      <span className="corner tr" />
      <span className="corner bl" />
      <span className="corner br" />
      <span className="scanline" aria-hidden="true" />
      <Carro tipo="coupe" className="car" />
      <div className="detect glass">
        <Selo raridade="raro" />
        <strong>Porsche 911</strong>
        <span className="conf">
          <Contador alvo={94} ativo={travado} />% de certeza
        </span>
      </div>
      <button className="shutter" type="button" aria-label="Escanear de novo" onClick={() => setRodada((r) => r + 1)} />
    </div>
  );
}
