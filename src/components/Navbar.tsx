import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { SITE_NAME } from '../config';

const links = [
  { to: '/', label: 'Início', end: true },
  { to: '/perigos', label: 'Perigos', end: false },
  { to: '/teste', label: 'Teste', end: false },
  { to: '/checklist', label: 'Checklist', end: false },
  { to: '/assistente', label: 'Assistente', end: false },
];

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-700 font-serif text-xl font-extrabold leading-none text-white"
      >
        !
      </span>
      <span className={`font-serif text-xl font-bold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>{SITE_NAME}</span>
    </span>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-2 text-[0.97rem] font-semibold transition-colors ${
      isActive ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-stone-200'
    }`;

  const emergencyClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-2 text-[0.97rem] font-bold transition-colors ${
      isActive ? 'bg-red-700 text-white' : 'text-red-800 hover:bg-red-100'
    }`;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-stone-300 bg-paper/95 backdrop-blur">
      <div className="bg-stone-900 text-stone-100">
        <p className="mx-auto max-w-6xl px-4 py-1.5 text-center text-[0.8rem] sm:text-sm">
          Caiu em um golpe? <strong className="font-semibold text-white">Ligue para o seu banco agora.</strong>{' '}
          <Link to="/emergencia" className="font-semibold underline underline-offset-2 hover:text-red-200">
            Veja o passo a passo
          </Link>
        </p>
      </div>

      <nav aria-label="Principal" className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5">
        <Link to="/" aria-label={`${SITE_NAME} — página inicial`}>
          <Brand />
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
          <NavLink to="/emergencia" className={emergencyClass}>
            Emergência
          </NavLink>
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-stone-800 hover:bg-stone-200 lg:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div id="menu-mobile" className="border-t border-stone-300 bg-paper px-4 pb-4 pt-2 lg:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
                {link.label}
              </NavLink>
            ))}
            <NavLink to="/emergencia" className={emergencyClass}>
              Emergência: caí em um golpe
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}
