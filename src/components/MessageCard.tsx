import type { ReactNode } from 'react';

interface Props {
  channel: string;
  sender: string;
  context?: string;
  children: ReactNode;
  label?: string;
}

/** Moldura simples de uma mensagem recebida (SMS, WhatsApp, e-mail...). Só texto, sem imitar nenhum aplicativo real. */
export default function MessageCard({ channel, sender, context, children, label = 'Exemplo fictício' }: Props) {
  return (
    <figure className="overflow-hidden rounded-xl border border-stone-300 bg-white shadow-sm">
      <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-stone-200 bg-stone-100 px-4 py-2 text-sm">
        <span className="font-semibold text-stone-800">
          {channel} <span className="font-normal text-stone-500">·</span> <span className="font-normal">{sender}</span>
        </span>
        <span className="rounded-full border border-stone-300 bg-white px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-stone-600">
          {label}
        </span>
      </figcaption>
      {context && (
        <p className="border-b border-stone-200 bg-amber-50 px-4 py-2 text-sm text-amber-950">
          <span className="font-semibold">Contexto:</span> {context}
        </p>
      )}
      <div className="px-4 py-4 text-[1.05rem] leading-relaxed text-stone-900">{children}</div>
    </figure>
  );
}
