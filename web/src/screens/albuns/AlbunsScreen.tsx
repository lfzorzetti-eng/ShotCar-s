/** Um álbum por marca, com o progresso de cada um. */
import type { CSSProperties } from 'react';
import { Anel, Aviso, Carregando, Contador, Revelar, Selo } from '@/components/ui';
import { caminhoDe, porcentagem, useAlbunsController } from '@/controllers';
import type { AlbumResumo } from '@/models';

export function AlbunsScreen() {
  const { estado, resumo } = useAlbunsController();
  return (
    <>
      <div className="page wrap">
        <Revelar className="page-head">
          <div>
            <h1 className="page-title">Álbuns</h1>
            <p className="page-sub">Um álbum por marca. Toque em um para ver os espaços que faltam.</p>
          </div>
          <div className="summary glass">
            {resumo && (
              <>
                <div>
                  <strong>
                    <Contador alvo={resumo.capturados} />
                  </strong>
                  capturados
                </div>
                <div>
                  <strong>
                    <Contador alvo={resumo.espacos} />
                  </strong>
                  espaços
                </div>
                <div>
                  <strong>
                    <Contador alvo={resumo.raros} />
                  </strong>
                  raros ou acima
                </div>
              </>
            )}
          </div>
        </Revelar>
        {estado.tipo === 'sucesso' && (
          <Revelar className="brand-grid">
            {estado.dados.map((a, i) => (
              <Marca key={a.slug} album={a} indice={i} />
            ))}
          </Revelar>
        )}
      </div>
      {estado.tipo === 'carregando' && <Carregando />}
      {estado.tipo === 'vazio' && <Aviso texto="Nenhum álbum no catálogo ainda. Rode npm run catalogo:curadoria no servidor." />}
      {estado.tipo === 'erro' && <Aviso texto={estado.mensagem} erro />}
    </>
  );
}

function Marca({ album: a, indice }: { album: AlbumResumo; indice: number }) {
  const { capturados, total } = a.progresso;
  return (
    <a className="brand-tile glass rc" style={{ '--i': indice } as CSSProperties} href={caminhoDe({ tela: 'album', marca: a.slug })}>
      <Anel porcentagem={porcentagem(capturados, total)} />
      <div>
        <h3>{a.nome}</h3>
        <p>
          {capturados} de {total} espaços{a.garagem ? ` · ${a.garagem} na Garagem` : ''}
        </p>
        <div className="best">{a.melhorRaridade ? <Selo raridade={a.melhorRaridade} /> : <Selo raridade="comum">Nenhum ainda</Selo>}</div>
      </div>
    </a>
  );
}
