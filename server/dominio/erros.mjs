/** Erro com status HTTP: o error handler do Fastify devolve a mensagem para o cliente. */
export function erroHttp(status, mensagem) {
  return Object.assign(new Error(mensagem), { statusCode: status });
}
