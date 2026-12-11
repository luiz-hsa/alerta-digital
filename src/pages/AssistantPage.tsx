import { useSearchParams } from 'react-router-dom';
import ChatPanel from '../components/ChatPanel';
import PageHeader from '../components/PageHeader';
import { THREATS } from '../data/securityContent';
import type { ChatController } from '../hooks/useChat';
import { usePageTitle } from '../hooks/usePageTitle';

const STARTERS = [
  'Recebi um SMS do banco com um link. É golpe?',
  'Caí em um golpe do Pix. O que faço agora?',
  ...THREATS.filter((t) => ['senhas-e-verificacao', 'contas-clonadas-e-ia', 'criancas-e-adolescentes'].includes(t.slug)).map((t) => t.assistantQuestion),
];

export default function AssistantPage({ chat }: { chat: ChatController }) {
  usePageTitle('Assistente de dúvidas');
  const [params] = useSearchParams();
  const question = (params.get('q') ?? '').slice(0, 1000);

  return (
    <>
      <PageHeader eyebrow="Assistente de dúvidas" title="Pergunte antes de clicar, pagar ou responder">
        <p>Descreva a situação com suas palavras. O assistente responde com orientações práticas sobre segurança digital.</p>
      </PageHeader>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_20rem]">
        <section aria-label="Chat" className="flex h-[min(42rem,calc(100dvh-9rem))] min-h-[32rem] flex-col overflow-hidden rounded-2xl border border-stone-400 shadow-sm">
          <ChatPanel chat={chat} suggestions={STARTERS} initialInput={question} autoFocus={Boolean(question)} variant="page" />
        </section>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-stone-300 bg-white p-5">
            <h2 className="font-sans text-lg font-bold">Como usar bem</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[0.95rem] text-stone-700">
              <li>Conte o que aconteceu: canal (SMS, WhatsApp, ligação), o que pediram e o que você já fez.</li>
              <li>Pode copiar o texto suspeito, mas <strong>apague senhas, códigos, CPF e dados de cartão</strong>.</li>
              <li>Ele explica e orienta, mas não consulta contas nem links.</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-red-300 bg-red-50 p-5">
            <h2 className="font-sans text-lg font-bold text-red-900">Aconteceu agora?</h2>
            <p className="mt-2 text-[0.95rem] text-red-950">Não espere a resposta do chat: ligue para o seu banco pelo número oficial. Em perigo imediato, ligue 190.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
