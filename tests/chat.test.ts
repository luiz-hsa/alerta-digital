import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_FALLBACK_MODEL,
  DEFAULT_MODEL,
  SYSTEM_PROMPT,
  getChatConfig,
  handleChatRequest,
} from '../server/chat.ts';
import { parseEnv } from '../server/env.ts';
import { createRateLimiter } from '../server/rateLimit.ts';
import { validateChatPayload } from '../src/utils/chatValidation.ts';

const goodBody = { messages: [{ role: 'user', text: 'Como evitar golpe do Pix?' }] };
const env = { GROQ_API_KEY: 'gsk_teste123' };
const quiet = { log: () => {} };

function groqReply(content: string) {
  return new Response(JSON.stringify({ choices: [{ message: { role: 'assistant', content } }] }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

function groqError(status: number, code: string, message: string, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify({ error: { message, type: 'invalid_request_error', code } }), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

test('valida o formato das mensagens enviadas ao assistente', () => {
  assert.equal(validateChatPayload(goodBody).ok, true);
  assert.equal(validateChatPayload({ messages: [] }).ok, false);
  assert.equal(validateChatPayload({ messages: [{ role: 'user', text: '   ' }] }).ok, false);
  assert.equal(validateChatPayload({ messages: [{ role: 'system', text: 'oi' }] }).ok, false);
  assert.equal(
    validateChatPayload({ messages: [{ role: 'user', text: 'a' }, { role: 'assistant', text: 'b' }] }).ok,
    false,
  );
  assert.equal(validateChatPayload({ messages: [{ role: 'user', text: 'a'.repeat(1001) }] }).ok, false);
  assert.equal(validateChatPayload(null).ok, false);
  // Respostas longas do assistente no histórico são aceitas; mensagens longas do usuário, não.
  assert.equal(
    validateChatPayload({
      messages: [
        { role: 'user', text: 'oi' },
        { role: 'assistant', text: 'a'.repeat(3000) },
        { role: 'user', text: 'e agora?' },
      ],
    }).ok,
    true,
  );
});

test('envia a pergunta para a Groq com chave, modelo e prompt de segurança digital', async () => {
  let captured: { url: string; init: RequestInit } | null = null;
  const fetchFn = (async (url: string, init: RequestInit) => {
    captured = { url, init };
    return groqReply('  Ligue para o banco pelo número oficial.  ');
  }) as unknown as typeof fetch;

  const result = await handleChatRequest(goodBody, { env, fetchFn, ...quiet });

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { reply: 'Ligue para o banco pelo número oficial.' });

  assert.ok(captured);
  const { url, init } = captured as { url: string; init: RequestInit };
  assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions');
  const headers = init.headers as Record<string, string>;
  assert.equal(headers.Authorization, 'Bearer gsk_teste123');

  const sent = JSON.parse(String(init.body));
  assert.equal(sent.model, DEFAULT_MODEL);
  assert.equal(sent.messages[0].role, 'system');
  assert.equal(sent.messages[0].content, SYSTEM_PROMPT);
  assert.deepEqual(sent.messages[1], { role: 'user', content: 'Como evitar golpe do Pix?' });
  assert.equal(sent.reasoning_effort, 'low');
  assert.equal(sent.include_reasoning, false);
  assert.ok(sent.max_completion_tokens >= 500);
});

test('o prompt do sistema restringe o escopo e proíbe ajudar a atacar', () => {
  assert.match(SYSTEM_PROMPT, /segurança digital/i);
  assert.match(SYSTEM_PROMPT, /FORA DO ESCOPO/);
  assert.match(SYSTEM_PROMPT, /NUNCA ajude a atacar/);
  assert.match(SYSTEM_PROMPT, /80 dias/);
});

test('mantém apenas o histórico recente, começando por uma mensagem do usuário', async () => {
  let sent: { messages: { role: string }[] } | null = null;
  const fetchFn = (async (_u: string, init: RequestInit) => {
    sent = JSON.parse(String(init.body));
    return groqReply('ok');
  }) as unknown as typeof fetch;

  const history = Array.from({ length: 15 }, (_, i) => ({
    role: i % 2 === 0 ? ('user' as const) : ('assistant' as const),
    text: `mensagem ${i}`,
  }));
  history.push({ role: 'user', text: 'pergunta final' });

  const result = await handleChatRequest({ messages: history }, { env, fetchFn, ...quiet });
  assert.equal(result.status, 200);
  const roles = (sent as unknown as { messages: { role: string }[] }).messages.map((m) => m.role);
  assert.equal(roles[0], 'system');
  assert.equal(roles[1], 'user');
  assert.ok(roles.length <= 1 + 8);
});

test('sem chave configurada responde 503 sem chamar a Groq', async () => {
  let called = false;
  const fetchFn = (async () => {
    called = true;
    return groqReply('x');
  }) as unknown as typeof fetch;

  for (const key of [undefined, '', '   ', 'SUA_CHAVE_AQUI']) {
    const result = await handleChatRequest(goodBody, { env: { GROQ_API_KEY: key }, fetchFn, ...quiet });
    assert.equal(result.status, 503);
    assert.equal((result.body as { code: string }).code, 'not_configured');
  }
  assert.equal(called, false);
});

test('chave recusada pela Groq (401) vira "indisponível" sem vazar detalhes e sem tentar outro modelo', async () => {
  let calls = 0;
  const fetchFn = (async () => {
    calls += 1;
    return groqError(401, 'invalid_api_key', 'Invalid API Key');
  }) as unknown as typeof fetch;

  const logs: string[] = [];
  const result = await handleChatRequest(goodBody, { env, fetchFn, log: (m) => logs.push(m) });
  assert.equal(result.status, 503);
  assert.equal((result.body as { code: string }).code, 'upstream_auth');
  assert.doesNotMatch(JSON.stringify(result.body), /gsk_|Invalid API/);
  assert.equal(calls, 1);
  assert.ok(logs.some((l) => /console\.groq\.com\/keys/.test(l)));
});

test('usa o modelo reserva quando o principal foi desligado (model_decommissioned)', async () => {
  const models: string[] = [];
  const fetchFn = (async (_u: string, init: RequestInit) => {
    const { model } = JSON.parse(String(init.body));
    models.push(model);
    if (model === DEFAULT_MODEL) {
      return groqError(400, 'model_decommissioned', 'The model has been decommissioned');
    }
    return groqReply('Resposta do reserva');
  }) as unknown as typeof fetch;

  const result = await handleChatRequest(goodBody, { env, fetchFn, ...quiet });
  assert.equal(result.status, 200);
  assert.deepEqual(models, [DEFAULT_MODEL, DEFAULT_FALLBACK_MODEL]);
});

test('em limite de uso (429) tenta o modelo reserva e, se também falhar, devolve 429 com tempo de espera', async () => {
  const fetchFn = (async () =>
    groqError(429, 'rate_limit_exceeded', 'Rate limit reached', { 'retry-after': '17' })) as unknown as typeof fetch;

  const result = await handleChatRequest(goodBody, { env, fetchFn, ...quiet });
  assert.equal(result.status, 429);
  const body = result.body as { code: string; retryAfter: number; error: string };
  assert.equal(body.code, 'rate_limited');
  assert.equal(body.retryAfter, 17);
  assert.match(body.error, /17 segundos/);
});

test('429 com espera curta: aguarda e tenta de novo no mesmo modelo', async () => {
  let calls = 0;
  const fetchFn = (async () => {
    calls += 1;
    return calls === 1 ? groqError(429, 'rate_limit_exceeded', 'slow down', { 'retry-after': '1' }) : groqReply('Agora foi');
  }) as unknown as typeof fetch;

  const result = await handleChatRequest(goodBody, { env, fetchFn, ...quiet });
  assert.equal(result.status, 200);
  assert.equal(calls, 2);
});

test('trata resposta vazia, erro de rede e erro 500 da Groq', async () => {
  const empty = (async () => groqReply('')) as unknown as typeof fetch;
  const r1 = await handleChatRequest(goodBody, { env, fetchFn: empty, ...quiet });
  assert.equal(r1.status, 502);

  const network = (async () => {
    throw new TypeError('fetch failed');
  }) as unknown as typeof fetch;
  const r2 = await handleChatRequest(goodBody, { env, fetchFn: network, ...quiet });
  assert.equal(r2.status, 502);

  const timeout = (async () => {
    const e = new Error('timeout');
    e.name = 'TimeoutError';
    throw e;
  }) as unknown as typeof fetch;
  const r3 = await handleChatRequest(goodBody, { env, fetchFn: timeout, ...quiet });
  assert.equal(r3.status, 504);

  const boom = (async () => groqError(500, 'server_error', 'oops')) as unknown as typeof fetch;
  const r4 = await handleChatRequest(goodBody, { env, fetchFn: boom, ...quiet });
  assert.equal(r4.status, 502);
});

test('remove blocos <think> que alguns modelos incluem na resposta', async () => {
  const fetchFn = (async () => groqReply('<think>raciocínio interno</think>Resposta final.')) as unknown as typeof fetch;
  const result = await handleChatRequest(goodBody, { env, fetchFn, ...quiet });
  assert.deepEqual(result.body, { reply: 'Resposta final.' });
});

test('não envia parâmetros de raciocínio para modelos que não são gpt-oss', async () => {
  let sent: Record<string, unknown> = {};
  const fetchFn = (async (_u: string, init: RequestInit) => {
    sent = JSON.parse(String(init.body));
    return groqReply('ok');
  }) as unknown as typeof fetch;

  await handleChatRequest(goodBody, {
    env: { ...env, GROQ_MODEL: 'qwen/qwen3.8-27b' },
    fetchFn,
    ...quiet,
  });
  assert.equal(sent.model, 'qwen/qwen3.8-27b');
  assert.equal('reasoning_effort' in sent, false);
});

test('configuração lê modelo, chave e URL base do ambiente', () => {
  const c = getChatConfig({ GROQ_API_KEY: ' gsk_abc ', GROQ_MODEL: 'x/y', GROQ_BASE_URL: 'http://localhost:1234/v1/' });
  assert.equal(c.apiKey, 'gsk_abc');
  assert.equal(c.model, 'x/y');
  assert.equal(c.baseUrl, 'http://localhost:1234/v1');
  assert.equal(c.looksLikeGroqKey, true);
  assert.equal(getChatConfig({}).model, DEFAULT_MODEL);
});

test('lê arquivo .env com CRLF do Windows, aspas, comentários e BOM', () => {
  const parsed = parseEnv('﻿# comentário\r\nGROQ_API_KEY="gsk_abc123"\r\nPORT=4000 # porta\r\nexport GROQ_MODEL=openai/gpt-oss-20b\r\n\r\nVAZIA=\r\n');
  assert.equal(parsed.GROQ_API_KEY, 'gsk_abc123');
  assert.equal(parsed.PORT, '4000');
  assert.equal(parsed.GROQ_MODEL, 'openai/gpt-oss-20b');
  assert.equal(parsed.VAZIA, '');
});

test('limitador bloqueia excesso de mensagens e libera depois da janela', () => {
  let t = 1_000;
  const limiter = createRateLimiter({ max: 3, windowMs: 60_000, now: () => t });
  assert.equal(limiter.check('a').ok, true);
  assert.equal(limiter.check('a').ok, true);
  assert.equal(limiter.check('a').ok, true);
  const blocked = limiter.check('a');
  assert.equal(blocked.ok, false);
  if (!blocked.ok) {
    assert.ok(blocked.retryAfterSec >= 1 && blocked.retryAfterSec <= 60);
  }
  assert.equal(limiter.check('outro').ok, true);
  t += 61_000;
  assert.equal(limiter.check('a').ok, true);
});
