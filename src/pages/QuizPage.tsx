import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import MessageCard from '../components/MessageCard';
import PageHeader from '../components/PageHeader';
import { QUIZ_SCENARIOS } from '../data/securityContent';
import { usePageTitle } from '../hooks/usePageTitle';
import { evaluateQuiz, getRecommendedThreats, isAnswerCorrect, type QuizAnswers } from '../utils/securityLogic';

export default function QuizPage() {
  usePageTitle('Teste: golpe ou legítimo?');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [finished, setFinished] = useState(false);

  const total = QUIZ_SCENARIOS.length;
  const scenario = QUIZ_SCENARIOS[index];
  const answer = answers[scenario.id];
  const answered = answer !== undefined;
  const correct = answered && isAnswerCorrect(scenario, answer);

  const restart = () => {
    setAnswers({});
    setIndex(0);
    setFinished(false);
  };

  if (finished) {
    const result = evaluateQuiz(answers);
    const recommended = getRecommendedThreats(result);
    return (
      <>
        <PageHeader eyebrow="Resultado" title={result.headline} />
        <div className="mx-auto max-w-3xl px-4 py-10">
          <p className="font-serif text-6xl font-bold text-red-700">
            {result.correct}<span className="text-3xl text-stone-500"> de {result.total}</span>
          </p>
          <p className="mt-4 text-lg text-stone-800">{result.message}</p>

          {result.wrong.length > 0 && (
            <section className="mt-10">
              <h2 className="text-2xl font-bold">O que escapou</h2>
              <ul className="mt-4 space-y-4">
                {result.wrong.map((item) => (
                  <li key={item.id} className="rounded-xl border border-stone-300 bg-white p-5">
                    <p className="text-sm font-bold uppercase tracking-wide text-stone-500">{item.channel} · {item.sender}</p>
                    <p className="mt-1 font-bold">{item.isScam ? 'Era golpe.' : 'Era legítimo.'}</p>
                    <p className="mt-1 text-stone-700">{item.explanation}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {recommended.length > 0 && (
            <section className="mt-10">
              <h2 className="text-2xl font-bold">Leia estes temas</h2>
              <ul className="mt-4 flex flex-wrap gap-3">
                {recommended.map((threat) => (
                  <li key={threat.slug}>
                    <Link to={`/perigos/${threat.slug}`} className="inline-block rounded-lg border border-stone-400 bg-white px-4 py-2 font-bold hover:bg-stone-100">
                      {threat.number}. {threat.title.split(':')[0]}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-10 flex flex-wrap gap-3">
            <button type="button" onClick={restart} className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-5 py-3 font-bold text-white hover:bg-stone-700">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Refazer o teste
            </button>
            <Link to="/checklist" className="inline-flex items-center gap-2 rounded-lg border border-stone-400 bg-white px-5 py-3 font-bold hover:bg-stone-100">
              Montar meu plano de segurança
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader eyebrow="Teste prático" title="Golpe ou legítimo?">
        <p>Leia cada mensagem como se tivesse acabado de recebê-la e decida. No final, você vê o que deixou passar.</p>
      </PageHeader>

      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="flex items-center justify-between text-sm font-bold text-stone-600">
          <p>Situação {index + 1} de {total}</p>
          <p>{Object.keys(answers).length} respondidas</p>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-300" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index + (answered ? 1 : 0)} aria-label="Progresso do teste">
          <div className="h-full bg-red-700 transition-all" style={{ width: `${((index + (answered ? 1 : 0)) / total) * 100}%` }} />
        </div>

        <div className="mt-8">
          <MessageCard channel={scenario.channel} sender={scenario.sender} context={scenario.context} label="Mensagem fictícia">
            <p>{scenario.body}</p>
          </MessageCard>
        </div>

        {!answered ? (
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => setAnswers({ ...answers, [scenario.id]: 'scam' })} className="rounded-xl border-2 border-red-700 bg-white px-5 py-4 text-lg font-bold text-red-800 hover:bg-red-50">
              É golpe
            </button>
            <button type="button" onClick={() => setAnswers({ ...answers, [scenario.id]: 'legit' })} className="rounded-xl border-2 border-emerald-700 bg-white px-5 py-4 text-lg font-bold text-emerald-800 hover:bg-emerald-50">
              Parece legítimo
            </button>
          </div>
        ) : (
          <div className="mt-6" aria-live="polite">
            <div className={`rounded-xl border-2 p-5 ${correct ? 'border-emerald-600 bg-emerald-50' : 'border-red-600 bg-red-50'}`}>
              <p className={`flex items-center gap-2 text-xl font-bold ${correct ? 'text-emerald-900' : 'text-red-900'}`}>
                {correct ? <Check className="h-6 w-6" aria-hidden="true" /> : <X className="h-6 w-6" aria-hidden="true" />}
                {correct ? 'Você acertou.' : 'Não foi dessa vez.'} {scenario.isScam ? 'Era golpe.' : 'Era legítimo.'}
              </p>
              <p className="mt-3 text-stone-900">{scenario.explanation}</p>
              <p className="mt-4 text-sm font-bold uppercase tracking-wide text-stone-600">O que entregava</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-stone-800">
                {scenario.signals.map((signal) => <li key={signal}>{signal}</li>)}
              </ul>
            </div>
            <div className="mt-5 flex justify-end">
              {index < total - 1 ? (
                <button type="button" onClick={() => setIndex(index + 1)} className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-5 py-3 font-bold text-white hover:bg-stone-700">
                  Próxima situação
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button type="button" onClick={() => setFinished(true)} className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-3 font-bold text-white hover:bg-red-800">
                  Ver meu resultado
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
