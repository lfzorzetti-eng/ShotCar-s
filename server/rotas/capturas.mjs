/** POST /capturas (foto → IA → álbum) e POST /capturas/:id/confirmar (escolha entre palpites). */
import { ObjectId } from 'mongodb';
import { classificarReconhecimento, resumoModelo } from '../dominio/captura.mjs';
import { exigirLogin } from './autenticar.mjs';

export default async function rotasCapturas(api, { db, jwtSecret, reconhecedor, catalogo, fotos }) {
  api.addHook('onRequest', exigirLogin(jwtSecret));
  const capturas = db.collection('capturas');
  const jaCapturou = (usuarioId, modeloId) => capturas.countDocuments({ usuarioId, modeloId, status: 'confirmada' }).then((n) => n > 0);

  api.post('/capturas', async (req, reply) => {
    const arquivo = await req.file();
    if (!arquivo || !arquivo.mimetype.startsWith('image/')) return reply.code(400).send({ erro: 'Envie uma foto no campo "foto"' });
    const foto = await arquivo.toBuffer();
    const fotoUrl = await fotos.salvar(foto);

    const modelos = await catalogo();
    if (!modelos.length) {
      await fotos.apagar(fotoUrl);
      return reply.code(503).send({ erro: 'Catálogo vazio: rode npm run catalogo:curadoria' });
    }

    let r;
    try {
      r = await reconhecedor.identify({ foto, catalogo: modelos });
    } catch (erro) {
      req.log.error(erro, 'falha no reconhecimento');
      await fotos.apagar(fotoUrl);
      return reply.code(502).send({ erro: 'A IA não respondeu. Tente de novo.' });
    }
    req.log.info({ ia: reconhecedor.nome, slug: r.slug, confianca: r.confianca }, 'reconhecimento');

    const decisao = classificarReconhecimento(r);
    if (decisao === 'desconhecido') {
      await fotos.apagar(fotoUrl);
      return { resultado: 'desconhecido' };
    }

    const porSlug = new Map(modelos.map((m) => [m.slug, m]));
    const modelo = porSlug.get(r.slug);
    const captura = {
      usuarioId: req.usuarioId,
      modeloId: modelo._id,
      geracao: r.geracao,
      fotoUrl,
      confianca: r.confianca,
      iaBruto: { reconhecedor: reconhecedor.nome, ...r.bruto },
      criadoEm: new Date(),
    };

    if (decisao === 'capturado') {
      const novo = !(await jaCapturou(req.usuarioId, modelo._id));
      await capturas.insertOne({ ...captura, status: 'confirmada' });
      return { resultado: 'capturado', modelo: resumoModelo(modelo), novo, confianca: r.confianca, fotoUrl };
    }

    // Confiança baixa: guarda como pendente e devolve 2 ou 3 palpites para o usuário escolher.
    const palpites = r.palpites.map((s) => porSlug.get(s));
    const { insertedId } = await capturas.insertOne({ ...captura, status: 'pendente', palpites: palpites.map((m) => m._id) });
    return { resultado: 'confirmar', capturaId: String(insertedId), palpites: palpites.map(resumoModelo), fotoUrl };
  });

  api.post('/capturas/:id/confirmar', async (req, reply) => {
    if (!ObjectId.isValid(req.params.id)) return reply.code(404).send({ erro: 'Captura não encontrada' });
    const captura = await capturas.findOne({ _id: new ObjectId(req.params.id), usuarioId: req.usuarioId, status: 'pendente' });
    if (!captura) return reply.code(404).send({ erro: 'Captura não encontrada' });

    // slug null = "não é nenhum desses": descarta a captura e a foto.
    const slug = req.body?.slug ?? null;
    if (slug === null) {
      await capturas.deleteOne({ _id: captura._id });
      await fotos.apagar(captura.fotoUrl);
      return { resultado: 'descartado' };
    }

    const modelo = await db.collection('modelos').findOne({ slug, _id: { $in: captura.palpites } });
    if (!modelo) return reply.code(400).send({ erro: 'Escolha um dos palpites' });

    const novo = !(await jaCapturou(req.usuarioId, modelo._id));
    await capturas.updateOne({ _id: captura._id }, { $set: { modeloId: modelo._id, status: 'confirmada' }, $unset: { palpites: '' } });
    return { resultado: 'capturado', modelo: resumoModelo(modelo), novo, fotoUrl: captura.fotoUrl };
  });
}
