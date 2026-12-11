import { MessageCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import type { ChatController } from '../hooks/useChat';
import ChatPanel from './ChatPanel';

const SUGGESTIONS = [
  'Recebi um SMS do banco com um link. É golpe?',
  'Caí em um golpe do Pix. O que faço agora?',
  'Como ativar a verificação em duas etapas?',
];

export default function ChatbotWidget({ chat }: { chat: ChatController }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Na página do assistente o chat já ocupa a tela inteira.
  if (pathname.startsWith('/assistente')) {
    return null;
  }

  return (
    <div className="no-print fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {open && (
        <section
          role="dialog"
          aria-label="Assistente de segurança digital"
          className="flex h-[min(36rem,calc(100dvh-7rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-stone-400 bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between bg-stone-900 px-4 py-3 text-white">
            <div>
              <h2 className="font-sans text-base font-bold leading-tight">Assistente</h2>
              <p className="text-xs text-stone-300">Dúvidas sobre segurança digital</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar assistente"
              className="rounded-md p-1.5 hover:bg-stone-700"
            >
              <X className="h-5 w-5" />
            </button>
          </header>
          <div className="min-h-0 flex-1">
            <ChatPanel chat={chat} suggestions={SUGGESTIONS} autoFocus variant="widget" />
          </div>
        </section>
      )}

      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-stone-900 px-5 py-3.5 text-[0.97rem] font-bold text-white shadow-lg transition-colors hover:bg-red-800"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          Tire sua dúvida
        </button>
      )}
    </div>
  );
}
