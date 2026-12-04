/** Apresentação para quem ainda não entrou. Conteúdo fixo; a única ação é abrir o login. */
import type { CSSProperties } from 'react';
import { Carro, Contador, Revelar, Selo } from '@/components/ui';
import { useJanelaLogin } from '@/controllers';
import { NIVEIS_RARIDADE } from '@/entities';
import { DemoCamera } from './DemoCamera';
import { useBaralho } from './useBaralho';
import { useCartaGiratoria } from './useCartaGiratoria';

const i = (n: number) => ({ '--i': n }) as CSSProperties;

export function InicioScreen() {
  return (
    <>
      <Topo />
      <CartaPorDentro />
      <ComoFunciona />
      <TabelaRaridade />
      <Chamada />
    </>
  );
}

function Topo() {
  const { abrir } = useJanelaLogin();
  const b = useBaralho();
  return (
    <header className="hero wrap">
      <div className="hero-copy" ref={b.texto}>
        <h1 className="headline">Todo carro na rua é uma carta.</h1>
        <p className="lede">Fotografe, deixe a IA dizer qual é, e complete o álbum de cada marca. Do Gol de todo dia ao lendário que você vê uma vez na vida.</p>
        <div className="hero-actions">
          <button className="btn btn-primary" type="button" onClick={() => abrir('criar')}>
            Criar conta
          </button>
          <button className="btn btn-glass" type="button" onClick={() => abrir('entrar')}>
            Já tenho conta
          </button>
        </div>
      </div>

      <div className="stage" aria-label="Exemplos de cartas do álbum" ref={b.palco}>
        <div className={`deck ${b.distribuido ? 'is-dealt' : ''} ${b.assentado ? 'is-settled' : ''}`} ref={b.baralho}>
          <article className="card glass is-back-l is-silhouette" data-r="epico">
            <div className="card-top">
              <span>Volkswagen</span>
              <Selo raridade="epico" comCor={false} />
            </div>
            <div className="card-photo">
              <Carro tipo="classic" />
            </div>
            <div className="card-name">Ainda não capturado</div>
            <div className="card-meta">
              <span>Espaço 8 de 8</span>
              <span>?</span>
            </div>
          </article>
          <article className="card glass is-back-r" data-r="incomum">
            <div className="card-top">
              <span>Volkswagen</span>
              <Selo raridade="incomum" comCor={false} />
            </div>
            <div className="card-photo">
              <Carro tipo="hatch" />
            </div>
            <div className="card-name">Kombi</div>
            <div className="card-meta">
              <span>Capturado 2 vezes</span>
              <span>1957 a 2013</span>
            </div>
          </article>
          <article className="card glass is-front" data-r="raro" ref={b.frente}>
            <div className="card-top">
              <span>Porsche</span>
              <Selo raridade="raro" comCor={false} />
            </div>
            <div className="card-photo">
              <Carro tipo="coupe" />
            </div>
            <div className="card-name">911</div>
            <div className="card-meta">
              <span>Primeira vez hoje</span>
              <span>Desde 1964</span>
            </div>
          </article>
        </div>
        <div className="stage-shadow" aria-hidden="true" />
      </div>
    </header>
  );
}

const PASSOS = [
  { titulo: 'Cada captura vira uma carta.', texto: 'A foto que você tirou, com a marca, o modelo e o ano aproximado.' },
  { titulo: 'A cor diz a raridade.', texto: 'Azul é raro. A mesma régua vale para todas as marcas.' },
  { titulo: 'Vire a carta.', texto: 'No verso ficam quantas vezes você viu esse carro e onde ele entra no álbum.' },
  { titulo: 'Ela tem um lugar certo.', texto: 'O 911 ocupa o espaço 3 do álbum Porsche. Faltam quatro para completar.' },
];

