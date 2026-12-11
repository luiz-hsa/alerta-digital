import { RotateCcw, Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import type { ChatController } from '../hooks/useChat';
import { MAX_TEXT_LENGTH } from '../utils/chatValidation';
import RichText from './RichText';

interface Props {
  chat: ChatController;
  suggestions: string[];
  initialInput?: string;
  autoFocus?: boolean;
  /** "widget" = janela pequena flutuante; "page" = página inteira do assistente. */
  variant?: 'widget' | 'page';
}

const INTRO =
  'Olá! Eu sou o assistente do Alerta Digital. Posso ajudar com golpes, senhas, privacidade e com o que fazer se você já caiu em um golpe. Não digite senhas, códigos de verificação nem dados pessoais aqui.';

export default function ChatPanel({ chat, suggestions, initialInput = '', autoFocus = false, variant = 'page' }: Props) {
  const { messages, loading, send, reset } = chat;
  const [input, setInput] = useState(initialInput);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setInput(initialInput);
  }, [initialInput]);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [messages, loading]);

  const submit = async (text: string) => {
    const value = text.trim();
    if (!value || loading) {
      return;
    }
    setInput('');
    await send(value);
    inputRef.current?.focus();
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submit(input);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit(input);
    }
  };

  const nearLimit = input.length > MAX_TEXT_LENGTH * 0.8;

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      <div
        className={`min-h-0 flex-1 space-y-3 overflow-y-auto bg-stone-50 p-4 ${variant === 'page' ? 'min-h-[22rem]' : ''}`}
        role="log"
        aria-live="polite"
        aria-label="Conversa com o assistente"
      >
        <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-stone-200 bg-white px-4 py-3 text-[0.97rem] text-stone-800 shadow-sm">
          {INTRO}
        </div>

        {messages.length === 0 && suggestions.length > 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Perguntas para começar</p>
            <div className="flex flex-col items-start gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void submit(suggestion)}
                  disabled={loading}
                  className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-left text-[0.93rem] font-medium text-stone-800 hover:border-stone-500 hover:bg-stone-100 disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) =>
          message.role === 'user' ? (
            <div key={message.id} className="flex justify-end">
              <p className="max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-stone-900 px-4 py-2.5 text-[0.97rem] text-white">
                {message.text}
              </p>
            </div>
          ) : (
            <div
              key={message.id}
              className={`max-w-[92%] break-words rounded-2xl rounded-tl-sm border px-4 py-3 text-[0.97rem] shadow-sm ${
                message.isError ? 'border-red-300 bg-red-50 text-red-900' : 'border-stone-200 bg-white text-stone-800'
              }`}
              role={message.isError ? 'alert' : undefined}
            >
              {message.isError ? <p>{message.text}</p> : <RichText text={message.text} />}
            </div>
          ),
        )}

        {loading && (
          <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-tl-sm border border-stone-200 bg-white px-4 py-3 shadow-sm" role="status" aria-label="O assistente está escrevendo">
            {[0, 1, 2].map((i) => (
              <span key={i} className="typing-dot h-2 w-2 rounded-full bg-stone-500" style={{ animationDelay: `${i * 0.18}s` }} />
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={onSubmit} className="border-t border-stone-300 bg-white p-3">
        <div className="flex items-end gap-2">
          <label htmlFor={`chat-input-${variant}`} className="sr-only">
            Sua pergunta sobre segurança digital
          </label>
          <textarea
            id={`chat-input-${variant}`}
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value.slice(0, MAX_TEXT_LENGTH))}
            onKeyDown={onKeyDown}
            rows={2}
            placeholder="Escreva sua dúvida sobre segurança digital…"
            className="max-h-32 min-h-[3rem] flex-1 resize-none rounded-xl border border-stone-400 bg-white px-3 py-2 text-[1rem] placeholder:text-stone-500 focus:border-stone-900"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Enviar pergunta"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-700 text-white transition-colors hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            <Send className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 text-xs text-stone-600">
          <p>
            Orientação educativa. Perigo imediato: <strong>190</strong>. Golpe financeiro: ligue para o seu banco.
          </p>
          <div className="flex shrink-0 items-center gap-3">
            {nearLimit && <span>{input.length}/{MAX_TEXT_LENGTH}</span>}
            {messages.length > 0 && (
              <button type="button" onClick={reset} className="flex items-center gap-1 font-semibold text-stone-700 hover:text-red-800">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Nova conversa
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
