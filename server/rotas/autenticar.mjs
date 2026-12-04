import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';

/** Hook onRequest: exige "Authorization: Bearer <token>" e põe o id em req.usuarioId. */
export function exigirLogin(jwtSecret) {
  return async (req, reply) => {
    const token = req.headers.authorization?.replace(/^Bearer /, '');
    try {
      req.usuarioId = new ObjectId(jwt.verify(token, jwtSecret).sub);
    } catch {
      return reply.code(401).send({ erro: 'Faça login de novo' });
    }
  };
}
