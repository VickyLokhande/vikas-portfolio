'use client';
import { useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { uploadFile } from '../lib/supabase';

export type F = { key: string; label: string; type?: 'text' | 'area' | 'tags' | 'image' | 'select' | 'check' | 'color'; options?: string[]; folder?: string; show?: (v: any) => boolean };

export const input = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500';
export const btn = 'rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60';
export const btn2 = 'rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold hover:border-blue-500 disabled:opacity-40';

export function Fields({ fields, value, onChange }: { fields: F[]; value: any; onChange: (v: any) => void }) {
  const [err, setErr] = useState('');
  const set = (k: string, v: any) => onChange({ ...value, [k]: v });
  async function pick(f: F, file?: File) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'].includes(file.type) || file.size === 0 || file.size > 5 * 1024 * 1024) {
      return setErr('Choose a supported image under 5 MB.');
    }
    try { setErr(''); const url = await uploadFile(file, f.folder || 'projects'); set(f.key, url); } catch (e: any) { setErr(e.message); }
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {fields.filter((f) => !f.show || f.show(value)).map((f) => {
        const wide = f.type === 'area' || f.type === 'image' || f.type === 'tags';
        return (
          <label key={f.key} className={`block text-sm font-medium ${wide ? 'sm:col-span-2' : ''}`}>
            {f.label}
            {f.type === 'area' ? <textarea rows={4} value={value[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} className={`${input} mt-1`} />
              : f.type === 'tags' ? <input key={value.id} defaultValue={(value[f.key] || []).join(', ')} placeholder="Python, SQL, Power BI" onBlur={(e) => set(f.key, e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} className={`${input} mt-1`} />
              : f.type === 'select' ? <select value={value[f.key]} onChange={(e) => set(f.key, e.target.value)} className={`${input} mt-1`}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
              : f.type === 'check' ? <input type="checkbox" checked={!!value[f.key]} onChange={(e) => set(f.key, e.target.checked)} className="ml-3 h-4 w-4 align-middle" />
              : f.type === 'color' ? <input type="color" value={value[f.key]} onChange={(e) => set(f.key, e.target.value)} className="mt-1 block h-10 w-full cursor-pointer rounded-lg border border-slate-200" />
              : f.type === 'image' ? (
                <div className="mt-1 flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {value[f.key] && <img src={value[f.key]} alt="" className="h-16 w-16 rounded-lg object-cover" />}
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={(e) => pick(f, e.target.files?.[0])} className="text-sm" />
                  {value[f.key] && f.folder !== 'profile' && <button type="button" onClick={() => set(f.key, '')} className={btn2}>Remove</button>}
                </div>
              ) : <input value={value[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} className={`${input} mt-1`} />}
          </label>
        );
      })}
      {err && <p className="text-sm text-red-600 sm:col-span-2">{err}</p>}
    </div>
  );
}

export function ListEditor({ items, onChange, fields, blank, addLabel, locked }: { items: any[]; onChange: (v: any[]) => void; fields: F[]; blank: any; addLabel: string; locked?: (it: any) => boolean }) {
  const move = (i: number, d: number) => { const a = [...items]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; onChange(a); };
  return (
    <div className="space-y-4">
      {items.map((it, i) => (
        <div key={it.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <Fields fields={fields} value={it} onChange={(v) => onChange(items.map((x, k) => (k === i ? v : x)))} />
          <div className="mt-3 flex gap-2">
            <button type="button" aria-label="Move up" onClick={() => move(i, -1)} disabled={i === 0} className={btn2}><ArrowUp size={16} /></button>
            <button type="button" aria-label="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1} className={btn2}><ArrowDown size={16} /></button>
            {!(locked && locked(it)) && (
              <button type="button" onClick={() => { if (confirm('Delete this item?')) onChange(items.filter((_, k) => k !== i)); }} className={`${btn2} ml-auto text-red-600`}><Trash2 size={16} /></button>
            )}
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, { ...blank, id: crypto.randomUUID() }])} className={`${btn} inline-flex items-center gap-2`}><Plus size={16} /> {addLabel}</button>
    </div>
  );
}
