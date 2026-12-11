import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const sourceUrl = 'https://nigimqjplcczxcbygjba.supabase.co/storage/v1/object/public/Cat/cat__toon_animated.glb';
const outputPath = resolve('public/glbbiel/cat_toon_animated_pbr.glb');
const response = await fetch(sourceUrl, { headers: { 'User-Agent': 'NossoMundo-GLB-Preparation/1.0' } });
if (!response.ok) throw new Error(`Não foi possível obter o GLB original do gato: HTTP ${response.status}`);
const input = Buffer.from(await response.arrayBuffer());
if (input.length < 20 || input.toString('ascii', 0, 4) !== 'glTF') throw new Error('O arquivo recebido não é um GLB válido.');

const version = input.readUInt32LE(4);
const declaredLength = input.readUInt32LE(8);
if (version !== 2 || declaredLength !== input.length) throw new Error('Cabeçalho GLB v2 inválido ou incompleto.');

const chunks = [];
let offset = 12;
while (offset < input.length) {
  if (offset + 8 > input.length) throw new Error('Chunk GLB truncado.');
  const length = input.readUInt32LE(offset);
  const type = input.readUInt32LE(offset + 4);
  offset += 8;
  if (offset + length > input.length) throw new Error('Conteúdo de chunk GLB truncado.');
  chunks.push({ type, data: input.subarray(offset, offset + length) });
  offset += length;
}
const jsonChunk = chunks.find((chunk) => chunk.type === 0x4e4f534a);
if (!jsonChunk) throw new Error('Chunk JSON não encontrado no GLB.');
const document = JSON.parse(jsonChunk.data.toString('utf8').trimEnd());
const extension = 'KHR_materials_pbrSpecularGlossiness';
if (!(document.extensionsRequired || []).includes(extension)) throw new Error('O GLB não contém a extensão esperada; conversão interrompida para evitar alteração indevida.');

let convertedMaterials = 0;
for (const material of document.materials || []) {
  const specGloss = material.extensions?.[extension];
  if (!specGloss) continue;
  const specular = specGloss.specularFactor || [1, 1, 1];
  const hasSpecularGlossTexture = Boolean(specGloss.specularGlossinessTexture);
  const isBlackSpecular = specular.length >= 3 && specular.slice(0, 3).every((value) => Number(value) <= 0.000001);
  if (!isBlackSpecular || hasSpecularGlossTexture) {
    throw new Error('O material contém dados especular/glossiness que exigem conversão completa por ferramenta especializada; nenhum dado foi descartado.');
  }
  const pbr = {
    baseColorFactor: specGloss.diffuseFactor || [1, 1, 1, 1],
    metallicFactor: 0,
    roughnessFactor: Math.max(0, Math.min(1, 1 - Number(specGloss.glossinessFactor ?? 1))),
  };
  if (specGloss.diffuseTexture) pbr.baseColorTexture = specGloss.diffuseTexture;
  material.pbrMetallicRoughness = pbr;
  delete material.extensions[extension];
  if (Object.keys(material.extensions).length === 0) delete material.extensions;
  convertedMaterials += 1;
}
if (convertedMaterials === 0) throw new Error('Nenhum material Specular/Glossiness foi convertido.');
for (const key of ['extensionsUsed', 'extensionsRequired']) {
  const remaining = (document[key] || []).filter((name) => name !== extension);
  if (remaining.length) document[key] = remaining;
  else delete document[key];
}
if ((document.animations || []).length !== 13) throw new Error(`Quantidade inesperada de animações: ${(document.animations || []).length}`);
if ((document.images || []).length !== 1 || (document.textures || []).length !== 1) throw new Error('Texturas do gato não correspondem ao asset original esperado.');

let json = Buffer.from(JSON.stringify(document), 'utf8');
const padding = (4 - (json.length % 4)) % 4;
if (padding) json = Buffer.concat([json, Buffer.alloc(padding, 0x20)]);
const outputChunks = chunks.map((chunk) => chunk.type === 0x4e4f534a ? { ...chunk, data: json } : chunk);
const outputLength = 12 + outputChunks.reduce((sum, chunk) => sum + 8 + chunk.data.length, 0);
const header = Buffer.alloc(12);
header.write('glTF', 0, 'ascii');
header.writeUInt32LE(2, 4);
header.writeUInt32LE(outputLength, 8);
const parts = [header];
for (const chunk of outputChunks) {
  const chunkHeader = Buffer.alloc(8);
  chunkHeader.writeUInt32LE(chunk.data.length, 0);
  chunkHeader.writeUInt32LE(chunk.type, 4);
  parts.push(chunkHeader, chunk.data);
}
const output = Buffer.concat(parts);
await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, output);
console.log(`GLB preparado: ${outputPath} (${output.length} bytes); ${convertedMaterials} material(is), ${document.animations.length} animações e textura original preservada.`);
