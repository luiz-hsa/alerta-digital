export interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

export interface ValidationResult {
  ok: true;
  messages: ChatMessageInput[];
}

export interface ValidationError {
  ok: false;
  error: string;
}

export const MAX_MESSAGES = 16;
/** Limite para o que a pessoa digita. */
export const MAX_TEXT_LENGTH = 1000;
/** Respostas do assistente reenviadas no histórico podem ser mais longas. */
export const MAX_ASSISTANT_TEXT_LENGTH = 6000;

export function validateChatPayload(body: unknown): ValidationResult | ValidationError {
  if (!body || typeof body !== 'object' || !('messages' in body)) {
    return { ok: false, error: 'Envie uma lista válida de mensagens.' };
  }

  const rawMessages = (body as { messages: unknown }).messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return { ok: false, error: 'A conversa precisa conter ao menos uma mensagem.' };
  }

  if (rawMessages.length > MAX_MESSAGES) {
    return { ok: false, error: 'Limite de histórico por requisição excedido.' };
  }

  const sanitized: ChatMessageInput[] = [];
  for (const item of rawMessages) {
    if (!item || typeof item !== 'object') {
      return { ok: false, error: 'Formato de mensagem inválido.' };
    }
    const role = (item as { role?: unknown }).role;
    const text = (item as { text?: unknown }).text;

    if (role !== 'user' && role !== 'assistant') {
      return { ok: false, error: 'Papel da mensagem inválido.' };
    }
    if (typeof text !== 'string') {
      return { ok: false, error: 'Conteúdo da mensagem inválido.' };
    }

    const trimmed = text.trim();
    if (!trimmed) {
      return { ok: false, error: 'A mensagem não pode estar vazia.' };
    }
    const limit = role === 'user' ? MAX_TEXT_LENGTH : MAX_ASSISTANT_TEXT_LENGTH;
    if (trimmed.length > limit) {
      return {
        ok: false,
        error: `Cada mensagem deve ter no máximo ${limit} caracteres.`,
      };
    }

    sanitized.push({ role, text: trimmed });
  }

  const lastMessage = sanitized[sanitized.length - 1];
  if (lastMessage.role !== 'user') {
    return { ok: false, error: 'A última mensagem deve ser enviada pelo usuário.' };
  }

  return { ok: true, messages: sanitized };
}
