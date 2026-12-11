import { Link } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle';

export default function NotFoundPage() {
  usePageTitle('Página não encontrada');
  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="text-sm font-bold uppercase tracking-[0.14em] text-red-700">Erro 404</p>
      <h1 className="mt-3 text-4xl font-bold">Esta página não existe</h1>
      <p className="mt-4 text-lg text-stone-700">
        O endereço pode ter sido digitado errado. Aliás, conferir o endereço antes de entrar em um site é um ótimo hábito de
        segurança.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="rounded-lg bg-stone-900 px-5 py-3 font-bold text-white hover:bg-stone-700">
          Voltar ao início
        </Link>
        <Link to="/perigos" className="rounded-lg border border-stone-400 bg-white px-5 py-3 font-bold hover:bg-stone-100">
          Ver os perigos
        </Link>
      </div>
    </section>
  );
}
