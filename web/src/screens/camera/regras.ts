/** Textos da coluna ao lado da câmera, por estado. Puro. */
import type { EstadoCamera } from '@/entities';

export interface TextoLateral {
  readonly titulo: string;
  readonly texto: string;
}

export function textoLateral(e: EstadoCamera): TextoLateral {
  switch (e.fase) {
    case 'desligada':
      return { titulo: 'Pronto para capturar', texto: 'Se o navegador perguntar, permita o acesso à câmera.' };
    case 'indisponivel':
      return { titulo: 'Câmera indisponível', texto: 'No celular, abra o app por HTTPS (ngrok ou Cloudflare Tunnel).' };
    case 'abrindo':
      return { titulo: 'Abrindo a câmera', texto: 'Se o navegador perguntar, permita o acesso à câmera.' };
    case 'bloqueada':
      return { titulo: 'Câmera bloqueada', texto: `Não consegui abrir a câmera: ${e.mensagem}` };
    case 'pronta':
      return e.descartou
        ? { titulo: 'Captura descartada', texto: 'Enquadre o próximo carro.' }
        : { titulo: 'Pronto para capturar', texto: 'Enquadre o carro e toque no botão branco.' };
    case 'reconhecendo':
      return { titulo: 'Reconhecendo', texto: 'Comparando com o catálogo.' };
    case 'capturado':
      return { titulo: e.novo ? 'Novo carro!' : 'Capturado de novo', texto: `${e.modelo.noAlbum ? 'Entrou no álbum' : 'Foi para a Garagem'} da marca.` };
    case 'confirmar':
      return { titulo: 'Qual destes?', texto: 'A IA não teve certeza. Escolha o modelo certo.' };
    case 'desconhecido':
      return { titulo: 'Não reconheci esse carro', texto: 'Ele não está no catálogo ou a foto não ficou clara. Nada foi salvo.' };
    case 'falha':
      return { titulo: 'Algo deu errado', texto: e.mensagem };
  }
}

/** Estados que mostram o painel de resultado embaixo do texto. */
export const temResultado = (e: EstadoCamera) => ['capturado', 'confirmar', 'desconhecido', 'falha'].includes(e.fase);
