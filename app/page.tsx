import { Mail, Phone, MapPin, Github, Linkedin, ExternalLink, GraduationCap, Briefcase, Award } from 'lucide-react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import ContactForm from '../components/ContactForm';
import ContentRevalidator from '../components/ContentRevalidator';
import { loadContent } from '../lib/supabase';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const SHADOWS: any = { none: 'none', soft: '0 6px 24px rgba(38,53,74,.08)', strong: '0 14px 40px rgba(38,53,74,.2)' };
const GAPS: any = { compact: '3rem', normal: '5rem', spacious: '7.5rem' };
const SIZES: any = { small: '15px', medium: '16px', large: '18px' };
const BTN: any = { rounded: '10px', pill: '999px', square: '2px' };
const FONTS: any = { sans: 'var(--font-manrope), system-ui, sans-serif', serif: 'Georgia, "Times New Roman", serif', mono: 'ui-monospace, Menlo, monospace' };

function Tags({ items }: { items: string[] }) {
  return <div className="flex flex-wrap gap-2">{(items || []).map((t) => <span key={t} className="chip">{t}</span>)}</div>;
}

function Body({ s, c }: { s: any; c: any }) {
  const p = c.profile;
  if (s.type === 'about') return <p className="max-w-3xl whitespace-pre-line leading-relaxed text-muted">{p.about}</p>;
  if (s.type === 'custom') return <p className="max-w-3xl whitespace-pre-line leading-relaxed text-muted">{s.body}</p>;
  if (s.type === 'skills') {
    const cats = Array.from(new Set(c.skills.map((k: any) => k.category)));
    return (
      <div className="grid gap-5 md:grid-cols-3">
        {cats.map((cat: any) => (
          <div key={cat} className="card p-6">
            <h3 className="mb-4 font-semibold">{cat}</h3>
            <Tags items={c.skills.filter((k: any) => k.category === cat).map((k: any) => k.name)} />
          </div>
        ))}
      </div>
    );
  }
  if (s.type === 'projects') {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        {c.projects.map((pr: any) => (
          <article key={pr.id} className="card flex flex-col overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {pr.image && <img src={pr.image} alt={pr.title} className="h-44 w-full object-cover" />}
            <div className="flex flex-1 flex-col p-6">
              <h3 className="text-lg font-semibold">{pr.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{pr.description}</p>
              <div className="mt-4"><Tags items={pr.tech} /></div>
              {(pr.github || pr.live) && (
                <div className="mt-5 flex gap-3 text-sm font-semibold">
                  {pr.github && <a href={pr.github} target="_blank" rel="noopener noreferrer" className="btn inline-flex items-center gap-2 border border-line px-4 py-2 hover:border-primary"><Github size={16} /> GitHub</a>}
                  {pr.live && <a href={pr.live} target="_blank" rel="noopener noreferrer" className="btn inline-flex items-center gap-2 bg-primary px-4 py-2 text-white"><ExternalLink size={16} /> Live</a>}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    );
  }
  if (s.type === 'education' || s.type === 'experience') {
    const list = c[s.type];
    return (
      <div className="grid gap-5 md:grid-cols-2">
        {list.map((e: any) => {
          const Icon = s.type === 'education' ? GraduationCap : e.kind === 'Certification' ? Award : Briefcase;
          return (
            <div key={e.id} className="card flex gap-4 p-6">
              <Icon className="mt-1 shrink-0 text-primary" />
              <div>
                <h3 className="font-semibold">{e.title}</h3>
                <p className="text-sm text-muted">{e.place}</p>
                {e.period && <p className="mt-1 text-sm text-muted">{e.period}</p>}
                {e.details && <p className="mt-2 text-sm leading-relaxed text-muted">{e.details}</p>}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  if (s.type === 'contact') {
    const rows = [
      [Mail, p.email, `mailto:${p.email}`], [Phone, p.phone, `tel:${p.phone}`], [MapPin, p.location, ''],
      [Github, p.github && 'GitHub', p.github], [Linkedin, p.linkedin && 'LinkedIn', p.linkedin],
    ].filter((r: any) => r[1]);
    return (
      <div className="grid gap-8 md:grid-cols-[320px_1fr]">
        <ul className="space-y-4 text-sm">
          {rows.map(([Icon, text, href]: any) => (
            <li key={text} className="flex items-center gap-3"><Icon size={18} className="text-primary" />
              {href ? <a href={href} className="hover:text-primary" {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{text}</a> : text}
            </li>
          ))}
        </ul>
        <ContactForm />
      </div>
    );
  }
  return null;
}

export default async function Home() {
  const c = await loadContent();
  const t = c.theme;
  const visible = c.sections.filter((s: any) => s.visible);
  const style: any = {
    '--primary': t.primary, '--soft': t.secondary, '--accent': t.accent, '--bg': t.bg, '--ink': t.text,
    '--radius': `${t.radius}px`, '--btn': BTN[t.button], '--shadow': SHADOWS[t.shadow], '--gap': GAPS[t.spacing],
    '--font': FONTS[t.font], fontFamily: FONTS[t.font], fontSize: SIZES[t.size], background: t.bg, color: t.text,
  };
  return (
    <div style={style}>
      <ContentRevalidator />
      <Navbar name={c.profile.name} links={visible.map((s: any) => ({ id: s.id, label: s.label }))} />
      <main>
        <Hero p={c.profile} />
        {visible.map((s: any, i: number) => (
          <section key={s.id} id={s.id} className={`sec ${i % 2 === 0 ? '' : 'band'}`}>
            <div className="mx-auto max-w-5xl px-5">
              <h2 className="text-2xl font-bold sm:text-3xl">{s.heading}</h2>
              <div className="mb-3 mt-3 h-1 w-12 rounded bg-accent" />
              {s.description && <p className="mb-8 max-w-2xl text-muted">{s.description}</p>}
              <div className={s.description ? '' : 'mt-6'}><Body s={s} c={c} /></div>
            </div>
          </section>
        ))}
      </main>
      <footer className="border-t border-line py-8 text-center text-sm text-muted">© {new Date().getFullYear()} {c.profile.name}</footer>
    </div>
  );
}
