import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { QUICK_TIPS, THREATS } from '../data/securityContent';
import { usePageTitle } from '../hooks/usePageTitle';

export default function ThreatsPage() {
  usePageTitle('Os 8 perigos da internet');
  const [filter, setFilter] = useState<string>('todas');

  const tips = filter === 'todas' ? QUICK_TIPS : QUICK_TIPS.filter((tip) => tip.threatSlug === filter);

  return (
    <>
      <PageHeader eyebrow="Conheça o inimigo" title="Os 8 perigos mais comuns da internet">
        <p>Escolha um tema para entender como o golpe funciona, quais são os sinais de alerta, como se proteger e o que fazer se já aconteceu.</p>
      </PageHeader>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <ul className="grid gap-5 md:grid-cols-2">
          {THREATS.map((threat) => (
            <li key={threat.slug}>
              <Link to={`/perigos/${threat.slug}`} className="group flex h-full flex-col rounded-2xl border border-stone-300 bg-white p-6 transition-colors hover:border-stone-800">
                <div className="flex items-baseline justify-between">
                  <span className="font-serif text-3xl font-bold text-red-700">{threat.number}</span>
                  <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-stone-600">{threat.category}</span>
                </div>
                <h2 className="mt-3 text-2xl font-bold leading-snug">{threat.title}</h2>
                <p className="mt-2 flex-1 text-stone-700">{threat.tagline}</p>
                <span className="mt-4 inline-flex items-center gap-2 font-bold text-red-800 group-hover:underline">
                  Ler o guia completo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-4">
        <h2 className="text-3xl font-bold">Dicas rápidas</h2>
        <p className="mt-2 text-stone-700">Filtre por tema e leve uma dica para o dia a dia.</p>

        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filtrar dicas por tema">
          {[{ slug: 'todas', label: 'Todas' }, ...THREATS.map((t) => ({ slug: t.slug, label: t.category }))].map((option) => (
            <button
              key={option.slug}
              type="button"
              aria-pressed={filter === option.slug}
              onClick={() => setFilter(option.slug)}
              className={`rounded-full border px-4 py-1.5 text-sm font-bold ${
                filter === option.slug ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-400 bg-white text-stone-800 hover:bg-stone-100'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {tips.map((tip) => {
            const threat = THREATS.find((t) => t.slug === tip.threatSlug);
            return (
              <li key={tip.id} className="rounded-xl border-l-4 border-red-700 bg-white p-5 shadow-sm">
                <p className="text-stone-900">{tip.tip}</p>
                {threat && (
                  <Link to={`/perigos/${threat.slug}`} className="mt-2 inline-block text-sm font-bold text-red-800 hover:underline">
                    Tema: {threat.category}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
