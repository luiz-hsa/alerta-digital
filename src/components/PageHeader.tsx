import type { ReactNode } from 'react';

interface Props {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}

export default function PageHeader({ eyebrow, title, children }: Props) {
  return (
    <header className="border-b border-stone-300 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-red-700">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">{title}</h1>
        {children && <div className="mt-4 max-w-2xl text-lg text-stone-700">{children}</div>}
      </div>
    </header>
  );
}
