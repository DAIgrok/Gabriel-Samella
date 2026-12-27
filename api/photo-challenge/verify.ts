import type { IncomingMessage, ServerResponse } from 'node:http';

type ApiRequest = IncomingMessage & { body?: unknown };
type ApiResponse = ServerResponse;

function readJsonBody(body: unknown): Record<string, unknown> | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  return body as Record<string, unknown>;
}

function getClientIp(req: ApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim().slice(0, 80);
  }
  if (Array.isArray(forwarded) && forwarded[0]) {
    return forwarded[0].split(',')[0].trim().slice(0, 80);
  }
  return req.socket.remoteAddress || 'unknown';
}

function sendJson(res: ApiResponse, status: number, payload: unknown): void {
  if (res.headersSent) return;
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.end(JSON.stringify(payload));
}

function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, number[]>();
  return (ip: string): boolean => {
    const now = Date.now();
    const recent = (buckets.get(ip) || []).filter((stamp) => now - stamp < windowMs);
    if (recent.length >= maxRequests) {
      buckets.set(ip, recent);
      return false;
    }
    recent.push(now);
    buckets.set(ip, recent);
    if (buckets.size > 500) {
      for (const [key, stamps] of buckets.entries()) {
        if (stamps.every((stamp) => now - stamp >= windowMs)) buckets.delete(key);
      }
    }
    return true;
  };
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4mb',
    },
  },
};

const allowRequest = createRateLimiter(8, 60_000);
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Método não permitido.' });
    return;
  }

  if (!allowRequest(getClientIp(req))) {
    sendJson(res, 429, {
      error: 'Muitas tentativas seguidas. Aguarde alguns segundos e tente novamente.',
    });
    return;
  }

  const body = readJsonBody(req.body);
  const rawMime = typeof body?.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
  if (!ALLOWED_MIME_TYPES.has(rawMime)) {
    sendJson(res, 400, { error: 'Formato de imagem inválido. Tire a foto novamente.' });
    return;
  }

  const rawBase64 = typeof body?.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const cleanedBase64 = rawBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
  if (
    !cleanedBase64 ||
    cleanedBase64.length < 200 ||
    cleanedBase64.length > 3_500_000 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(cleanedBase64)
  ) {
    sendJson(res, 400, { error: 'A imagem capturada está vazia ou grande demais.' });
    return;
  }

  const challengePrompt =
    typeof body?.challengePrompt === 'string' ? body.challengePrompt.trim().slice(0, 200) : '';
  if (!challengePrompt) {
    sendJson(res, 400, { error: 'Tema do desafio não informado.' });
    return;
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    sendJson(res, 503, {
      configured: false,
      error: 'Não deu para conferir agora. Tente novamente mais tarde.',
    });
    return;
  }

  const systemInstruction =
    'Você é o juiz divertido, justo e sincero do "Desafio de Foto do Dia" do aplicativo romântico "Nosso Mundo". ' +
    'Avalie se a foto tirada ao vivo realmente corresponde ao tema pedido. ' +
    'Rejeite fotos totalmente pretas, borradas demais a ponto de não identificar nada, prints/telas falsas óbvias ou assuntos que não têm relação com o tema. ' +
    'Seja amigável e justo quando o assunto pedido estiver claramente visível. ' +
    'Responda sempre em português brasileiro com uma frase curta e clara no campo reason.';

  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
  try {
    // Load the AI SDK only for a valid POST with a configured key.
    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const timeout = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => reject(new Error('TIMEOUT')), 18_000);
    });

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
      timeout,
    ]);

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      sendJson(res, 502, {
        error: 'Não deu para conferir a foto agora. Tente novamente.',
      });
      return;
    }

    const parsed = JSON.parse(rawJson) as { approved?: unknown; reason?: unknown };
    const approved = parsed.approved === true;
    const reason =
      typeof parsed.reason === 'string' && parsed.reason.trim()
        ? parsed.reason.trim().slice(0, 220)
        : approved
        ? 'Foto aprovada! Mandou muito bem.'
        : 'A foto não pareceu combinar com o tema de hoje. Tente tirar outra!';

    sendJson(res, 200, { approved, reason });
  } catch (error) {
    if (error instanceof Error && error.message === 'TIMEOUT') {
      sendJson(res, 504, {
        error: 'Demorou demais para conferir. Tente novamente ou pule por hoje.',
      });
      return;
    }
    console.error('[photo-challenge-verify]', error);
    sendJson(res, 502, {
      error: 'Não deu para conferir a foto agora. Tente novamente ou pule por hoje.',
    });
  } finally {
    if (timeoutHandle) clearTimeout(timeoutHandle);
  }
}
