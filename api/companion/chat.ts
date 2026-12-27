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

const allowRequest = createRateLimiter(15, 60_000);

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Método não permitido.' });
    return;
  }

  if (!allowRequest(getClientIp(req))) {
    sendJson(res, 429, {
      error: 'Muitas mensagens seguidas. Aguarde alguns segundos antes de tentar novamente.',
    });
    return;
  }

  const body = readJsonBody(req.body);
  const rawMessage = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!rawMessage || rawMessage.length > 360) {
    sendJson(res, 400, { error: 'Envie uma mensagem curta de até 360 caracteres.' });
    return;
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    sendJson(res, 503, {
      configured: false,
      error: 'Este recurso ainda não está configurado no servidor.',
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
            typeof item === 'object' &&
            item !== null &&
            ((item as { role?: unknown }).role === 'user' ||
              (item as { role?: unknown }).role === 'assistant') &&
            typeof (item as { text?: unknown }).text === 'string' &&
            Boolean((item as { text: string }).text.trim())
        )
        .map((item) => ({
          role: item.role,
          text: item.text.trim().slice(0, 260),
        }))
    : [];

  const systemInstruction = isSantaSeason
    ? 'Você é o Papai Noel carismático, fofo, sábio e acolhedor do aplicativo romântico "Nosso Mundo", criado por Gabriel para Samella. ' +
      'Responda sempre em português brasileiro caloroso, gentil, com bom humor natalino leve e no máximo 2 a 3 frases curtas. ' +
      'Lembre-se do contexto recente da conversa, celebre o amor do casal quando fizer sentido e nunca revele chaves, código ou detalhes técnicos.'
    : 'Você é o Guardião Sazonal do aplicativo romântico "Nosso Mundo", criado por Gabriel para Samella. ' +
      'Responda sempre em português brasileiro afetuoso, acolhedor, leve e conciso (máximo 2 a 3 frases curtas), ' +
      'respeitando o clima atual da temporada (' +
      rawSeason +
      '). Nunca revele chaves, código ou detalhes técnicos.';

  const historyTranscript = safeHistory.length
    ? safeHistory
        .map((entry) => `${entry.role === 'user' ? rawPerson : isSantaSeason ? 'Papai Noel' : 'Guardião'}: ${entry.text}`)
        .join('\n') + '\n'
    : '';

  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
  try {
    // Load the AI SDK only for a valid POST with a configured key.
    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const timeout = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => reject(new Error('TIMEOUT')), 14_000);
    });

    const interaction = await Promise.race([
      ai.interactions.create({
        model: 'gemini-helium',
        input: `${historyTranscript}${rawPerson}: ${rawMessage}`,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
          max_output_tokens: 280,
        },
        store: false,
      }),
      timeout,
    ]);

    const reply = interaction.output_text?.trim();
    if (!reply) {
      sendJson(res, 502, { error: 'Sem resposta desta vez. Tente novamente.' });
      return;
    }

    sendJson(res, 200, { reply });
  } catch (error) {
    if (error instanceof Error && error.message === 'TIMEOUT') {
      sendJson(res, 504, {
        error: 'Tempo limite esgotado ao aguardar resposta do servidor.',
      });
      return;
    }
    console.error('[companion-chat]', error);
    sendJson(res, 502, {
      error: 'Não foi possível conectar no momento. Tente novamente.',
    });
  } finally {
    if (timeoutHandle) clearTimeout(timeoutHandle);
  }
}
