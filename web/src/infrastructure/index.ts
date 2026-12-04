/** Contrato público da infrastructure. Telas não importam daqui: só controllers. */
import { albuns } from './recursos/albuns';
import { auth } from './recursos/auth';
import { capturas } from './recursos/capturas';

export const api = Object.freeze({ auth, capturas, albuns });

export { abrirCamera, cameraDisponivel, capturarQuadro, pararCamera, tamanhoDoQuadro } from './camera';
export { usarTransporte } from './client';
export { MODO_API } from './config';
export { ErroApi, erroApi, mensagemErro } from './erros';
export { TELAS_PROTEGIDAS, caminhoDe, lerRota, navegacao, type Rota, type Tela } from './navegacao';
export { emailDoToken, sessao } from './sessao';
export type { Requisicao, Transporte } from './transporte';
