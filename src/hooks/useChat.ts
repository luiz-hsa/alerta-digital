import { useCallback, useRef, useState } from 'react';
import { MAX_ASSISTANT_TEXT_LENGTH, MAX_MESSAGES, MAX_TEXT_LENGTH } from '../utils/chatValidation';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  /** Mensagem de erro mostrada ao usuário (não entra no histórico enviado ao servidor). */
  isError?: boolean;
}

const CLIENT_TIMEOUT_MS = 40_000;
const NETWORK_ERROR = 'Não consegui falar com o servidor agora. Verifique sua conexão e tente de novo.';

let counter = 0;
const newId = () => `m-${Date.now()}-${counter++}`;

function buildPayload(messages: ChatMessage[]) {
  return messages
    .filter((m) => !m.isError)
    .slice(-MAX_MESSAGES)
    .map((m) => ({
      role: m.role,
      text: m.text.slice(0, m.role === 'user' ? MAX_TEXT_LENGTH : MAX_ASSISTANT_TEXT_LENGTH),
    }));
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const messagesRef = useRef<ChatMessage[]>([]);
  const loadingRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  const commit = useCallback((next: ChatMessage[]) => {
    messagesRef.current = next;
    setMessages(next);
  }, []);

  const send = useCallback(
    async (rawText: string): Promise<boolean> => {
      const text = rawText.trim();
      if (!text || text.length > MAX_TEXT_LENGTH || loadingRef.current) {
        return false;
      }

      const withUser = [...messagesRef.current, { id: newId(), role: 'user' as const, text }];
      commit(withUser);
      loadingRef.current = true;
      setLoading(true);

      const controller = new AbortController();
      abortRef.current = controller;
      const timer = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: buildPayload(withUser) }),
          signal: controller.signal,
        });

        let data: { reply?: unknown; error?: unknown } | null = null;
        try {
          data = await response.json();
        } catch {
          data = null;
        }

        if (response.ok && data && typeof data.reply === 'string' && data.reply.trim()) {
          commit([...withUser, { id: newId(), role: 'assistant', text: data.reply.trim() }]);
          return true;
        }

        const message =
          data && typeof data.error === 'string' && data.error
            ? data.error
            : 'Não foi possível obter uma resposta agora. Tente novamente em instantes.';
        commit([...withUser, { id: newId(), role: 'assistant', text: message, isError: true }]);
        return false;
      } catch (error) {
        const aborted = error instanceof DOMException && error.name === 'AbortError';
        // Se a conversa foi reiniciada durante a espera, não mostra nada.
        if (aborted && abortRef.current !== controller) {
          return false;
        }
        commit([
          ...withUser,
          {
            id: newId(),
            role: 'assistant',
            text: aborted ? 'O assistente demorou para responder. Tente novamente.' : NETWORK_ERROR,
            isError: true,
          },
        ]);
        return false;
      } finally {
        clearTimeout(timer);
        if (abortRef.current === controller) {
          abortRef.current = null;
          loadingRef.current = false;
          setLoading(false);
        }
      }
    },
    [commit],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    loadingRef.current = false;
    setLoading(false);
    commit([]);
  }, [commit]);

  return { messages, loading, send, reset };
}

export type ChatController = ReturnType<typeof useChat>;
