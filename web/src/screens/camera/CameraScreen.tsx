/** Câmera ao vivo + coluna com o que está acontecendo e o resultado da IA. */
import { useEffect, useRef } from 'react';
import { Carro, Selo, reduzirMovimento } from '@/components/ui';
import { caminhoDe, useCameraController } from '@/controllers';
import { EstadoCamera } from '@/entities';
import { temResultado, textoLateral } from './regras';

const DURACAO_FLASH_MS = 450;

type Controller = ReturnType<typeof useCameraController>;

export function CameraScreen() {
  const c = useCameraController();
  const flash = useRef<HTMLDivElement>(null);
  const { titulo, texto } = textoLateral(c.estado);
  const mostrarResultado = temResultado(c.estado);
  const fase = c.estado.fase;

  const disparar = () => {
    flash.current?.animate?.([{ opacity: 0.8 }, { opacity: 0 }], { duration: reduzirMovimento() ? 1 : DURACAO_FLASH_MS, easing: 'ease-out' });
    void c.capturar();
  };

  return (
    <div className="page wrap">
      <div className="page-head">
        <div>
          <h1 className="page-title">Câmera</h1>
          <p className="page-sub">Enquadre o carro de lado ou de frente e toque para capturar.</p>
        </div>
      </div>
      <div className="cam-wrap">
        <div className={`cam glass ${c.temImagem ? 'has-stream' : ''}`}>
          <video ref={c.videoRef} playsInline muted autoPlay />
          <div className="mock" aria-hidden="true">
            <Carro tipo="coupe" />
          </div>
          <div className={`viewfinder-ui ${fase === 'reconhecendo' ? 'is-scanning' : ''} ${fase === 'capturado' ? 'is-locked' : ''}`}>
            <span className="corner tl" />
            <span className="corner tr" />
            <span className="corner bl" />
            <span className="corner br" />
            <span className="scanline" />
          </div>
          <div className="flash" ref={flash} />
          <div className="cam-bar glass">
            <span>{c.temImagem ? 'Câmera ao vivo' : 'Câmera desligada'}</span>
            <button className="cam-shutter" type="button" aria-label="Capturar" disabled={!EstadoCamera.podeCapturar(c.estado)} onClick={disparar} />
          </div>
        </div>
        <aside className="side glass" aria-live="polite">
          <h2>{titulo}</h2>
          <p>{texto}</p>
          <button className="btn btn-glass btn-sm" type="button" style={{ marginTop: 16 }} hidden={fase !== 'bloqueada'} onClick={c.abrir}>
            Permitir câmera
          </button>
          <Resultado c={c} visivel={mostrarResultado} />
        </aside>
      </div>
    </div>
  );
}

function Resultado({ c, visivel }: { c: Controller; visivel: boolean }) {
  const caixa = useRef<HTMLDivElement>(null);
  const e = c.estado;

  // No celular o painel fica abaixo da câmera, atrás da barra inferior.
  useEffect(() => {
    if (visivel) caixa.current?.scrollIntoView?.({ block: 'nearest' });
  }, [visivel, e.fase]);

  return (
    <div className={`result ${visivel ? 'is-shown' : ''}`} ref={caixa}>
      {e.fase === 'capturado' && (
        <>
          <Selo raridade={e.modelo.raridade} />
          <div className="result-name">{e.modelo.nome}</div>
          <div className="result-marca">{e.modelo.marca}</div>
          {e.confianca ? <div className="result-conf">{Math.round(e.confianca * 100)}% de certeza</div> : null}
          <a className="btn btn-primary" href={e.modelo.noAlbum ? caminhoDe({ tela: 'album', marca: e.modelo.marca }) : caminhoDe({ tela: 'garagem' })}>
            {e.modelo.noAlbum ? 'Ver álbum' : 'Ver Garagem'}
          </a>
          <button className="btn btn-glass" type="button" onClick={c.deNovo}>
            Fotografar outro
          </button>
        </>
      )}
      {e.fase === 'confirmar' && (
        <div className="guesses">
          {e.palpites.map((p) => (
            <button key={p.slug} className="guess" type="button" disabled={e.enviando} onClick={() => void c.escolher(p.slug)}>
              <span>
                {p.nome} <small>{p.marca}</small>
              </span>
              <Selo raridade={p.raridade} />
            </button>
          ))}
          <button className="link-btn" type="button" disabled={e.enviando} onClick={() => void c.escolher(null)}>
            Nenhum desses
          </button>
        </div>
      )}
      {(e.fase === 'desconhecido' || e.fase === 'falha') && (
        <button className="btn btn-primary" type="button" onClick={c.deNovo}>
          Tentar de novo
        </button>
      )}
    </div>
  );
}
