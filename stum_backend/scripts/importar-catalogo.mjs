import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import mongoose from 'mongoose';

// Importa o catálogo do frontend para o MongoDB.
// Uso: node --env-file=.env scripts/importar-catalogo.mjs [caminho do produtos.service.ts]

const arquivo = resolve(
  process.argv[2] ??
    '../STUM_FRONTEND/src/app/core/services/produtos.service.ts',
);

if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI não encontrado. Rode com --env-file=.env');
}

const codigo = readFileSync(arquivo, 'utf8');

// Pega um literal JavaScript do arquivo e o transforma em dados
function extrair(regex, descricao) {
  const encontrado = codigo.match(regex);

  if (!encontrado) {
    throw new Error(`Não encontrei ${descricao} em ${arquivo}`);
  }

  return vm.runInNewContext(`(${encontrado[1]})`);
}

const idsSteam = extrair(
  /const STEAM_APP_IDS[^=]*=\s*(\{[\s\S]*?\n\})\s*;/,
  'o mapa STEAM_APP_IDS',
);

const produtos = extrair(
  /produtos\s*=\s*signal<Produto\[\]>\(\s*(\[[\s\S]*?\n {2}\])\s*\)\s*;/,
  'a lista de produtos',
);

const agora = new Date();
const avisos = [];

const operacoes = produtos.map((produto) => {
  const steamAppId = idsSteam[produto.nome];

  // Compara o ID da Steam com o que aparece no endereço da imagem
  const idNaImagem = produto.imagem.match(/\/apps\/(\d+)\//)?.[1];

  if (!steamAppId) {
    avisos.push(`${produto.nome}: sem ID da Steam`);
  } else if (idNaImagem && Number(idNaImagem) !== steamAppId) {
    avisos.push(
      `${produto.nome}: ID da Steam ${steamAppId}, mas a imagem usa ${idNaImagem}`,
    );
  }

  // $setOnInsert só grava jogos novos: rodar de novo não desfaz
  // preços ou edições feitos depois pelo administrador
  return {
    updateOne: {
      filter: { nome: produto.nome },
      update: {
        $setOnInsert: {
          preco: produto.preco,
          imagem: produto.imagem,
          imagens: [],
          tags: [],
          descricao: produto.descricao ?? '',
          trailerUrl: produto.trailerUrl ?? '',
          ...(steamAppId ? { steamAppId } : {}),
          createdAt: agora,
          updatedAt: agora,
          __v: 0,
        },
      },
      upsert: true,
    },
  };
});

await mongoose.connect(process.env.MONGODB_URI);

const resultado = await mongoose.connection
  .collection('products')
  .bulkWrite(operacoes);

await mongoose.disconnect();

console.log(`Jogos lidos do frontend: ${produtos.length}`);
console.log(`Novos no banco: ${resultado.upsertedCount}`);
console.log(`Já existiam: ${resultado.matchedCount}`);

if (avisos.length > 0) {
  console.log('\nAvisos para conferir:');
  avisos.forEach((aviso) => console.log(`- ${aviso}`));
}