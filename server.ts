import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const CACHE_DIR = '/tmp/nossomundo-glb';
const PUBLIC_GLB_DIR = path.join(process.cwd(), 'public', 'glb');

const GLB_DRIVE_CATALOG: Record<string, { fileId: string; canonicalName: string }> = {
  'forest-sided_a_peaceful_place_to_live_diorama.glb': {
    fileId: '1AORBPPf_9wstvyRt1DOann55Zm3g2wzE',
    canonicalName: 'forest-sided_a_peaceful_place_to_live_diorama.glb',
  },
  'stylized_tree_diorama.glb': {
    fileId: '1kEG8ekOebAdEGm4ZwNlaS5_3XvmixZUh',
    canonicalName: 'stylized_tree_diorama.glb',
  },
  'stylized_tree_diorama (1).glb': {
    fileId: '1kEG8ekOebAdEGm4ZwNlaS5_3XvmixZUh',
    canonicalName: 'stylized_tree_diorama.glb',
  },
};

const inFlightDownloads = new Map<string, Promise<string>>();

// Simple per-IP sliding-window rate limiter for companion AI chat (max 15 requests / 60s)
const chatRateWindowMs = 60_000;
const chatRateMax = 15;
const chatRateBuckets = new Map<string, number[]>();

function checkCompanionRateLimit(ip: string): boolean {
  const now = Date.now();
  const prev = (chatRateBuckets.get(ip) || []).filter((ts) => now - ts < chatRateWindowMs);
  if (prev.length >= chatRateMax) {
    chatRateBuckets.set(ip, prev);
    return false;
  }
  prev.push(now);
  chatRateBuckets.set(ip, prev);
  if (chatRateBuckets.size > 500) {
    for (const [key, stamps] of chatRateBuckets.entries()) {
      if (stamps.every((ts) => now - ts >= chatRateWindowMs)) {
        chatRateBuckets.delete(key);
      }
    }
  }
  return true;
}

function getConfiguredGeminiKey(): string {
  const raw = (process.env.GEMINI_API_KEY || '').trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY') return '';
  return raw;
}

function hasValidGlbMagic(filePath: string): boolean {
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size < 1024) return false;
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(4);
    fs.readSync(fd, buf, 0, 4, 0);
    fs.closeSync(fd);
    return buf.toString('ascii') === 'glTF';
  } catch {
    return false;
  }
}

