import fs from 'node:fs';
import path from 'node:path';

/**
 * Leitor simples de arquivo .env (sem dependências).
 * Trata os problemas mais comuns: quebra de linha do Windows (CRLF), BOM,
 * aspas ao redor do valor e espaços sobrando.
 */
export function parseEnv(text: string): Record<string, string> {
  const result: Record<string, string> = {};
  const clean = text.replace(/^﻿/, '');

  for (const rawLine of clean.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }

    const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) {
      continue;
    }

    const key = match[1];
    let value = match[2].trim();

    const quote = value[0];
    if ((quote === '"' || quote === "'") && value.length >= 2 && value.endsWith(quote)) {
      value = value.slice(1, -1);
    } else {
      // Valor sem aspas: remove comentário no final da linha ("  # comentário").
      value = value.replace(/\s+#.*$/, '').trim();
    }

    result[key] = value;
  }

  return result;
}

/**
 * Lê o arquivo .env e preenche process.env.
 * Variáveis que já existem (e não estão vazias) NÃO são sobrescritas,
 * assim as configurações do servidor de hospedagem têm prioridade.
 */
export function loadEnvFile(filePath = path.resolve(process.cwd(), '.env')): {
  found: boolean;
  path: string;
} {
  if (!fs.existsSync(filePath)) {
    return { found: false, path: filePath };
  }

  const parsed = parseEnv(fs.readFileSync(filePath, 'utf8'));
  for (const [key, value] of Object.entries(parsed)) {
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
  return { found: true, path: filePath };
}
