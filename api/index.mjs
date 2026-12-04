/** Função da Vercel: repassa a requisição para o Fastify. */
import { criarAppDoAmbiente } from '../server/app.mjs';

const app = await criarAppDoAmbiente();
await app.ready();

export default function handler(req, res) {
  app.server.emit('request', req, res);
}
