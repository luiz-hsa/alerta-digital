import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ScamAnatomy from '../components/ScamAnatomy';
import { GOLDEN_RULES, THREATS } from '../data/securityContent';
import { usePageTitle } from '../hooks/usePageTitle';

export default function HomePage() {
  usePageTitle();
  const heroExample = THREATS[0].example!;

  return (
    <>
      {/* Abertura */}
      <section className="border-b border-stone-300 bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-red-700">Segurança na internet para todo mundo</p>
            <h1 className="mt-4 text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-[3.4rem]">
              Golpistas não escolhem vítimas. Escolhem quem está desprevenido.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-stone-700">
              Phishing, Pix falso, conta clonada, aplicativo malicioso: os golpes mudam de história, mas seguem sempre o mesmo
              padrão. Aprenda a reconhecê-lo e saiba exatamente o que fazer se já caiu.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/teste" className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-5 py-3 font-bold text-white hover:bg-stone-700">
                Teste: golpe ou legítimo?
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/emergencia" className="inline-flex items-center gap-2 rounded-lg border-2 border-red-700 px-5 py-3 font-bold text-red-800 hover:bg-red-50">
                Caí em um golpe
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-300 bg-paper p-5">
            <ScamAnatomy example={heroExample} title="Um golpe real, desmontado" />
          </div>
        </div>
      </section>

      {/* Regras de ouro */}
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold sm:text-4xl">Cinco regras que barram a maioria dos golpes</h2>
          <p className="mt-3 text-lg text-stone-700">Decore estas cinco. Elas valem para SMS, e-mail, WhatsApp, ligação e redes sociais.</p>
        </div>
        <ol className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-stone-300 bg-stone-300 sm:grid-cols-2 lg:grid-cols-5">
          {GOLDEN_RULES.map((rule) => (
            <li key={rule.number} className="bg-white p-5">
              <span className="font-serif text-4xl font-bold text-red-700">{rule.number}</span>
              <h3 className="mt-2 text-lg font-bold leading-snug">{rule.title}</h3>
              <p className="mt-2 text-[0.95rem] text-stone-700">{rule.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Os 8 perigos */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold sm:text-4xl">Os 8 perigos mais comuns</h2>
            <p className="mt-3 text-lg text-stone-700">Cada tema explica como o golpe funciona, quais são os sinais e como se proteger.</p>
          </div>
          <Link to="/perigos" className="font-bold text-red-800 underline underline-offset-4 hover:text-red-900">
            Ver todos com dicas rápidas
          </Link>
        </div>
        <ul className="mt-8 divide-y divide-stone-300 border-y border-stone-300">
          {THREATS.map((threat) => (
            <li key={threat.slug}>
              <Link to={`/perigos/${threat.slug}`} className="group grid grid-cols-[3rem_1fr_auto] items-center gap-3 py-5 hover:bg-white sm:grid-cols-[4rem_1fr_auto] sm:px-3">
                <span className="font-serif text-2xl font-bold text-stone-400 group-hover:text-red-700 sm:text-3xl">{threat.number}</span>
                <span>
                  <span className="block text-xl font-bold leading-snug">{threat.title}</span>
                  <span className="mt-0.5 block text-[0.97rem] text-stone-600">{threat.tagline}</span>
                </span>
                <ArrowRight className="h-5 w-5 text-stone-400 transition-transform group-hover:translate-x-1 group-hover:text-red-700" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Emergência */}
      <section className="mx-auto mt-20 max-w-6xl px-4">
        <div className="rounded-2xl bg-stone-900 p-8 text-white sm:p-12">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-red-300">Já caiu? Cada minuto conta</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold sm:text-4xl">Nos primeiros minutos, três ações fazem toda a diferença</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-3">
            {[
              ['Ligue para o banco', 'Pelo número oficial do cartão ou do aplicativo. Peça bloqueio e contestação do Pix (MED).'],
              ['Guarde as provas', 'Prints das conversas, comprovantes, números e links. Não apague nada.'],
              ['Registre o boletim', 'Na delegacia eletrônica do seu estado. Ele ajuda na contestação e na investigação.'],
            ].map(([title, text], i) => (
              <li key={title} className="border-t border-stone-600 pt-4">
                <span className="font-serif text-3xl font-bold text-red-400">{i + 1}</span>
                <h3 className="mt-1 text-xl font-bold">{title}</h3>
                <p className="mt-2 text-stone-300">{text}</p>
              </li>
            ))}
          </ol>
          <Link to="/emergencia" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-3 font-bold text-white hover:bg-red-600">
            Ver o passo a passo para o meu caso
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Ferramentas */}
      <section className="mx-auto mt-20 grid max-w-6xl gap-6 px-4 md:grid-cols-3">
        {[
          { to: '/teste', title: 'Teste: golpe ou legítimo?', text: 'Oito mensagens reais da vida digital. Você consegue separar as armadilhas das mensagens verdadeiras?', cta: 'Fazer o teste' },
          { to: '/checklist', title: 'Meu plano de segurança', text: 'Marque o que você já faz e receba as três prioridades para fechar as brechas mais perigosas.', cta: 'Montar meu plano' },
          { to: '/assistente', title: 'Assistente de dúvidas', text: 'Pergunte em linguagem simples: “isso é golpe?”, “como ativo a verificação em duas etapas?”.', cta: 'Conversar agora' },
        ].map((card) => (
          <Link key={card.to} to={card.to} className="group flex flex-col rounded-2xl border border-stone-300 bg-white p-6 transition-colors hover:border-stone-700">
            <h3 className="text-xl font-bold">{card.title}</h3>
            <p className="mt-2 flex-1 text-stone-700">{card.text}</p>
            <span className="mt-5 inline-flex items-center gap-2 font-bold text-red-800 group-hover:underline">
              {card.cta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </section>
    </>
  );
}
