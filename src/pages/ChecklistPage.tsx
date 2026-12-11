import { Check, Copy, Printer, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatChecklistText, getChecklistMessage, groupChecklist, summarizeChecklist } from '../utils/securityLogic';

interface Props {
  doneIds: string[];
  onToggle: (id: string) => void;
  onReset: () => void;
}

export default function ChecklistPage({ doneIds, onToggle, onReset }: Props) {
  usePageTitle('Meu plano de segurança');
  const [copied, setCopied] = useState<'ok' | 'erro' | null>(null);

  const summary = summarizeChecklist(doneIds);
  const groups = groupChecklist();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(formatChecklistText(doneIds));
      setCopied('ok');
    } catch {
      setCopied('erro');
    }
    setTimeout(() => setCopied(null), 2500);
  };

  return (
    <>
      <PageHeader eyebrow="Meu plano de segurança" title="Quanto você já está protegido?">
        <p>Marque o que você já faz. O que faltar vira a sua lista de prioridades. Nada fica salvo: ao fechar a página, a lista volta ao início.</p>
      </PageHeader>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-10">
          {groups.map((group) => (
            <section key={group.group}>
              <h2 className="border-b border-stone-300 pb-2 text-2xl font-bold">{group.group}</h2>
              <ul className="mt-4 space-y-3">
                {group.items.map((item) => {
                  const checked = doneIds.includes(item.id);
                  return (
                    <li key={item.id}>
                      <label
                        className={`flex cursor-pointer gap-4 rounded-xl border-2 p-4 transition-colors ${
                          checked ? 'border-emerald-600 bg-emerald-50' : 'border-stone-300 bg-white hover:border-stone-500'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggle(item.id)}
                          className="peer sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-red-700 ${
                            checked ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-stone-500 bg-white'
                          }`}
                        >
                          {checked && <Check className="h-4 w-4" />}
                        </span>
                        <span>
                          <span className="block font-bold leading-snug">{item.title}</span>
                          <span className="mt-1 block text-[0.95rem] text-stone-700">{item.detail}</span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        <aside>
          <div className="sticky top-28 space-y-5 rounded-2xl border border-stone-300 bg-white p-6">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-stone-500">Sua proteção</p>
              <p className="mt-1 font-serif text-5xl font-bold text-red-700">{summary.percent}%</p>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-stone-200" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={summary.percent} aria-label="Proteção atual">
                <div className="h-full bg-emerald-700 transition-all" style={{ width: `${summary.percent}%` }} />
              </div>
              <p className="mt-3 text-[0.95rem] text-stone-700" aria-live="polite">{getChecklistMessage(summary.percent)}</p>
            </div>

            {summary.priorities.length > 0 && (
              <div>
                <h2 className="font-sans text-base font-bold">Faça primeiro</h2>
                <ol className="mt-2 list-decimal space-y-2 pl-5 text-[0.95rem] marker:font-bold marker:text-red-700">
                  {summary.priorities.map((item) => <li key={item.id}>{item.title}</li>)}
                </ol>
              </div>
            )}

            <div className="no-print flex flex-col gap-2">
              <button type="button" onClick={copy} className="inline-flex items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-2.5 font-bold text-white hover:bg-stone-700">
                <Copy className="h-4 w-4" aria-hidden="true" />
                {copied === 'ok' ? 'Copiado!' : copied === 'erro' ? 'Não foi possível copiar' : 'Copiar meu plano'}
              </button>
              <button type="button" onClick={() => window.print()} className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-400 px-4 py-2.5 font-bold hover:bg-stone-100">
                <Printer className="h-4 w-4" aria-hidden="true" />
                Imprimir
              </button>
              <button type="button" onClick={onReset} className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-stone-600 hover:text-red-800">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Limpar marcações
              </button>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
