import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequestHandler, type ViteMiddleware } from './server/app.ts';
import { getChatConfig } from './server/chat.ts';
import { loadEnvFile } from './server/env.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const envFile = loadEnvFile(path.join(__dirname, '.env'));
  const env = process.env;

  const port = Number(env.PORT) || 3000;
  const isProd = env.NODE_ENV === 'production' || process.argv.includes('--prod');

  const httpServer = http.createServer();
  httpServer.requestTimeout = 30_000;

  let viteMiddleware: ViteMiddleware | undefined;
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    viteMiddleware = vite.middlewares as unknown as ViteMiddleware;
  }

  const handler = createRequestHandler({
    env,
    isProd,
    distDir: path.join(__dirname, 'dist'),
    viteMiddleware,
  });
  httpServer.on('request', handler);

  httpServer.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`\nA porta ${port} já está em uso. Feche o outro programa ou use outra porta (ex.: PORT=3001).`);
    } else {
      console.error('Falha no servidor:', error);
    }
    process.exit(1);
  });

  httpServer.listen(port, '0.0.0.0', () => {
    const chat = getChatConfig(env);
    console.log(`\nAlerta Digital (${isProd ? 'produção' : 'desenvolvimento'}) em http://localhost:${port}`);
    if (!envFile.found) {
      console.log('Arquivo .env não encontrado: o assistente depende dele (copie .env.example para .env).');
    }
    if (chat.configured) {
      console.log(`Assistente: ATIVO (Groq, modelo ${chat.model}, reserva ${chat.fallbackModel})`);
      if (!chat.looksLikeGroqKey) {
        console.log('Aviso: a chave não começa com "gsk_". Confira se copiou a chave da Groq inteira.');
      }
    } else {
      console.log('Assistente: DESATIVADO. Falta GROQ_API_KEY no arquivo .env (veja GUIA.md).');
    }
    console.log('');
  });
}

startServer().catch((error) => {
  console.error('Falha ao iniciar o servidor:', error);
  process.exit(1);
});
