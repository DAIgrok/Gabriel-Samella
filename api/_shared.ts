import type { IncomingMessage, ServerResponse } from 'node:http';

export type ApiRequest = IncomingMessage & {
  body?: unknown;
};

export type ApiResponse = ServerResponse;

export function readJsonBody(body: unknown): Record<string, unknown> | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  return body as Record<string, unknown>;
}

export function getClientIp(req: ApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim().slice(0, 80);
  }
  if (Array.isArray(forwarded) && forwarded[0]) {
    return forwarded[0].split(',')[0].trim().slice(0, 80);
  }
  return req.socket.remoteAddress || 'unknown';
}

export function sendJson(res: ApiResponse, status: number, payload: unknown): void {
  if (res.headersSent) return;
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.end(JSON.stringify(payload));
}

export function createRateLimiter(maxRequests: number, windowMs: number) {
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
