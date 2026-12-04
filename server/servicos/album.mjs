/** Consultas do álbum no Mongo. A montagem do formato fica em dominio/album.mjs. */
import { agruparGaragem, resumirAlbum, resumirMarcas } from '../dominio/album.mjs';

// Primeira foto e número de vezes de cada modelo que o usuário capturou (só capturas confirmadas).
async function capturasDoUsuario(db, usuarioId, marca) {
  const pipeline = [
    { $match: { usuarioId, status: 'confirmada' } },
    { $sort: { criadoEm: 1 } },
    { $group: { _id: '$modeloId', primeira: { $first: '$$ROOT' }, vezes: { $sum: 1 } } },
    { $lookup: { from: 'modelos', localField: '_id', foreignField: '_id', as: 'modelo' } },
    { $unwind: '$modelo' },
  ];
  if (marca) pipeline.push({ $match: { 'modelo.marca': marca } });
  return db.collection('capturas').aggregate(pipeline).toArray();
}

const marcasPorNome = (db) => db.collection('marcas').find().sort({ nome: 1 }).toArray();

export async function montarAlbum(db, usuarioId, marca) {
  const marcaDoc = await db.collection('marcas').findOne({ slug: marca });
  if (!marcaDoc) return null;
  const [espacosDocs, capturas] = await Promise.all([
    db.collection('modelos').find({ marca, noAlbum: true }).sort({ ordemAlbum: 1 }).toArray(),
    capturasDoUsuario(db, usuarioId, marca),
  ]);
  return resumirAlbum(marcaDoc, espacosDocs, capturas);
}

export async function listarAlbuns(db, usuarioId) {
  const [marcas, totais, capturas] = await Promise.all([
    marcasPorNome(db),
    db.collection('modelos').aggregate([{ $match: { noAlbum: true } }, { $group: { _id: '$marca', total: { $sum: 1 } } }]).toArray(),
    capturasDoUsuario(db, usuarioId),
  ]);
  return resumirMarcas(marcas, totais, capturas);
}

export async function listarGaragem(db, usuarioId) {
  const [marcas, capturas] = await Promise.all([marcasPorNome(db), capturasDoUsuario(db, usuarioId)]);
  return agruparGaragem(marcas, capturas);
}
