import { Check } from 'lucide-react';
import { useState } from 'react';
import type { ScamExample } from '../data/securityContent';
import MessageCard from './MessageCard';

interface Props {
  example: ScamExample;
  title?: string;
}

/** Mensagem de golpe com os sinais de alerta escondidos: a pessoa toca nos trechos para descobrir por que são suspeitos. */
export default function ScamAnatomy({ example, title = 'Encontre os sinais de alerta' }: Props) {
  const [found, setFound] = useState<string[]>([]);
  const total = example.flags.length;
  const allFound = found.length === total;

  const toggle = (flagId: string) =>
    setFound((current) => (current.includes(flagId) ? current.filter((id) => id !== flagId) : [...current, flagId]));

  return (
    <section aria-label={title} className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="text-sm font-semibold text-stone-600" aria-live="polite">
          {found.length} de {total} sinais encontrados
        </p>
      </div>
      <p className="text-sm text-stone-600">Toque nos trechos sublinhados da mensagem abaixo para ver por que são suspeitos.</p>

      <MessageCard channel={example.channel} sender={example.sender}>
        <p>
          {example.segments.map((segment, index) => {
            if (!segment.flag) {
              return <span key={index}>{segment.text}</span>;
            }
            const isFound = found.includes(segment.flag);
            return (
              <button
                key={index}
                type="button"
                onClick={() => toggle(segment.flag!)}
                aria-pressed={isFound}
                className={
                  isFound
                    ? 'rounded bg-red-100 px-1 font-semibold text-red-900 underline decoration-red-700 decoration-2 underline-offset-4'
                    : 'rounded bg-amber-100 px-1 underline decoration-amber-700 decoration-wavy decoration-1 underline-offset-4 hover:bg-amber-200'
                }
              >
                {segment.text}
              </button>
            );
          })}
        </p>
      </MessageCard>

      <ol className="space-y-2" aria-live="polite">
        {example.flags.map((flag, index) => {
          const isFound = found.includes(flag.id);
          return (
            <li
              key={flag.id}
              className={`rounded-lg border px-4 py-3 text-[0.97rem] ${
                isFound ? 'border-red-300 bg-red-50' : 'border-dashed border-stone-300 bg-stone-50 text-stone-500'
              }`}
            >
              {isFound ? (
                <>
                  <p className="flex items-start gap-2 font-bold text-red-900">
                    <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                    {flag.label}
                  </p>
                  <p className="mt-1 text-stone-800">{flag.why}</p>
                </>
              ) : (
                <p>Sinal {index + 1}: ainda escondido</p>
              )}
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setFound(allFound ? [] : example.flags.map((f) => f.id))}
          className="rounded-lg border border-stone-400 bg-white px-3 py-1.5 text-sm font-semibold hover:bg-stone-100"
        >
          {allFound ? 'Esconder de novo' : 'Mostrar todos os sinais'}
        </button>
        {allFound && <p className="text-sm font-semibold text-emerald-800">Agora você reconhece esse golpe.</p>}
      </div>
    </section>
  );
}
