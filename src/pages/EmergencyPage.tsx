import { ExternalLink, Phone } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { EMERGENCY_SITUATIONS, HELP_CHANNELS, type EmergencyId } from '../data/securityContent';
import { usePageTitle } from '../hooks/usePageTitle';

export default function EmergencyPage() {
  usePageTitle('Caí em um golpe: o que fazer agora');
  const [params, setParams] = useSearchParams();

  const requested = params.get('situacao');
  const selected = EMERGENCY_SITUATIONS.find((s) => s.id === requested) ?? EMERGENCY_SITUATIONS[0];

  const select = (id: EmergencyId) => setParams({ situacao: id }, { replace: true });

  return (
    <>
      <PageHeader eyebrow="Emergência digital" title="Caí em um golpe. E agora?">
        <p>Respire: isso acontece com pessoas de todas as idades, e agir rápido ajuda muito. Escolha o que aconteceu e siga os passos na ordem.</p>
      </PageHeader>

      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col gap-3 rounded-xl border border-red-300 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold text-red-950">Alguém está em perigo imediato ou sendo ameaçado? Não perca tempo com este site:</p>
          <a href="tel:190" className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-lg font-bold text-white hover:bg-red-800">
            <Phone className="h-5 w-5" aria-hidden="true" />
            Ligar 190
          </a>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[19rem_1fr]">
          <div>
            <h2 className="text-lg font-bold">O que aconteceu?</h2>
            <div className="mt-3 flex flex-col gap-2" role="group" aria-label="Escolha a situação">
              {EMERGENCY_SITUATIONS.map((situation) => {
                const active = situation.id === selected.id;
                return (
                  <button
                    key={situation.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => select(situation.id)}
                    className={`rounded-xl border-2 p-4 text-left transition-colors ${
                      active ? 'border-red-700 bg-white shadow-sm' : 'border-stone-300 bg-white hover:border-stone-500'
                    }`}
                  >
                    <span className="block font-bold leading-snug">{situation.title}</span>
                    <span className="mt-1 block text-sm text-stone-600">{situation.short}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <article aria-live="polite" key={selected.id} className="min-w-0">
            <h2 className="text-2xl font-bold sm:text-3xl">{selected.title}</h2>

            <section className="mt-6 rounded-2xl border-2 border-red-700 bg-white p-6">
              <h3 className="text-xl font-bold text-red-800">Faça agora (primeiros minutos)</h3>
              <ol className="mt-4 space-y-4">
                {selected.now.map((step, i) => (
                  <li key={step} className="flex gap-4">
                    <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-700 font-bold text-white">{i + 1}</span>
                    <p className="pt-0.5 text-[1.05rem]">{step}</p>
                  </li>
                ))}
              </ol>
            </section>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <section className="rounded-2xl border border-stone-300 bg-white p-6">
                <h3 className="text-xl font-bold">Nas próximas horas</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-stone-500">
                  {selected.next.map((step) => <li key={step}>{step}</li>)}
                </ul>
              </section>
              <section className="rounded-2xl border border-stone-300 bg-white p-6">
                <h3 className="text-xl font-bold">Guarde as provas</h3>
                <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-stone-500">
                  {selected.evidence.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </section>
            </div>

            {selected.warning && (
              <p className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
                <strong>Importante:</strong> {selected.warning}
              </p>
            )}
          </article>
        </div>

        <section className="mt-16" aria-labelledby="canais">
          <h2 id="canais" className="text-3xl font-bold">Onde pedir ajuda e denunciar</h2>
          <p className="mt-2 max-w-2xl text-stone-700">Use sempre os canais oficiais. Desconfie de quem oferece “resolver” seu caso cobrando antes.</p>
          <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {HELP_CHANNELS.map((channel) => (
              <li key={channel.id} className="flex flex-col rounded-xl border border-stone-300 bg-white p-5">
                <h3 className="text-lg font-bold leading-snug">{channel.name}</h3>
                <p className="mt-2 flex-1 text-[0.95rem] text-stone-700">{channel.what}</p>
                {channel.phone && (
                  <a href={`tel:${channel.phone}`} className="mt-3 inline-flex w-fit items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 font-bold text-white hover:bg-stone-700">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Ligar {channel.phone}
                  </a>
                )}
                {channel.href && (
                  <a href={channel.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex w-fit items-center gap-1.5 font-bold text-red-800 underline underline-offset-4 hover:text-red-900">
                    {channel.linkLabel}
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">(abre em nova aba)</span>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
