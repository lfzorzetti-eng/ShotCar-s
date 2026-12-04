/** Álbum de uma marca: espaços em ordem, os que faltam como silhueta, e a Garagem da marca. */
import { Aviso, Carregando, CartaoCarro, IconeVoltar, Revelar, Selo } from '@/components/ui';
import { caminhoDe, porcentagem, textoFaltam, useAlbumController } from '@/controllers';
import { ROTULO_RARIDADE } from '@/entities';
import { RARIDADES, type Album } from '@/models';
import type { CSSProperties } from 'react';

export function AlbumScreen({ marca }: { marca: string }) {
  const { estado } = useAlbumController(marca);
  return (
    <>
      <div className="page wrap">{estado.tipo === 'sucesso' && <Conteudo album={estado.dados} />}</div>
      {estado.tipo === 'carregando' && <Carregando />}
      {estado.tipo === 'erro' && <Aviso texto={estado.mensagem} erro />}
    </>
  );
}

function Conteudo({ album: a }: { album: Album }) {
  const { capturados, total } = a.progresso;
  return (
    <>
      <a className="back" href={caminhoDe({ tela: 'albuns' })}>
        <IconeVoltar />
        Álbuns
      </a>
      <Revelar className="page-head">
        <div>
          <h1 className="page-title">{a.marca.nome}</h1>
          <p className="page-sub">{textoFaltam(capturados, total)}</p>
        </div>
        <div className="album-progress">
          <div className="album-progress-top">
            <span>Progresso</span>
            <span>
              {capturados} de {total}
            </span>
          </div>
          <div className="bar">
            <i style={{ '--w': `${porcentagem(capturados, total)}%` } as CSSProperties} />
          </div>
        </div>
      </Revelar>
      <Revelar className="rar-summary">
        {RARIDADES.filter((r) => a.porRaridade[r]).map((r) => (
          <Selo key={r} raridade={r}>
            {ROTULO_RARIDADE[r]} {a.porRaridade[r]!.capturados}/{a.porRaridade[r]!.total}
          </Selo>
        ))}
      </Revelar>
      <Revelar className="slots">
        {a.espacos.map((e, i) => (
          <CartaoCarro key={e.slug} cartao={e} indice={i} />
        ))}
      </Revelar>
      {a.garagem.length > 0 && (
        <>
          <Revelar as="h2" className="section-label">
            Na Garagem
          </Revelar>
          <Revelar className="slots">
            {a.garagem.map((g, i) => (
              <CartaoCarro key={g.slug} cartao={g} indice={i} meta="Fora do álbum" />
            ))}
          </Revelar>
        </>
      )}
    </>
  );
}
