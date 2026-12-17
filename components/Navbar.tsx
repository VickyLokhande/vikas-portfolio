'use client';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export default function Navbar({ name, links }: { name: string; links: { id: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
        <a href="#top" className="font-bold">{name}<span className="text-accent">.</span></a>
        <ul className="hidden gap-7 text-sm text-muted md:flex">
          {links.map((l) => <li key={l.id}><a href={`#${l.id}`} className="hover:text-primary">{l.label}</a></li>)}
        </ul>
        <button onClick={() => setOpen(!open)} aria-label="Menu" className="rounded-lg border border-line p-2 md:hidden">{open ? <X size={18} /> : <Menu size={18} />}</button>
      </nav>
      {open && (
        <ul className="border-t border-line bg-bg px-5 py-3 md:hidden">
          {links.map((l) => <li key={l.id}><a onClick={() => setOpen(false)} href={`#${l.id}`} className="block py-2 text-muted">{l.label}</a></li>)}
        </ul>
      )}
    </header>
  );
}