function CartaPorDentro() {
  const g = useCartaGiratoria();
  return (
    <section className="scrolly" aria-label="Uma carta do ShotCar's por dentro" ref={g.secao}>
      <div className="scrolly-sticky wrap">
        <div className="scrolly-copy">
          {PASSOS.map((p, n) => (
            <div key={p.titulo} className={`step ${n === g.passo ? 'is-active' : ''}`}>
              <h2>{p.titulo}</h2>
              <p>{p.texto}</p>
            </div>
          ))}
          <div className="progress-dots" aria-hidden="true">
            {PASSOS.map((p, n) => (
              <i key={p.titulo} ref={(el) => void (g.pontos.current[n] = el)} />
            ))}
          </div>
        </div>
        <div className="scene" aria-hidden="true">
          <div className="scene-glow" ref={g.luz} />
          <div className="slot-ghost" ref={g.fantasma} />
          <div className="flip" ref={g.carta}>
            {[1, 2, 3, 4, 5, 6, 7].map((z) => (
              <div key={z} className="layer" style={{ '--z': z } as CSSProperties} />
            ))}
            <div className="face front" data-r="raro">
              <div className="card-top">
                <span>Porsche</span>
                <Selo raridade="raro" comCor={false} />
              </div>
              <div className="card-photo">
                <Carro tipo="coupe" />
              </div>
              <div className="card-name">911</div>
              <div className="card-meta">
                <span>Capturado hoje</span>
                <span>Desde 1964</span>
              </div>
            </div>
            <div className="face back" data-r="raro">
              <div className="card-top">
                <span>Porsche</span>
                <Selo raridade="raro" comCor={false} />
              </div>
              <div className="back-name">Porsche 911</div>
              <dl className="stats">
                <div>
                  <dt>Álbum</dt>
                  <dd>Porsche, espaço 3 de 7</dd>
                </div>
                <div>
                  <dt>Produção</dt>
                  <dd>Desde 1964</dd>
                </div>
                <div>
                  <dt>Capturado</dt>
                  <dd>1 vez</dd>
                </div>
                <div>
                  <dt>Certeza da IA</dt>
                  <dd>94%</dd>
                </div>
              </dl>
              <div className="meter">
                <i className="on" />
                <i className="on" />
                <i className="on" />
                <i />
                <i />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const ALBUNS_EXEMPLO = [
  { marca: 'Porsche', capturados: 3, total: 7 },
  { marca: 'Volkswagen', capturados: 4, total: 8 },
  { marca: 'Fiat', capturados: 1, total: 6 },
  { marca: 'Toyota', capturados: 0, total: 6 },
];

function ComoFunciona() {
  return (
    <section className="wrap">
      <Revelar className="section-head">
        <h2 className="h2">Aponte, capture, guarde.</h2>
        <p className="sub">Nada de formulário. A câmera abre, a IA reconhece o modelo e o carro vai direto para o álbum certo.</p>
      </Revelar>

      <div className="bento">
        <Revelar as="article" className="tile glass t-camera">
          <h3>A IA reconhece o modelo</h3>
          <p>Ela escolhe dentro de um catálogo curado. Se não tiver certeza, mostra dois ou três palpites e você confirma.</p>
          <DemoCamera />
        </Revelar>

        <Revelar as="article" className="tile glass t-album">
          <h3>Um álbum por marca</h3>
          <p>Cada marca tem seus espaços. Os que faltam aparecem como silhueta.</p>
          <div className="albums">
            {ALBUNS_EXEMPLO.map((a, n) => (
              <div key={a.marca} className="album-row rc" style={i(n)}>
                <div className="album-row-top">
                  <span>{a.marca}</span>
                  <span>
                    {a.capturados} de {a.total}
                  </span>
                </div>
                <div className="bar">
                  <i style={{ '--w': `${Math.round((a.capturados / a.total) * 100)}%`, '--i': n } as CSSProperties} />
                </div>
              </div>
            ))}
          </div>
        </Revelar>

        <Revelar as="article" className="tile glass t-raridade">
          <h3>Raridade vale para todas as marcas</h3>
          <p>Uma Cayenne é incomum no álbum Porsche. Um Corvette é épico no da Chevrolet. A régua é a mesma.</p>
          <div className="tiers">
            {NIVEIS_RARIDADE.map((n, k) => (
              <Selo key={n.id} raridade={n.id} className="rc" style={i(k)} />
            ))}
          </div>
        </Revelar>

        <Revelar as="article" className="tile glass t-garagem">
          <h3>Fora do álbum vai para a Garagem</h3>
          <p>Reconheceu um carro que não tem espaço no álbum? Ele fica guardado mesmo assim.</p>
          <div className="garage" aria-hidden="true">
            {(['hatch', 'truck', 'classic'] as const).map((tipo, n) => (
              <div key={tipo} className="garage-slot rc" style={i(n)}>
                <Carro tipo={tipo} />
              </div>
            ))}
          </div>
        </Revelar>
      </div>
    </section>
  );
}

function TabelaRaridade() {
  return (
    <section className="wrap">
      <Revelar className="section-head">
        <h2 className="h2">Quão raro é o que você viu.</h2>
        <p className="sub">A raridade mede quantas vezes você veria o carro na rua de uma cidade grande brasileira.</p>
      </Revelar>

      <Revelar className="specs glass">
        <div className="spec-row spec-head">
          <span>Nível</span>
          <span>Na rua</span>
          <span>Por exemplo</span>
        </div>
        {NIVEIS_RARIDADE.map((n, k) => (
          <div key={n.id} className="spec-row rc" data-r={n.id} style={i(k)}>
            <Selo raridade={n.id} comCor={false} />
            <span className="freq">{n.naRua}</span>
            <span className="ex">{n.exemplos}</span>
          </div>
        ))}
      </Revelar>

      <Revelar as="dl" className="facts">
        <div className="fact glass rc" style={i(0)}>
          <dt>Marcas no lançamento</dt>
          <dd>
            <Contador alvo={7} />, de Volkswagen a Porsche
          </dd>
        </div>
        <div className="fact glass rc" style={i(1)}>
          <dt>Catálogo</dt>
          <dd>Montado com FIPE, vPIC e Wikidata</dd>
        </div>
        <div className="fact glass rc" style={i(2)}>
          <dt>Clássicos</dt>
          <dd>Incluídos, de antes de 1985 também</dd>
        </div>
      </Revelar>
    </section>
  );
}

function Chamada() {
  const { abrir } = useJanelaLogin();
  return (
    <section className="cta wrap">
      <Revelar className="cta-panel glass">
        <span className="cta-glow" aria-hidden="true" />
        <h2 className="h2">Comece pelo carro parado na sua rua.</h2>
        <p className="sub">Crie sua conta, permita a câmera e o primeiro carro já entra no álbum.</p>
        <div className="hero-actions">
          <button className="btn btn-primary" type="button" onClick={() => abrir('criar')}>
            Criar conta
          </button>
        </div>
      </Revelar>
      <footer>
        <span>ShotCar's</span>
        <span>Projeto em teste.</span>
      </footer>
    </section>
  );
}
