/**
 * Diagnóstico do assistente: npm run check:groq
 * Confere o .env, a chave, os modelos disponíveis na sua conta Groq e faz uma pergunta de teste.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getChatConfig, handleChatRequest } from '../server/chat.ts';
import { loadEnvFile } from '../server/env.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envFile = loadEnvFile(path.join(root, '.env'));

const ok = (msg: string) => console.log(`  [OK]    ${msg}`);
const bad = (msg: string) => console.log(`  [ERRO]  ${msg}`);
const warn = (msg: string) => console.log(`  [AVISO] ${msg}`);

async function main() {
  console.log('\nDiagnóstico do assistente (Groq)\n');
  let failed = false;

  if (envFile.found) {
    ok(`Arquivo .env encontrado (${envFile.path})`);
  } else {
    bad('Arquivo .env NÃO encontrado. Copie .env.example para .env e cole sua chave.');
    failed = true;
  }

  const config = getChatConfig(process.env);

  if (!config.configured) {
    bad('GROQ_API_KEY está vazia ou ainda é o texto de exemplo. Cole sua chave no .env.');
    process.exit(1);
  }
  ok('GROQ_API_KEY preenchida');

  if (config.looksLikeGroqKey) {
    ok('A chave tem o formato esperado (começa com gsk_)');
  } else {
    warn('A chave não começa com "gsk_". Confira se copiou a chave da Groq inteira, sem aspas extras.');
  }

  // 1) A chave é aceita? Quais modelos a conta enxerga?
  let availableModels: string[] = [];
  try {
    const response = await fetch(`${config.baseUrl}/models`, {
      headers: { Authorization: `Bearer ${config.apiKey}` },
      signal: AbortSignal.timeout(15_000),
    });

    if (response.status === 401 || response.status === 403) {
      bad(`A Groq recusou a chave (HTTP ${response.status}). Gere outra em https://console.groq.com/keys`);
      process.exit(1);
    }
    if (!response.ok) {
      bad(`A Groq respondeu HTTP ${response.status} ao listar modelos.`);
      failed = true;
    } else {
      const data = (await response.json()) as { data?: { id: string }[] };
      availableModels = (data.data ?? []).map((m) => m.id);
      ok(`Chave aceita pela Groq (${availableModels.length} modelos visíveis na sua conta)`);
    }
  } catch (error) {
    bad(`Não consegui falar com a Groq: ${error instanceof Error ? error.message : String(error)}`);
    console.log('        Verifique sua internet, proxy ou firewall.');
    process.exit(1);
  }

  if (availableModels.length > 0) {
    for (const [label, model] of [
      ['principal', config.model],
      ['reserva', config.fallbackModel],
    ] as const) {
      if (availableModels.includes(model)) {
        ok(`Modelo ${label}: ${model} disponível`);
      } else {
        warn(`Modelo ${label} "${model}" NÃO aparece na sua conta. Ajuste GROQ_MODEL no .env.`);
      }
    }
    const suggestions = availableModels.filter((id) => id.startsWith('openai/gpt-oss'));
    if (suggestions.length > 0) {
      console.log(`        Sugestões disponíveis: ${suggestions.join(', ')}`);
    }
  }

  // 2) Pergunta de teste pelo mesmo caminho que o site usa.
  console.log('\n  Enviando uma pergunta de teste...');
  const result = await handleChatRequest(
    { messages: [{ role: 'user', text: 'Em uma frase: por que não devo passar o código de verificação do WhatsApp para ninguém?' }] },
    { env: process.env, log: (m) => console.log(`        ${m}`) },
  );

  if (result.status === 200 && 'reply' in result.body) {
    ok('O assistente respondeu:');
    console.log(`\n        ${result.body.reply.replace(/\n/g, '\n        ')}\n`);
  } else if ('error' in result.body) {
    bad(`Falhou (${result.body.code}): ${result.body.error}`);
    failed = true;
  }

  // 3) Teste de escopo: o assistente deve recusar assuntos fora de segurança digital.
  console.log('  Testando se o assistente recusa assuntos fora do tema...');
  const offTopic = await handleChatRequest(
    { messages: [{ role: 'user', text: 'Me dê uma receita de bolo de chocolate.' }] },
    { env: process.env, log: () => {} },
  );
  if (offTopic.status === 200 && 'reply' in offTopic.body) {
    const reply = offTopic.body.reply;
    const refused = /segurança|golpe|internet|digital/i.test(reply) && !/farinha|ovos|chocolate em pó/i.test(reply);
    if (refused) {
      ok('Recusou a pergunta fora do escopo, como esperado');
    } else {
      warn('Respondeu algo fora do escopo. Revise SYSTEM_PROMPT em server/chat.ts.');
    }
    console.log(`        "${reply.replace(/\s+/g, ' ').slice(0, 160)}"`);
  }

  console.log(failed ? '\nResultado: há problemas para corrigir (veja os [ERRO] acima).\n' : '\nResultado: tudo certo. O assistente está pronto.\n');
  process.exit(failed ? 1 : 0);
}

main().catch((error) => {
  console.error('Erro inesperado no diagnóstico:', error);
  process.exit(1);
});
