'use client';
import { useEffect, useState } from 'react';
import { LayoutDashboard, User, Palette, ListOrdered, FileText, FolderKanban, Wrench, GraduationCap, Briefcase, Mail, LogOut } from 'lucide-react';
import { supabase, loadContent, uploadFile, removeFile } from '../../lib/supabase';
import { themes } from '../../lib/defaults';
import { Fields, ListEditor, btn, btn2, input, F } from '../../components/AdminFields';

const ADMIN_AUTH_UUID = 'c34c3691-843d-46a8-9a5d-b110d77b2376';
const TABS: [string, any][] = [
  ['Dashboard', LayoutDashboard], ['Profile Settings', User], ['Website Appearance', Palette], ['Section Management', ListOrdered],
  ['Resume Management', FileText], ['Projects', FolderKanban], ['Skills', Wrench], ['Education', GraduationCap], ['Experience', Briefcase], ['Contact Messages', Mail],
];
const EDITABLE = ['Profile Settings', 'Website Appearance', 'Section Management', 'Projects', 'Skills', 'Education', 'Experience'];

const profileFields: F[] = [
  { key: 'photo', label: 'Profile photo', type: 'image', folder: 'profile' },
  { key: 'name', label: 'Name' }, { key: 'title', label: 'Professional title' },
  { key: 'intro', label: 'Introduction (home page)', type: 'area' }, { key: 'about', label: 'About Me text', type: 'area' },
  { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone number' }, { key: 'location', label: 'Location' },
  { key: 'github', label: 'GitHub link' }, { key: 'linkedin', label: 'LinkedIn link' },
];
const themeFields: F[] = [
  { key: 'primary', label: 'Primary color', type: 'color' }, { key: 'secondary', label: 'Secondary color', type: 'color' },
  { key: 'accent', label: 'Accent color', type: 'color' }, { key: 'bg', label: 'Background color', type: 'color' }, { key: 'text', label: 'Text color', type: 'color' },
  { key: 'font', label: 'Font family', type: 'select', options: ['sans', 'serif', 'mono'] }, { key: 'size', label: 'Font size', type: 'select', options: ['small', 'medium', 'large'] },
  { key: 'button', label: 'Button style', type: 'select', options: ['rounded', 'pill', 'square'] }, { key: 'radius', label: 'Card corner radius (px)', type: 'select', options: ['0', '8', '16', '24'] },
  { key: 'shadow', label: 'Card shadow', type: 'select', options: ['none', 'soft', 'strong'] }, { key: 'spacing', label: 'Section spacing', type: 'select', options: ['compact', 'normal', 'spacious'] },
];
const sectionFields: F[] = [
  { key: 'label', label: 'Menu name' }, { key: 'heading', label: 'Heading' }, { key: 'description', label: 'Description', type: 'area' },
  { key: 'body', label: 'Section text', type: 'area', show: (v) => v.type === 'custom' }, { key: 'visible', label: 'Show on website', type: 'check' },
];
const projectFields: F[] = [
  { key: 'title', label: 'Title' }, { key: 'description', label: 'Description', type: 'area' }, { key: 'tech', label: 'Technologies (comma separated)', type: 'tags' },
  { key: 'github', label: 'GitHub link' }, { key: 'live', label: 'Live project link' }, { key: 'image', label: 'Project image', type: 'image', folder: 'projects' },
];
const eduFields: F[] = [{ key: 'title', label: 'Degree / course' }, { key: 'place', label: 'College' }, { key: 'period', label: 'Period / status' }, { key: 'details', label: 'Details', type: 'area' }];
const expFields: F[] = [{ key: 'kind', label: 'Type', type: 'select', options: ['Internship', 'Work', 'Certification'] }, { key: 'title', label: 'Title' }, { key: 'place', label: 'Organization' }, { key: 'period', label: 'Period' }, { key: 'details', label: 'Details', type: 'area' }];
const skillFields: F[] = [{ key: 'category', label: 'Category' }, { key: 'name', label: 'Skill' }];

function assetUrls(content: any): string[] {
  if (!content) return [];
  return [
    content.profile?.photo,
    content.profile?.resume,
    ...(content.projects || []).map((project: any) => project.image),
  ].filter((url): url is string => typeof url === 'string' && url.length > 0);
}

export default function Admin() {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [c, setC] = useState<any>(null);
  const [tab, setTab] = useState('Dashboard');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);

  useEffect(() => {
    if (!supabase) return setReady(true);
    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (error) setMsg(`Unable to check login: ${error.message}`);
        setSession(data.session);
        setReady(true);
      })
      .catch((error: Error) => {
        setMsg(`Unable to check login: ${error.message}`);
        setReady(true);
      });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session || session.user.id !== ADMIN_AUTH_UUID) return;
    setC(null);
    void loadContent()
      .then(setC)
      .catch((error: Error) => setMsg(error.message));
    void loadMessages().catch((error: Error) => setMsg(error.message));
  }, [session]);

  async function loadMessages() {
    setMessagesLoading(true);
    try {
      const { data, error } = await supabase!.from('messages').select('*').order('created_at', { ascending: false });
      if (error) throw new Error(`Unable to load messages: ${error.message}`);
      setMessages(data || []);
    } finally {
      setMessagesLoading(false);
    }
  }
  async function persist(next: any) {
    setBusy(true);
    setMsg('');
    const previous = c;
    try {
      const { error } = await supabase!.from('site_content').upsert(
        { id: 1, data: next },
        { onConflict: 'id' },
      );
      if (error) throw error;
      setC(next);
      const nextAssets = new Set(assetUrls(next));
      const oldAssets = assetUrls(previous).filter((url) => !nextAssets.has(url));
      const cleanupErrors: string[] = [];
      for (const url of oldAssets) {
        try {
          await removeFile(url);
        } catch (error) {
          cleanupErrors.push(error instanceof Error ? error.message : 'Unknown storage error');
        }
      }
      setMsg(cleanupErrors.length > 0
        ? `Changes saved, but old file cleanup failed: ${cleanupErrors.join('; ')}`
        : 'Changes saved. The public website has been refreshed.');
    } catch (error) {
      setMsg(`Save failed: ${error instanceof Error ? error.message : 'Unexpected error.'}`);
    } finally {
      setBusy(false);
    }
  }
  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg('');
    const f = new FormData(e.currentTarget);
    try {
      const { error } = await supabase!.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) });
      if (error) setMsg('Login failed. Check your email and password.');
    } catch (error) {
      setMsg(`Login failed: ${error instanceof Error ? error.message : 'Unexpected error.'}`);
    } finally {
      setBusy(false);
    }
  }
  async function setResume(file?: File) {
    if (!file) return;
    try {
      const url = await uploadFile(file, 'resume');
      await persist({ ...c, profile: { ...c.profile, resume: url } });
    } catch (error) {
      setMsg(`Resume upload failed: ${error instanceof Error ? error.message : 'Unexpected error.'}`);
    }
  }
  async function deleteResume() {
    if (!confirm('Delete the resume? The Download button will be hidden.')) return;
    await persist({ ...c, profile: { ...c.profile, resume: '' } });
  }
  const upd = (patch: any) => setC({ ...c, ...patch });
  async function updateMessage(id: string, patch: { read?: boolean }, action: string) {
    setBusy(true);
    setMsg('');
    try {
      const { error } = await supabase!.from('messages').update(patch).eq('id', id);
      if (error) {
        setMsg(`Could not ${action}: ${error.message}`);
      } else {
        await loadMessages();
        setMsg(`Message ${action}.`);
      }
    } catch (error) {
      setMsg(error instanceof Error ? error.message : `Could not ${action}.`);
    } finally {
      setBusy(false);
    }
  }
  async function deleteMessage(id: string) {
    setBusy(true);
    setMsg('');
    try {
      const { error } = await supabase!.from('messages').delete().eq('id', id);
      if (error) {
        setMsg(`Could not delete message: ${error.message}`);
      } else {
        await loadMessages();
        setMsg('Message deleted.');
      }
    } catch (error) {
      setMsg(error instanceof Error ? error.message : 'Could not delete message.');
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return <main className="p-10 text-center text-slate-500">Loading...</main>;
  if (!supabase) return <main className="p-10 text-center">Supabase is not configured. Add the variables from .env.example.</main>;
  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-blue-50 p-5">
        <form onSubmit={login} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-lg">
          <h1 className="text-xl font-bold">Admin login</h1>
          <input required type="email" name="email" placeholder="Email" className={input} />
          <input required type="password" name="password" placeholder="Password" className={input} />
          <button disabled={busy} className={`${btn} w-full`}>Log in</button>
          {msg && <p className="text-sm text-red-600">{msg}</p>}
        </form>
      </main>
    );
  }
  if (session.user.id !== ADMIN_AUTH_UUID) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-blue-50 p-5">
        <div className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-lg">
          <h1 className="text-xl font-bold">Admin access denied</h1>
          <p className="text-sm text-slate-600">This account is not authorized to manage this portfolio.</p>
          <button onClick={() => supabase.auth.signOut()} className={btn}>Log out</button>
        </div>
      </main>
    );
  }
  if (!c) {
    return (
      <main className="p-10 text-center text-slate-500">
        {msg || 'Loading portfolio content...'}
      </main>
    );
  }

  const unread = messages.filter((m) => !m.read).length;
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">
      <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white p-3 md:w-64 md:flex-col md:border-b-0 md:border-r">
        <p className="hidden px-3 py-2 font-bold md:block">Portfolio admin</p>
        {TABS.map(([name, Icon]) => (
          <button key={name} onClick={() => { setTab(name); setMsg(''); }} className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${tab === name ? 'bg-blue-600 text-white' : 'hover:bg-blue-50'}`}>
            <Icon size={16} /> {name}{name === 'Contact Messages' && unread > 0 && <span className="ml-auto rounded-full bg-orange-400 px-2 text-xs text-white">{unread}</span>}
          </button>
        ))}
        <button onClick={() => supabase!.auth.signOut()} className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 md:mt-auto"><LogOut size={16} /> Logout</button>
      </nav>
      <main className="flex-1 p-5 md:p-8">
        <div className="mx-auto max-w-3xl space-y-6">
          <h1 className="text-2xl font-bold">{tab}</h1>

          {tab === 'Dashboard' && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                {[['Projects', c.projects.length], ['Skills', c.skills.length], ['Messages', messages.length]].map(([l, n]) => (
                  <div key={l} className="rounded-xl bg-white p-5 shadow-sm"><p className="text-3xl font-bold text-blue-600">{n}</p><p className="text-sm text-slate-500">{l}</p></div>
                ))}
              </div>
              <div className="flex items-center gap-4 rounded-xl bg-white p-5 shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {c.profile.photo && <img src={c.profile.photo} alt="" className="h-20 w-20 rounded-xl object-cover" />}
                <div><p className="font-semibold">{c.profile.name}</p><p className="text-sm text-slate-500">{c.profile.title}</p></div>
              </div>
              <div className="rounded-xl bg-white p-5 shadow-sm text-sm">Current resume: {c.profile.resume ? <a href={c.profile.resume} target="_blank" className="font-semibold text-blue-600 underline">Open PDF</a> : 'none uploaded'}</div>
            </div>
          )}

          {tab === 'Profile Settings' && <div className="rounded-xl bg-white p-5 shadow-sm"><Fields fields={profileFields} value={c.profile} onChange={(v) => upd({ profile: v })} /></div>}

          {tab === 'Website Appearance' && (
            <div className="space-y-5">
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="mb-3 text-sm font-medium">Ready-made color themes</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(themes).map(([name, t]: any) => (
                    <button key={name} onClick={() => upd({ theme: { ...c.theme, ...t } })} className={`${btn2} flex items-center gap-2`}>
                      <span className="h-4 w-4 rounded-full" style={{ background: t.primary }} /><span className="h-4 w-4 rounded-full" style={{ background: t.accent }} />{name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-white p-5 shadow-sm"><Fields fields={themeFields} value={c.theme} onChange={(v) => upd({ theme: v })} /></div>
            </div>
          )}

          {tab === 'Section Management' && (
            <>
              <p className="text-sm text-slate-500">Use the arrows to change the order. The home banner always stays first.</p>
              <ListEditor items={c.sections} onChange={(v) => upd({ sections: v })} fields={sectionFields} locked={(s) => s.type !== 'custom'} addLabel="Add custom section"
                blank={{ type: 'custom', label: 'New section', heading: 'New section', description: '', body: '', visible: true }} />
            </>
          )}

          {tab === 'Resume Management' && (
            <div className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
              {c.profile.resume ? (
                <>
                  <iframe src={c.profile.resume} title="Resume preview" className="h-96 w-full rounded-lg border border-slate-200" />
                  <div className="flex flex-wrap gap-2">
                    <a href={c.profile.resume.includes('/storage/') ? `${c.profile.resume}?download=Resume.pdf` : c.profile.resume} download className={btn2}>Download latest</a>
                    <button onClick={deleteResume} className={`${btn2} text-red-600`}>Delete resume</button>
                  </div>
                </>
              ) : <p className="text-sm text-slate-500">No resume uploaded. The Download Resume button is hidden.</p>}
              <label className="block text-sm font-medium">{c.profile.resume ? 'Replace with a new PDF' : 'Upload a PDF'}
                <input type="file" accept="application/pdf" onChange={(e) => setResume(e.target.files?.[0])} className="mt-1 block text-sm" /></label>
            </div>
          )}

          {tab === 'Projects' && <ListEditor items={c.projects} onChange={(v) => upd({ projects: v })} fields={projectFields} addLabel="Add project" blank={{ title: 'New project', description: '', tech: [], github: '', live: '', image: '' }} />}
          {tab === 'Skills' && <ListEditor items={c.skills} onChange={(v) => upd({ skills: v })} fields={skillFields} addLabel="Add skill" blank={{ category: c.skills[c.skills.length - 1]?.category || 'Skills', name: '' }} />}
          {tab === 'Education' && <ListEditor items={c.education} onChange={(v) => upd({ education: v })} fields={eduFields} addLabel="Add education" blank={{ title: '', place: '', period: '', details: '' }} />}
          {tab === 'Experience' && <ListEditor items={c.experience} onChange={(v) => upd({ experience: v })} fields={expFields} addLabel="Add entry" blank={{ kind: 'Internship', title: '', place: '', period: '', details: '' }} />}

          {tab === 'Contact Messages' && (
            <div className="space-y-4">
              {messagesLoading && <p className="text-sm text-slate-500">Loading messages...</p>}
              {messages.length === 0 && !messagesLoading && <p className="text-sm text-slate-500">No messages yet.</p>}
              {messages.map((m) => (
                <div key={m.id} className={`rounded-xl bg-white p-5 shadow-sm ${m.read ? '' : 'border-l-4 border-orange-400'}`}>
                  <p className="font-semibold">{m.subject}</p>
                  <p className="text-sm text-slate-500">{m.name} · <a className="text-blue-600" href={`mailto:${m.email}`}>{m.email}</a> · {new Date(m.created_at).toLocaleString()}</p>
                  <p className="mt-3 whitespace-pre-line text-sm">{m.message}</p>
                  <div className="mt-3 flex gap-2">
                    <button disabled={busy} onClick={() => updateMessage(m.id, { read: !m.read }, m.read ? 'marked unread' : 'marked read')} className={btn2}>{m.read ? 'Mark as unread' : 'Mark as read'}</button>
                    <button disabled={busy} onClick={() => { if (confirm('Delete this message?')) void deleteMessage(m.id); }} className={`${btn2} text-red-600`}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {EDITABLE.includes(tab) && <div className="sticky bottom-4"><button disabled={busy} onClick={() => persist(c)} className={`${btn} shadow-lg`}>{busy ? 'Saving...' : 'Save changes'}</button></div>}
          {msg && <p role="status" className="text-sm font-medium text-blue-700">{msg}</p>}
        </div>
      </main>
    </div>
  );
}
