import { ArrowLeft, ArrowRight, Check, TriangleAlert } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import ScamAnatomy from '../components/ScamAnatomy';
import { EMERGENCY_SITUATIONS, THREATS } from '../data/securityContent';
import { usePageTitle } from '../hooks/usePageTitle';
import { getAdjacentThreats, getThreat } from '../utils/securityLogic';
import NotFoundPage from './NotFoundPage';

export default function ThreatDetailPage() {
  const { slug } = useParams();
  const threat = getThreat(slug);
  usePageTitle(threat?.title);

  if (!threat) {
    return <NotFoundPage />;
  }

  const { prev, next } = getAdjacentThreats(threat.slug);
  const emergency = threat.emergencyId ? EMERGENCY_SITUATIONS.find((e) => e.id === threat.emergencyId) : undefined;

  return (
    <>
      <header className="border-b border-stone-300 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <nav aria-label="Você está em" className="text-sm text-stone-600">
            <Link to="/perigos" className="font-semibold text-red-800 hover:underline">Perigos</Link>
            <span aria-hidden="true"> / </span>
            <span>{threat.category}</span>
          </nav>
          <p className="mt-4 font-serif text-5xl font-bold text-red-700">{threat.number}</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">{threat.title}</h1>
          <p className="mt-4 max-w-2xl text-xl text-stone-700">{threat.tagline}</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-12 lg:grid-cols-[1fr_16rem]">
        <article className="min-w-0 space-y-12">
          <section>
            <h2 className="text-2xl font-bold sm:text-3xl">O que é</h2>
            <p className="mt-3 max-w-3xl text-lg leading-relaxed text-stone-800">{threat.summary}</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold sm:text-3xl">Como o golpe acontece</h2>
            <ol className="mt-5 space-y-4">
              {threat.howItWorks.map((step, i) => (
                <li key={step} className="flex gap-4">
                  <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-900 font-bold text-white">{i + 1}</span>
                  <p className="pt-0.5 text-[1.05rem]">{step}</p>
                </li>
              ))}
            </ol>
          </section>

          {threat.example && <ScamAnatomy example={threat.example} />}

          <section className="rounded-2xl border border-red-300 bg-red-50 p-6">
            <h2 className="flex items-center gap-2 text-2xl font-bold text-red-900">
              <TriangleAlert className="h-6 w-6" aria-hidden="true" />
              Sinais de alerta
            </h2>
            <ul className="mt-4 space-y-2.5">
              {threat.warningSigns.map((sign) => (
                <li key={sign} className="flex gap-3 text-red-950">
                  <span aria-hidden="true" className="mt-0.5 font-bold text-red-700">✕</span>
                  <span>{sign}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-emerald-300 bg-emerald-50 p-6">
            <h2 className="text-2xl font-bold text-emerald-900">Como se proteger</h2>
            <ul className="mt-4 space-y-2.5">
              {threat.protect.map((item) => (
                <li key={item} className="flex gap-3 text-emerald-950">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-amber-300 bg-amber-50 p-6">
            <h2 className="text-2xl font-bold text-amber-950">E se já aconteceu comigo?</h2>
            <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-amber-950 marker:font-bold">
              {threat.ifHappened.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap gap-3">
              {emergency && (
                <Link to={`/emergencia?situacao=${emergency.id}`} className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 font-bold text-white hover:bg-red-800">
                  Ver o passo a passo completo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
              {!emergency && (
                <Link to="/emergencia" className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2.5 font-bold text-white hover:bg-red-800">
                  Ver canais de ajuda e denúncia
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </section>

          <section className="rounded-2xl bg-stone-900 p-6 text-white">
            <h2 className="text-2xl font-bold">Ficou com dúvida?</h2>
            <p className="mt-2 text-stone-300">Pergunte ao assistente, em linguagem simples.</p>
            <Link
              to={`/assistente?q=${encodeURIComponent(threat.assistantQuestion)}`}
              className="mt-4 inline-block rounded-lg bg-white px-4 py-2.5 font-bold text-ink hover:bg-stone-200"
            >
              “{threat.assistantQuestion}”
            </Link>
          </section>

          <nav aria-label="Outros temas" className="grid gap-4 border-t border-stone-300 pt-8 sm:grid-cols-2">
            {prev ? (
              <Link to={`/perigos/${prev.slug}`} className="group rounded-xl border border-stone-300 bg-white p-4 hover:border-stone-800">
                <span className="flex items-center gap-1 text-sm font-bold text-stone-500"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Anterior</span>
                <span className="mt-1 block font-bold group-hover:underline">{prev.title}</span>
              </Link>
            ) : <span />}
            {next && (
              <Link to={`/perigos/${next.slug}`} className="group rounded-xl border border-stone-300 bg-white p-4 text-right hover:border-stone-800">
                <span className="flex items-center justify-end gap-1 text-sm font-bold text-stone-500">Próximo <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
                <span className="mt-1 block font-bold group-hover:underline">{next.title}</span>
              </Link>
            )}
          </nav>
        </article>

        <aside className="hidden lg:block">
          <nav aria-label="Todos os perigos" className="sticky top-28">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Todos os perigos</p>
            <ul className="mt-3 space-y-1 border-l border-stone-300">
              {THREATS.map((t) => (
                <li key={t.slug}>
                  <Link
                    to={`/perigos/${t.slug}`}
                    aria-current={t.slug === threat.slug ? 'page' : undefined}
                    className={`-ml-px block border-l-2 py-1.5 pl-3 text-[0.93rem] leading-snug ${
                      t.slug === threat.slug ? 'border-red-700 font-bold text-ink' : 'border-transparent text-stone-600 hover:border-stone-500 hover:text-ink'
                    }`}
                  >
                    {t.number}. {t.title.split(':')[0]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </>
  );
}
