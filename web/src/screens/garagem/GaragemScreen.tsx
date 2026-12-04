/** Carros capturados sem espaço em nenhum álbum, agrupados por marca. */
import { Aviso, Carregando, CartaoCarro, Revelar } from '@/components/ui';
import { useGaragemController } from '@/controllers';

export function GaragemScreen() {
  const { estado } = useGaragemController();
  return (
    <>
      <div className="page wrap">
        <Revelar className="page-head">
          <div>
            <h1 className="page-title">Garagem</h1>
            <p className="page-sub">Carros que você capturou e que não têm espaço em nenhum álbum. Nada se perde.</p>
          </div>
        </Revelar>
        <div>
          {estado.tipo === 'sucesso' &&
            estado.dados.map((g) => (
              <Revelar key={g.marca.slug} className="garage-group">
                <h2>{g.marca.nome}</h2>
                <div className="slots">
                  {g.carros.map((c, i) => (
                    <CartaoCarro key={c.slug} cartao={c} indice={i} />
                  ))}
                </div>
              </Revelar>
            ))}
          {estado.tipo === 'vazio' && <div className="empty glass">A Garagem está vazia. Carros fora dos álbuns aparecem aqui.</div>}
        </div>
      </div>
      {estado.tipo === 'carregando' && <Carregando />}
      {estado.tipo === 'erro' && <Aviso texto={estado.mensagem} erro />}
    </>
  );
}
