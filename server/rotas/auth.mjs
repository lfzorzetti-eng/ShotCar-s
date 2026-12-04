/** POST /auth/cadastro e /auth/login. Devolvem { token } (JWT de 30 dias). */
import { compare, hash } from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { lerCredenciais } from '../dominio/credenciais.mjs';

export default async function rotasAuth(api, { db, jwtSecret }) {
  const emitirToken = (usuario) => ({ token: jwt.sign({ sub: String(usuario._id), email: usuario.email }, jwtSecret, { expiresIn: '30d' }) });

  api.post('/auth/cadastro', async (req, reply) => {
    const { email, senha } = lerCredenciais(req.body);
    const usuario = { email, senhaHash: await hash(senha, 10), criadoEm: new Date() };
    try {
      usuario._id = (await db.collection('usuarios').insertOne(usuario)).insertedId;
    } catch (erro) {
      if (erro.code === 11000) return reply.code(409).send({ erro: 'Já existe uma conta com esse e-mail' });
      throw erro;
    }
    return reply.code(201).send(emitirToken(usuario));
  });

  api.post('/auth/login', async (req, reply) => {
    const { email, senha } = lerCredenciais(req.body);
    const usuario = await db.collection('usuarios').findOne({ email });
    if (!usuario || !(await compare(senha, usuario.senhaHash))) return reply.code(401).send({ erro: 'E-mail ou senha incorretos' });
    return emitirToken(usuario);
  });
}
