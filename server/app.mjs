/**
 * Monta a API. `criarApp` recebe as dependências (banco, IA, fotos) para os testes passarem versões falsas;
 * `criarAppDoAmbiente` lê o .env e é o que o servidor local e a Vercel usam.
 */
import Fastify from 'fastify';
import multipart from '@fastify/multipart';
import { conectar } from './infrastructure/db.mjs';
import { apagarFoto, salvarFoto } from './infrastructure/fotos.mjs';
import { criarReconhecedor } from './infrastructure/reconhecimento/index.mjs';
import { criarCatalogo } from './servicos/catalogo.mjs';
import rotasAlbuns from './rotas/albuns.mjs';
import rotasAuth from './rotas/auth.mjs';
import rotasCapturas from './rotas/capturas.mjs';

export const TAMANHO_MAXIMO_FOTO = 8 * 1024 * 1024;

export async function criarApp({ db, jwtSecret, reconhecedor, catalogo = criarCatalogo(db), fotos, logger = false }) {
  if (!jwtSecret) throw new Error('JWT_SECRET não definida (veja .env.example)');
  const app = Fastify({ logger });
  await app.register(multipart, { limits: { fileSize: TAMANHO_MAXIMO_FOTO, files: 1 } });

  // Antes das rotas: o Fastify só aplica o handler aos plugins registrados depois dele.
  app.setErrorHandler((erro, req, reply) => {
    const status = erro.statusCode ?? 500;
    if (status >= 500) req.log.error(erro);
    reply.code(status).send({ erro: status >= 500 ? 'Erro interno' : erro.message });
  });

  const deps = { db, jwtSecret, reconhecedor, catalogo, fotos };
  await app.register(
    async (api) => {
      await api.register(rotasAuth, deps);
      await api.register(rotasCapturas, deps);
      await api.register(rotasAlbuns, deps);
    },
    { prefix: '/api' },
  );

  return app;
}

export async function criarAppDoAmbiente() {
  const reconhecedor = criarReconhecedor();
  const app = await criarApp({
    db: await conectar(),
    jwtSecret: process.env.JWT_SECRET,
    reconhecedor,
    fotos: { salvar: salvarFoto, apagar: apagarFoto },
    logger: { level: process.env.LOG_LEVEL || 'info' },
  });
  app.log.info(`reconhecedor: ${reconhecedor.nome}`);
  return app;
}