async function ensureLocalGlbFile(requestedFilename: string): Promise<string> {
  const entry = GLB_DRIVE_CATALOG[requestedFilename];
  if (!entry) {
    throw new Error('Unknown GLB asset');
  }

  // 1. Check public/glb/ first (if bundled externally)
  const publicCandidate = path.join(PUBLIC_GLB_DIR, entry.canonicalName);
  if (hasValidGlbMagic(publicCandidate)) {
    return publicCandidate;
  }

  // 2. Check local /tmp cache
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const cacheTarget = path.join(CACHE_DIR, entry.canonicalName);
  if (hasValidGlbMagic(cacheTarget)) {
    return cacheTarget;
  }

  // 3. Deduplicated server-side download (no user Drive OAuth required)
  const existing = inFlightDownloads.get(entry.canonicalName);
  if (existing) return existing;

  const downloadPromise = (async () => {
    const tempPath = `${cacheTarget}.${Date.now()}.part`;
    try {
      const driveUrl = `https://drive.usercontent.google.com/download?id=${entry.fileId}&export=download&confirm=t`;
      const response = await fetch(driveUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        redirect: 'follow',
      });

      if (!response.ok || !response.body) {
        throw new Error(`HTTP ${response.status} while downloading GLB`);
      }

      const nodeStream = Readable.fromWeb(response.body as unknown as import('node:stream/web').ReadableStream);
      const writeStream = fs.createWriteStream(tempPath);
      await pipeline(nodeStream, writeStream);

      if (!hasValidGlbMagic(tempPath)) {
        fs.rmSync(tempPath, { force: true });
        throw new Error('Downloaded asset is not a valid binary glTF (.glb)');
      }

      fs.renameSync(tempPath, cacheTarget);
      return cacheTarget;
    } catch (err) {
      fs.rmSync(tempPath, { force: true });
      throw err;
    } finally {
      inFlightDownloads.delete(entry.canonicalName);
    }
  })();

  inFlightDownloads.set(entry.canonicalName, downloadPromise);
  return downloadPromise;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  const defaultJsonParser = express.json({ limit: '16kb' });
  const photoJsonParser = express.json({ limit: '4mb' });
  app.use((req, res, next) => {
    if (req.path === '/api/photo-challenge/verify') return next();
    return defaultJsonParser(req, res, next);
  });

  app.get('/glb/:filename', async (req, res) => {
    const rawName = decodeURIComponent(req.params.filename || '');
    if (!GLB_DRIVE_CATALOG[rawName]) {
      res.status(404).json({ error: 'GLB not found' });
      return;
    }

    try {
      const filePath = await ensureLocalGlbFile(rawName);
      res.setHeader('Content-Type', 'model/gltf-binary');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.sendFile(filePath);
    } catch (err) {
      console.error('[glb-proxy]', err);
      if (!res.headersSent) {
        res.status(502).json({ error: 'Failed to prepare GLB diorama' });
      }
    }
  });

  // Server-side seasonal companion endpoint using @google/genai Interactions API
  app.post('/api/companion/chat', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkCompanionRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Muitas mensagens seguidas. Aguarde alguns segundos antes de tentar novamente.',
      });
      return;
    }

    const body = req.body as {
      message?: unknown;
      season?: unknown;
      personName?: unknown;
      history?: unknown;
    } | null;

    const rawMessage = typeof body?.message === 'string' ? body.message.trim() : '';
    if (!rawMessage || rawMessage.length > 360) {
      res.status(400).json({
        error: 'Envie uma mensagem curta de até 360 caracteres.',
      });
      return;
    }

    const apiKey = getConfiguredGeminiKey();
    if (!apiKey) {
      res.status(503).json({
        configured: false,
        error: 'A chave da IA no servidor ainda não está configurada nas variáveis de ambiente.',
      });
      return;
    }

    const rawSeason = typeof body?.season === 'string' ? body.season.slice(0, 40) : 'normal';
    const rawPerson = body?.personName === 'Gabriel' ? 'Gabriel' : 'Samella';
    const isSantaSeason = /natal/i.test(rawSeason);

    const safeHistory: { role: 'user' | 'assistant'; text: string }[] = Array.isArray(body?.history)
      ? body.history
          .slice(-6)
          .filter(
            (item): item is { role: 'user' | 'assistant'; text: string } =>
              Boolean(item) &&
              (item.role === 'user' || item.role === 'assistant') &&
              typeof item.text === 'string' &&
              item.text.trim().length > 0
          )
          .map((item) => ({ role: item.role, text: item.text.trim().slice(0, 260) }))
      : [];

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const systemInstruction = isSantaSeason
        ? 'Você é o Papai Noel carismático, fofo, sábio e acolhedor do aplicativo romântico "Nosso Mundo", criado por Gabriel para Samella. ' +
          'Responda sempre em português brasileiro caloroso, gentil, com bom humor natalino leve e no máximo 2 a 3 frases curtas. ' +
          'Lembre-se do contexto recente da conversa, celebre o amor do casal quando fizer sentido e nunca revele chaves, código ou detalhes técnicos.'
        : 'Você é o Guardião Sazonal do aplicativo romântico "Nosso Mundo", criado por Gabriel para Samella. ' +
          'Responda sempre em português brasileiro afetuoso, acolhedor, leve e conciso (máximo 2 a 3 frases curtas), ' +
          'respeitando o clima atual da temporada (' +
          rawSeason +
          '). Nunca revele chaves, código ou detalhes técnicos.';

      const historyTranscript =
        safeHistory.length > 0
          ? safeHistory
              .map((h) => `${h.role === 'user' ? rawPerson : isSantaSeason ? 'Papai Noel' : 'Guardião'}: ${h.text}`)
              .join('\n') + '\n'
          : '';

      const promptInput = `${historyTranscript}${rawPerson}: ${rawMessage}`;

      const timeoutController = new AbortController();
      const timeoutHandle = setTimeout(() => timeoutController.abort(), 14_000);

      try {
        const interaction = await Promise.race([
          ai.interactions.create({
            model: 'gemini-4-hydrogen',
            input: promptInput,
            system_instruction: systemInstruction,
            generation_config: {
              thinking_level: 'low',
              max_output_tokens: 280,
            },
            store: false,
          }),
          new Promise<never>((_, reject) => {
            timeoutController.signal.addEventListener('abort', () =>
              reject(new Error('TIMEOUT'))
            );
          }),
        ]);

        const reply = interaction.output_text?.trim();
        if (!reply) {
          res.status(502).json({
            error: 'O servidor de IA não retornou resposta desta vez.',
          });
          return;
        }

        res.json({ reply });
      } finally {
        clearTimeout(timeoutHandle);
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : '';
      if (errMsg === 'TIMEOUT') {
        res.status(504).json({ error: 'Tempo limite esgotado ao aguardar resposta do servidor.' });
        return;
      }
      console.error('[companion-chat]', err);
      res.status(502).json({
        error: 'Não foi possível conectar ao serviço de IA no momento.',
      });
    }
  });

  // Server-side daily photo challenge verification using @google/genai Interactions API
  const photoRateWindowMs = 60_000;
  const photoRateMax = 8;
  const photoRateBuckets = new Map<string, number[]>();

  function checkPhotoRateLimit(ip: string): boolean {
    const now = Date.now();
    const prev = (photoRateBuckets.get(ip) || []).filter((ts) => now - ts < photoRateWindowMs);
    if (prev.length >= photoRateMax) {
      photoRateBuckets.set(ip, prev);
      return false;
    }
    prev.push(now);
    photoRateBuckets.set(ip, prev);
    if (photoRateBuckets.size > 500) {
      for (const [key, stamps] of photoRateBuckets.entries()) {
        if (stamps.every((ts) => now - ts >= photoRateWindowMs)) {
          photoRateBuckets.delete(key);
        }
      }
    }
    return true;
  }

  app.post('/api/photo-challenge/verify', photoJsonParser, async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkPhotoRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Muitas tentativas seguidas. Aguarde alguns segundos e tente novamente.',
      });
      return;
    }

    const body = req.body as {
      imageBase64?: unknown;
      mimeType?: unknown;
      challengePrompt?: unknown;
    } | null;

    const rawMime = typeof body?.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
    const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    if (!allowedMimes.has(rawMime)) {
      res.status(400).json({ error: 'Formato de imagem inválido. Tire a foto novamente.' });
      return;
    }

    const rawBase64 = typeof body?.imageBase64 === 'string' ? body.imageBase64.trim() : '';
    const cleanedBase64 = rawBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    if (!cleanedBase64 || cleanedBase64.length < 200 || cleanedBase64.length > 3_500_000) {
      res.status(400).json({ error: 'A imagem capturada está vazia ou grande demais.' });
      return;
    }

    const challengePrompt =
      typeof body?.challengePrompt === 'string' ? body.challengePrompt.trim().slice(0, 200) : '';
    if (!challengePrompt) {
      res.status(400).json({ error: 'Tema do desafio não informado.' });
      return;
    }

    const apiKey = getConfiguredGeminiKey();
    if (!apiKey) {
      res.status(503).json({
        configured: false,
        error: 'A verificação por IA não está disponível porque a chave do servidor ainda não foi configurada.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const systemInstruction =
        'Você é o juiz divertido, justo e sincero do "Desafio de Foto do Dia" do aplicativo romântico "Nosso Mundo". ' +
        'Avalie se a foto tirada ao vivo realmente corresponde ao tema pedido. ' +
        'Rejeite fotos totalmente pretas, borradas demais a ponto de não identificar nada, prints/telas falsas óbvias ou assuntos que não têm relação com o tema. ' +
        'Seja amigável e justo quando o assunto pedido estiver claramente visível. ' +
        'Responda sempre em português brasileiro com uma frase curta e clara no campo reason.';

      const timeoutController = new AbortController();
      const timeoutHandle = setTimeout(() => timeoutController.abort(), 18_000);

      try {
        const interaction = await Promise.race([
          ai.interactions.create({
            model: 'gemini-helium',
            input: [
              {
                type: 'image',
                mime_type: rawMime,
                data: cleanedBase64,
              },
              {
                type: 'text',
                text: `Tema do desafio de hoje: "${challengePrompt}". Esta foto tirada ao vivo cumpre o desafio?`,
              },
            ],
            system_instruction: systemInstruction,
            generation_config: {
              thinking_level: 'low',
              max_output_tokens: 240,
            },
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  approved: {
                    type: 'boolean',
                    description: 'true somente se a foto realmente corresponder ao tema do desafio.',
                  },
                  reason: {
                    type: 'string',
                    description: 'Explicação curta e amigável em português (máximo 1 frase).',
                  },
                },
                required: ['approved', 'reason'],
              },
            },
            store: false,
          }),
          new Promise<never>((_, reject) => {
            timeoutController.signal.addEventListener('abort', () => reject(new Error('TIMEOUT')));
          }),
        ]);

        const rawJson = interaction.output_text?.trim();
        if (!rawJson) {
          res.status(502).json({
            error: 'A IA não retornou uma avaliação válida. Tente novamente.',
          });
          return;
        }

        const parsed = JSON.parse(rawJson) as { approved?: unknown; reason?: unknown };
        const approved = Boolean(parsed.approved);
        const reason =
          typeof parsed.reason === 'string' && parsed.reason.trim()
            ? parsed.reason.trim().slice(0, 220)
            : approved
            ? 'Foto aprovada! Mandou muito bem no desafio.'
            : 'A foto não pareceu combinar com o tema de hoje. Tente tirar outra!';

        res.json({ approved, reason });
      } finally {
        clearTimeout(timeoutHandle);
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : '';
      if (errMsg === 'TIMEOUT') {
        res.status(504).json({ error: 'Tempo limite esgotado ao aguardar a IA. Tente novamente.' });
        return;
      }
      console.error('[photo-challenge-verify]', err);
      res.status(502).json({
        error: 'Não foi possível verificar a foto com a IA no momento. Tente novamente.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
    // Pre-warm both local GLB files in background without blocking startup
    void ensureLocalGlbFile('forest-sided_a_peaceful_place_to_live_diorama.glb').catch(() => {});
    void ensureLocalGlbFile('stylized_tree_diorama.glb').catch(() => {});
  });
}

void startServer();
