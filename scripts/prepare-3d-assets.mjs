import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const outputDirectory = join(process.cwd(), 'public', 'glbbiel');
const maxAssetBytes = 18 * 1024 * 1024;

const models = [
  {
    key: 'tree',
    filename: 'tree-love.glb',
    source: 'https://res.cloudinary.com/r3vmqjwx/raw/upload/v1795514824/nosso-mundo/models/tree-love',
    title: 'Árvore do Amor — modelo 3D',
  },
  {
    key: 'house',
    filename: 'cozy-home-exterior.glb',
    source: 'https://res.cloudinary.com/r3vmqjwx/raw/upload/v1795516155/nosso-mundo/models/nosso-mundo/models/cozy-home-exterior.glb',
    title: 'Casa exterior 3D — Nosso Mundo',
  },
  {
    key: 'goldenCarp',
    filename: 'golden-carp.glb',
    source: 'https://res.cloudinary.com/r3vmqjwx/raw/upload/v1795515162/nosso-mundo/models/golden-carp',
    title: 'Carpa dourada — modelo 3D',
  },
  {
    key: 'santa',
    filename: 'santa-claus.glb',
    source: 'https://res.cloudinary.com/r3vmqjwx/raw/upload/v1796807943/santa-guide-2026-optimized.glb',
    title: 'Papai Noel — mascote sazonal 3D otimizado 2026',
  },
];

const supportedRequiredExtensions = new Set([
  'EXT_texture_webp',
  'KHR_materials_clearcoat',
]);

function inspectGlb(buffer, filename) {
  if (buffer.length < 20 || buffer.toString('ascii', 0, 4) !== 'glTF') {
    throw new Error(`${filename}: resposta não é um arquivo GLB válido.`);
  }
  const version = buffer.readUInt32LE(4);
  const declaredLength = buffer.readUInt32LE(8);
  const jsonLength = buffer.readUInt32LE(12);
  const jsonType = buffer.readUInt32LE(16);
  if (version !== 2 || declaredLength !== buffer.length || jsonType !== 0x4e4f534a) {
    throw new Error(`${filename}: cabeçalho GLB inválido (version=${version}, declared=${declaredLength}, actual=${buffer.length}).`);
  }
  const jsonEnd = 20 + jsonLength;
  if (jsonEnd > buffer.length) throw new Error(`${filename}: JSON chunk truncado.`);
  const document = JSON.parse(buffer.toString('utf8', 20, jsonEnd).trim());
  if (document.asset?.version !== '2.0') {
    throw new Error(`${filename}: glTF asset.version não é 2.0.`);
  }
  if (!Array.isArray(document.meshes) || document.meshes.length === 0) {
    throw new Error(`${filename}: o GLB não contém meshes.`);
  }
  const unsupported = (document.extensionsRequired || []).filter(
    (extension) => !supportedRequiredExtensions.has(extension)
  );
  if (unsupported.length) {
    throw new Error(`${filename}: extensões obrigatórias não aprovadas: ${unsupported.join(', ')}.`);
  }
  return {
    version,
    bytes: buffer.length,
    sha256: createHash('sha256').update(buffer).digest('hex'),
    nodes: document.nodes?.length || 0,
    meshes: document.meshes.length,
    materials: document.materials?.length || 0,
    textures: document.textures?.length || 0,
    animations: document.animations?.length || 0,
    extensionsRequired: document.extensionsRequired || [],
  };
}

await mkdir(outputDirectory, { recursive: true });
const manifest = {
  format: 'glTF 2.0 binary',
  source: 'Cloudinary raw public assets',
  assets: {},
};

for (const model of models) {
  const response = await fetch(model.source, {
    headers: { Accept: 'application/octet-stream' },
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) {
    throw new Error(`Falha ao baixar ${model.title}: HTTP ${response.status}.`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length > maxAssetBytes) {
    throw new Error(`${model.filename}: ${(buffer.length / 1024 / 1024).toFixed(2)} MB excede o limite de build de 18 MB.`);
  }
  const details = inspectGlb(buffer, model.filename);
  await writeFile(join(outputDirectory, model.filename), buffer);
  manifest.assets[model.key] = {
    title: model.title,
    path: `/glbbiel/${model.filename}`,
    source: model.source,
    ...details,
  };
  console.log(
    `[3D] ${model.filename}: ${(details.bytes / 1024 / 1024).toFixed(2)} MB · ${details.meshes} meshes · ${details.animations} animações · GLB 2.0 validado`
  );
}

await writeFile(
  join(outputDirectory, 'asset-manifest.json'),
  JSON.stringify(manifest, null, 2) + String.fromCharCode(10),
  'utf8'
);
console.log('[3D] Árvore, exterior da casa, carpa e Papai Noel 3D preparados.');
