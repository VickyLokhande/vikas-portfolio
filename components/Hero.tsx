'use client';
import { motion } from 'framer-motion';
import { Github, Linkedin, Download } from 'lucide-react';

export default function Hero({ p }: { p: any }) {
  const resume = p.resume ? (p.resume.includes('/storage/') ? `${p.resume}?download=Resume.pdf` : p.resume) : '';
  return (
    <section id="top" className="relative overflow-hidden" style={{ background: 'linear-gradient(160deg, color-mix(in srgb, var(--soft) 55%, var(--bg)), var(--bg) 70%)' }}>
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-soft opacity-70 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 left-10 h-24 w-24 rounded-full bg-accent opacity-40 blur-xl" />
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="relative mx-auto grid max-w-5xl items-center gap-10 px-5 pb-20 pt-32 md:grid-cols-[1fr_300px] md:pt-40">
        <div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Hello, I&apos;m {p.name}.</h1>
          <p className="mt-4 text-lg font-semibold text-primary">{p.title}</p>
          <p className="mt-5 max-w-xl leading-relaxed text-muted">{p.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {resume && <a href={resume} download className="btn inline-flex items-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-white shadow-lg"><Download size={16} /> Download Resume</a>}
            <a href="#projects" className="btn border border-line bg-bg px-5 py-3 text-sm font-semibold hover:border-primary">View Projects</a>
            <a href="#contact" className="btn border-b-4 border-accent bg-bg px-5 py-3 text-sm font-semibold">Contact Me</a>
          </div>
          <div className="mt-6 flex gap-4 text-muted">
            {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="hover:text-primary"><Github /></a>}
            {p.linkedin && <a href={p.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-primary"><Linkedin /></a>}
          </div>
        </div>
        <div className="relative mx-auto w-56 md:w-full">
          <div className="absolute -inset-3 rotate-3 rounded-3xl bg-primary opacity-15" />
          <div className="absolute -bottom-3 -right-3 h-16 w-16 rounded-2xl bg-accent" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {p.photo && <img src={p.photo} alt={p.name} className="relative aspect-[4/5] w-full rounded-3xl border-4 border-white object-cover shadow-xl" />}
        </div>
      </motion.div>
    </section>
  );
}
