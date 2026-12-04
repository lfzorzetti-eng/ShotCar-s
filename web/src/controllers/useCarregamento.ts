import { useEffect, useState } from 'react';
import { Carregamento } from '@/entities';
import { mensagemErro } from '@/infrastructure';

/**
 * Busca dados ao montar e quando `chave` muda. `buscar` precisa ser estável (função do módulo ou useCallback).
 * Resposta de um pedido antigo é descartada (o usuário pode trocar de álbum no meio do fetch), e enquanto
 * a resposta da chave atual não chega o estado é `carregando` (derivado, sem setState dentro do efeito).
 */
export function useCarregamento<T>(buscar: () => Promise<T>, chave: string) {
  const [resposta, setResposta] = useState<{ chave: string; estado: Carregamento<T> } | null>(null);

  useEffect(() => {
    let valido = true;
    buscar().then(
      (dados) => valido && setResposta({ chave, estado: Carregamento.de(dados) }),
      (e) => valido && setResposta({ chave, estado: Carregamento.erro(mensagemErro(e, 'Não consegui carregar. Tente de novo.')) }),
    );
    return () => {
      valido = false;
    };
  }, [buscar, chave]);

  const estado: Carregamento<T> = resposta?.chave === chave ? resposta.estado : Carregamento.carregando;
  return { estado };
}
