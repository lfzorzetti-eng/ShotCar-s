/** GET /albuns, /album/:marca e /garagem do usuário logado. */
import { listarAlbuns, listarGaragem, montarAlbum } from '../servicos/album.mjs';
import { exigirLogin } from './autenticar.mjs';

export default async function rotasAlbuns(api, { db, jwtSecret }) {
  api.addHook('onRequest', exigirLogin(jwtSecret));

  api.get('/albuns', (req) => listarAlbuns(db, req.usuarioId));

  api.get('/garagem', (req) => listarGaragem(db, req.usuarioId));

  api.get('/album/:marca', async (req, reply) => {
    const album = await montarAlbum(db, req.usuarioId, req.params.marca);
    return album ?? reply.code(404).send({ erro: 'Álbum não encontrado' });
  });
}
