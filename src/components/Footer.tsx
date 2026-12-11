import { Link } from 'react-router-dom';
import { SITE_NAME } from '../config';
import { THREATS } from '../data/securityContent';
import { Brand } from './Navbar';

export default function Footer() {
  return (
    <footer className="no-print mt-20 bg-stone-900 text-stone-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Brand light />
          <p className="mt-4 max-w-sm text-[0.97rem] text-stone-400">
            Portal educativo para reconhecer golpes e perigos da internet antes de cair neles — e saber o que fazer se já
            caiu.
          </p>
        </div>

        <nav aria-label="Rodapé: temas">
          <h2 className="font-sans text-sm font-bold uppercase tracking-wider text-stone-100">Perigos</h2>
          <ul className="mt-3 space-y-1.5 text-[0.97rem]">
            {THREATS.slice(0, 5).map((threat) => (
              <li key={threat.slug}>
                <Link to={`/perigos/${threat.slug}`} className="hover:text-white hover:underline">
                  {threat.title.split(':')[0]}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/perigos" className="font-semibold text-white hover:underline">
                Ver os 8 perigos
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Rodapé: ferramentas">
          <h2 className="font-sans text-sm font-bold uppercase tracking-wider text-stone-100">Ferramentas</h2>
          <ul className="mt-3 space-y-1.5 text-[0.97rem]">
            <li><Link to="/emergencia" className="hover:text-white hover:underline">Caí em um golpe</Link></li>
            <li><Link to="/teste" className="hover:text-white hover:underline">Teste: golpe ou legítimo?</Link></li>
            <li><Link to="/checklist" className="hover:text-white hover:underline">Meu plano de segurança</Link></li>
            <li><Link to="/assistente" className="hover:text-white hover:underline">Assistente de dúvidas</Link></li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-stone-700">
        <div className="mx-auto max-w-6xl space-y-2 px-4 py-6 text-sm text-stone-400">
          <p>
            <strong className="text-stone-200">Conteúdo educativo.</strong> Não substitui a orientação do seu banco, da
            polícia ou de um advogado. Em risco imediato, ligue 190. Os exemplos de golpes usam nomes e endereços fictícios.
          </p>
          <p>
            <strong className="text-stone-200">Privacidade:</strong> este site não pede cadastro nem guarda suas respostas do
            teste e do checklist. As perguntas feitas ao assistente são enviadas a um serviço de inteligência artificial (Groq)
            apenas para gerar a resposta. Nunca digite senhas, códigos ou dados pessoais no chat.
          </p>
          <p className="pt-2 text-stone-500">© {new Date().getFullYear()} {SITE_NAME}</p>
        </div>
      </div>
    </footer>
  );
}
