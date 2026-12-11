# Guia: como deixar o Alerta Digital 100% funcionando

## 1. Instalar o que precisa (uma vez só)
- Instale o **Node.js 20 ou mais novo** (https://nodejs.org, versão LTS).
- Abra o terminal **dentro da pasta do projeto** e rode:

```
npm install
```

## 2. Colocar sua chave da Groq
1. Copie o arquivo `.env.example` e renomeie a cópia para **`.env`** (sem o ".example").
2. Abra o `.env` e cole a chave depois do sinal de igual, sem aspas e sem espaços:

```
GROQ_API_KEY=gsk_sua_chave_aqui
```

3. Não tem a chave à mão? Crie em https://console.groq.com/keys

> A chave fica **só no servidor** (arquivo `.env`). Ela nunca vai para o navegador.
> **Nunca** envie o `.env` para o GitHub nem mostre a chave em prints. Se vazar, apague-a no painel da Groq e crie outra.

## 3. Testar se a Groq está funcionando
```
npm run check:groq
```
Ele confere o `.env`, a chave, os modelos da sua conta e faz uma pergunta de teste.
Se aparecer `Resultado: tudo certo`, o chatbot está pronto. Se aparecer `[ERRO]`, a própria mensagem diz o que corrigir.

## 4. Rodar o site no seu computador
```
npm run dev
```
Abra http://localhost:3000. No terminal deve aparecer **"Assistente: ATIVO"**.
Se aparecer "DESATIVADO", o `.env` está faltando ou a chave está vazia (volte ao passo 2).

Sempre que mudar o `.env`, pare o servidor (Ctrl+C) e rode de novo.

## 5. Conferir antes de publicar
- [ ] `npm run check:groq` termina com "tudo certo"
- [ ] `npm test` passa (testes do chat, do servidor e do conteúdo)
- [ ] `npm run build` termina sem erro
- [ ] No site: abra o chat, faça uma pergunta e receba a resposta
- [ ] Pergunte algo fora do tema ("receita de bolo"): ele deve recusar
- [ ] Revise `src/data/securityContent.ts` (textos, canais de ajuda) e `src/config.ts` (nome do site)
- [ ] Confirme os links da página **Emergência**, pois sites oficiais mudam de endereço

## 6. Publicar na internet
O chatbot precisa de um **servidor Node** (para guardar a chave em segredo). Hospedagem só de arquivos (GitHub Pages, Netlify sem funções) **não serve** para o chat.

Exemplo no **Render** (tem plano gratuito):
1. Suba o projeto para um repositório no GitHub (o `.env` já está no `.gitignore`).
2. No Render: **New → Web Service**, escolha o repositório.
3. Configure:
   - **Build Command:** `npm install --include=dev && npm run build`
   - **Start Command:** `npm start`
4. Em **Environment**, adicione `GROQ_API_KEY` com a sua chave (e, se quiser, `GROQ_MODEL`).
5. Publique e abra o endereço que o Render der. Railway e Fly.io funcionam do mesmo jeito.

## 7. Limites da Groq (importante)
- Contas gratuitas têm **limite de uso por minuto e por dia**. Para uma demonstração ou trabalho escolar basta; com muito público, o chat mostrará "muita gente usando, aguarde".
- O site já limita cada visitante a 8 mensagens por minuto (`CHAT_RATE_LIMIT_PER_MIN`).
- A Groq **desligou os modelos Llama (llama-3.3-70b e llama-3.1-8b) em 16/08/2026** para contas gratuitas. O site usa `openai/gpt-oss-120b` com `openai/gpt-oss-20b` de reserva. Se a Groq trocar os modelos de novo, ajuste `GROQ_MODEL` no `.env` (lista em https://console.groq.com/docs/models).

## 8. Problemas comuns
| Sintoma | Causa e solução |
|---|---|
| "O assistente ainda não foi ativado" | `.env` ausente ou `GROQ_API_KEY` vazia. Refaça o passo 2 e reinicie. |
| "O assistente está temporariamente indisponível" | Chave recusada ou modelo desligado. Rode `npm run check:groq`. |
| "Muita gente usando o assistente" | Limite da Groq. Aguarde o tempo indicado. |
| `EADDRINUSE` / porta em uso | Outro programa usa a porta 3000. Use `PORT=3001` no `.env`. |
| Chat funciona local, mas não no site publicado | Faltou cadastrar `GROQ_API_KEY` no painel da hospedagem. |

## 9. Onde editar cada coisa
| O quê | Arquivo |
|---|---|
| Nome do site | `src/config.ts` |
| Todos os textos (perigos, emergência, teste, checklist, canais) | `src/data/securityContent.ts` |
| Comportamento e regras do assistente | `SYSTEM_PROMPT` em `server/chat.ts` |
| Cores e fontes | `src/index.css` e `index.html` |
