import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { createRequestHandler } from '../server/app.ts';

/** Groq falsa: responde como a API real, para testar o servidor de ponta a ponta. */
let groq: http.Server;
let groqUrl = '';
const groqRequests: { auth: string | undefined; body: { model: string; messages: { role: string; content: string }[] } }[] = [];

let app: http.Server;
let appUrl = '';
let limitedApp: http.Server;
let limitedUrl = '';
let distDir = '';

function listen(server: http.Server): Promise<string> {
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${(server.address() as AddressInfo).port}`));
  });
}

before(async () => {
  groq = http.createServer((req, res) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      const body = JSON.parse(raw);
      groqRequests.push({ auth: req.headers.authorization, body });
      res.setHeader('Content-Type', 'application/json');
      if (req.headers.authorization !== 'Bearer gsk_valida') {
        res.statusCode = 401;
        res.end(JSON.stringify({ error: { message: 'Invalid API Key', type: 'invalid_request_error', code: 'invalid_api_key' } }));
        return;
      }
      const last = body.messages[body.messages.length - 1].content as string;
      res.end(JSON.stringify({ choices: [{ message: { role: 'assistant', content: `Eco: ${last}` } }] }));
    });
  });
  groqUrl = await listen(groq);

  distDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alerta-dist-'));
  fs.mkdirSync(path.join(distDir, 'assets'));
  fs.writeFileSync(path.join(distDir, 'index.html'), '<!doctype html><title>Alerta Digital</title><div id="root"></div>');
  fs.writeFileSync(path.join(distDir, 'assets', 'app-abc123.js'), 'console.log("ok")');
  fs.writeFileSync(path.join(os.tmpdir(), 'segredo-fora-do-dist.txt'), 'NAO PODE VAZAR');

  const env = { GROQ_API_KEY: 'gsk_valida', GROQ_BASE_URL: `${groqUrl}/openai/v1`, CHAT_RATE_LIMIT_PER_MIN: '50' };
  app = http.createServer(createRequestHandler({ env, distDir, isProd: true, log: () => {} }));
  appUrl = await listen(app);

  const limitedEnv = { ...env, CHAT_RATE_LIMIT_PER_MIN: '2' };
  limitedApp = http.createServer(createRequestHandler({ env: limitedEnv, distDir, isProd: true, log: () => {} }));
  limitedUrl = await listen(limitedApp);
});

after(() => {
  groq.close();
  app.close();
  limitedApp.close();
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.rmSync(path.join(os.tmpdir(), 'segredo-fora-do-dist.txt'), { force: true });
});

const post = (base: string, body: unknown, raw = false) =>
  fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: raw ? (body as string) : JSON.stringify(body),
  });

test('POST /api/chat devolve a resposta da Groq e envia a chave só pelo servidor', async () => {
  const res = await post(appUrl, { messages: [{ role: 'user', text: 'O que é phishing?' }] });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { reply: 'Eco: O que é phishing?' });

  const sent = groqRequests[groqRequests.length - 1];
  assert.equal(sent.auth, 'Bearer gsk_valida');
  assert.equal(sent.body.messages[0].role, 'system');
});

test('POST /api/chat rejeita JSON inválido, corpo grande e payload incorreto', async () => {
  const bad = await post(appUrl, '{nao é json', true);
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).code, 'invalid_json');

  const empty = await post(appUrl, { messages: [] });
  assert.equal(empty.status, 400);

  const big = await post(appUrl, JSON.stringify({ messages: [{ role: 'user', text: 'x'.repeat(70_000) }] }), true);
  assert.equal(big.status, 413);
});

test('/api/chat só aceita POST', async () => {
  const res = await fetch(`${appUrl}/api/chat`);
  assert.equal(res.status, 405);
});

test('chave errada: o visitante recebe mensagem genérica (sem detalhes da chave)', async () => {
  const wrongKeyApp = http.createServer(
    createRequestHandler({
      env: { GROQ_API_KEY: 'gsk_errada', GROQ_BASE_URL: `${groqUrl}/openai/v1` },
      distDir,
      isProd: true,
      log: () => {},
    }),
  );
  const url = await listen(wrongKeyApp);
  const res = await post(url, { messages: [{ role: 'user', text: 'oi' }] });
  assert.equal(res.status, 503);
  const text = JSON.stringify(await res.json());
  assert.doesNotMatch(text, /gsk_|Invalid API/);
  wrongKeyApp.close();
});

test('/api/health informa se o assistente está pronto, sem expor a chave', async () => {
  const res = await fetch(`${appUrl}/api/health`);
  const data = await res.json();
  assert.deepEqual(data, { ok: true, assistant: 'ready' });

  const noKey = http.createServer(createRequestHandler({ env: {}, distDir, isProd: true, log: () => {} }));
  const url = await listen(noKey);
  assert.deepEqual(await (await fetch(`${url}/api/health`)).json(), { ok: true, assistant: 'missing_key' });
  noKey.close();
});

test('limite de mensagens por minuto devolve 429 com Retry-After', async () => {
  const msg = { messages: [{ role: 'user', text: 'oi' }] };
  assert.equal((await post(limitedUrl, msg)).status, 200);
  assert.equal((await post(limitedUrl, msg)).status, 200);
  const blocked = await post(limitedUrl, msg);
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers.get('retry-after')) >= 1);
  assert.equal((await blocked.json()).code, 'rate_limited');
});

test('serve o site compilado, com fallback para rotas do React Router e cabeçalhos de segurança', async () => {
  const home = await fetch(`${appUrl}/`);
  assert.equal(home.status, 200);
  assert.match(home.headers.get('content-type') ?? '', /text\/html/);
  assert.equal(home.headers.get('cache-control'), 'no-cache');
  assert.match(home.headers.get('content-security-policy') ?? '', /frame-ancestors 'none'/);
  assert.equal(home.headers.get('x-content-type-options'), 'nosniff');

  const deep = await fetch(`${appUrl}/perigos/phishing`);
  assert.equal(deep.status, 200);
  assert.match(await deep.text(), /Alerta Digital/);

  const asset = await fetch(`${appUrl}/assets/app-abc123.js`);
  assert.equal(asset.status, 200);
  assert.match(asset.headers.get('content-type') ?? '', /javascript/);
  assert.match(asset.headers.get('cache-control') ?? '', /immutable/);

  const missing = await fetch(`${appUrl}/assets/nao-existe.js`);
  assert.equal(missing.status, 404);
});

test('não permite sair da pasta dist (path traversal)', async () => {
  for (const attack of ['/..%2fsegredo-fora-do-dist.txt', '/%2e%2e/segredo-fora-do-dist.txt', '/../segredo-fora-do-dist.txt']) {
    const res = await fetch(`${appUrl}${attack}`);
    const text = await res.text();
    assert.doesNotMatch(text, /NAO PODE VAZAR/);
  }
});

test('rotas /api desconhecidas devolvem 404 em JSON', async () => {
  const res = await fetch(`${appUrl}/api/qualquer`);
  assert.equal(res.status, 404);
  assert.equal((await res.json()).code, 'not_found');
});
