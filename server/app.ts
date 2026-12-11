import fs from 'node:fs';
import type http from 'node:http';
import path from 'node:path';
import { getChatConfig, handleChatRequest } from './chat.ts';
import { createRateLimiter } from './rateLimit.ts';

export type ViteMiddleware = (req: http.IncomingMessage, res: http.ServerResponse, next: (err?: unknown) => void) => void;

export interface AppOptions {
  env: Record<string, string | undefined>;
  /** Pasta com o site compilado (npm run build). Usada em produção. */
  distDir: string;
  /** Em desenvolvimento, o Vite entra aqui no lugar da pasta dist. */
  viteMiddleware?: ViteMiddleware;
  isProd: boolean;
  fetchFn?: typeof fetch;
  log?: (message: string) => void;
}

const MAX_BODY_BYTES = 64 * 1024;

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.map': 'application/json; charset=utf-8',
};

class PayloadTooLargeError extends Error {}

function readBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let size = 0;
    let tooLarge = false;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      if (tooLarge) {
        return; // descarta o resto sem guardar na memória
      }
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        tooLarge = true;
        chunks.length = 0;
        reject(new PayloadTooLargeError());
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res: http.ServerResponse, status: number, body: unknown, extraHeaders: Record<string, string> = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(payload);
}

function clientKey(req: http.IncomingMessage): string {
  // Atrás de um proxy (Render, Railway, Nginx...) o IP real vem em X-Forwarded-For;
  // o último item é o que o proxy de confiança acrescentou.
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded.join(',') : forwarded;
  if (raw) {
    const parts = raw.split(',').map((p) => p.trim()).filter(Boolean);
    if (parts.length > 0) {
      return parts[parts.length - 1];
    }
  }
  return req.socket.remoteAddress ?? 'desconhecido';
}

function applySecurityHeaders(req: http.IncomingMessage, res: http.ServerResponse, isProd: boolean) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

  if (isProd) {
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data:",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
      ].join('; '),
    );
    if (req.headers['x-forwarded-proto'] === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=15552000');
    }
  }
}

function serveStatic(req: http.IncomingMessage, res: http.ServerResponse, distDir: string, pathname: string) {
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Site ainda não compilado. Execute "npm run build" e reinicie o servidor.');
    return;
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400);
    res.end('Endereço inválido.');
    return;
  }

  const resolved = path.resolve(distDir, `.${path.posix.normalize(`/${decoded}`)}`);
  const insideDist = resolved === distDir || resolved.startsWith(distDir + path.sep);

  let filePath = indexPath;
  const hasExtension = path.extname(resolved) !== '';

  if (insideDist && hasExtension && fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
    filePath = resolved;
  } else if (hasExtension) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Arquivo não encontrado.');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const isHashedAsset = filePath.includes(`${path.sep}assets${path.sep}`);
  const stat = fs.statSync(filePath);

  res.writeHead(200, {
    'Content-Type': CONTENT_TYPES[ext] ?? 'application/octet-stream',
    'Content-Length': stat.size,
    'Cache-Control': isHashedAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
  });

  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(filePath).pipe(res);
}

export function createRequestHandler(options: AppOptions) {
  const { env, isProd, viteMiddleware } = options;
  const distDir = path.resolve(options.distDir);
  const log = options.log ?? ((message: string) => console.error(message));

  const perMinute = Math.max(1, Number(env.CHAT_RATE_LIMIT_PER_MIN) || 8);
  const limiter = createRateLimiter({ max: perMinute, windowMs: 60_000 });

  return async function handler(req: http.IncomingMessage, res: http.ServerResponse) {
    try {
      applySecurityHeaders(req, res, isProd);
      const url = new URL(req.url ?? '/', 'http://localhost');
      const { pathname } = url;

      if (pathname === '/api/health') {
        const config = getChatConfig(env);
        sendJson(res, 200, { ok: true, assistant: config.configured ? 'ready' : 'missing_key' });
        return;
      }

      if (pathname === '/api/chat') {
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Use o método POST.', code: 'method_not_allowed' }, { Allow: 'POST' });
          return;
        }

        const verdict = limiter.check(clientKey(req));
        if (!verdict.ok) {
          sendJson(
            res,
            429,
            {
              error: `Você enviou muitas mensagens em pouco tempo. Aguarde ${verdict.retryAfterSec} segundos e tente novamente.`,
              code: 'rate_limited',
              retryAfter: verdict.retryAfterSec,
            },
            { 'Retry-After': String(verdict.retryAfterSec) },
          );
          return;
        }

        let parsed: unknown;
        try {
          const raw = await readBody(req);
          parsed = raw ? JSON.parse(raw) : null;
        } catch (error) {
          if (error instanceof PayloadTooLargeError) {
            sendJson(res, 413, { error: 'Mensagem grande demais.', code: 'payload_too_large' }, { Connection: 'close' });
          } else {
            sendJson(res, 400, { error: 'Envie um JSON válido.', code: 'invalid_json' });
          }
          return;
        }

        const result = await handleChatRequest(parsed, { env, fetchFn: options.fetchFn, log });
        const headers: Record<string, string> = {};
        if (result.status === 429 && 'retryAfter' in result.body && result.body.retryAfter) {
          headers['Retry-After'] = String(result.body.retryAfter);
        }
        sendJson(res, result.status, result.body, headers);
        return;
      }

      if (pathname.startsWith('/api/')) {
        sendJson(res, 404, { error: 'Rota não encontrada.', code: 'not_found' });
        return;
      }

      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow: 'GET, HEAD' });
        res.end();
        return;
      }

      if (viteMiddleware) {
        viteMiddleware(req, res, () => {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Não encontrado.');
        });
        return;
      }

      serveStatic(req, res, distDir, pathname);
    } catch (error) {
      log(`[servidor] Erro inesperado: ${error instanceof Error ? error.stack ?? error.message : String(error)}`);
      if (!res.headersSent) {
        sendJson(res, 500, { error: 'Erro interno do servidor.', code: 'internal_error' });
      } else {
        res.end();
      }
    }
  };
}
