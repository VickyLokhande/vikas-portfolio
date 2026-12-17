import { createClient } from '@supabase/supabase-js';
import { defaultContent } from './defaults';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const BUCKET = 'portfolio';
export const supabase = url && key ? createClient(url, key) : null;

export async function loadContent(): Promise<any> {
  if (!supabase) return defaultContent;
  const { data, error } = await supabase
    .from('site_content')
    .select('data')
    .eq('id', 1)
    .maybeSingle();
  if (error) throw new Error(`Unable to load portfolio content: ${error.message}`);
  const saved = data?.data;
  if (!saved) return defaultContent;
  return {
    ...defaultContent,
    ...saved,
    profile: { ...defaultContent.profile, ...saved.profile },
    theme: { ...defaultContent.theme, ...saved.theme },
  };
}

export async function uploadFile(file: File, folder: string): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const validFolder = ['profile', 'resume', 'projects'].includes(folder);
  const isResume = folder === 'resume';
  const validType = isResume
    ? file.type === 'application/pdf'
    : ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'].includes(file.type);
  if (!validFolder || !validType || file.size === 0 || file.size > 5 * 1024 * 1024) {
    throw new Error(isResume ? 'Choose a PDF under 5 MB.' : 'Choose a supported image under 5 MB.');
  }
  const ext = isResume ? 'pdf' : file.type.split('/')[1].replace('jpeg', 'jpg');
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function removeFile(publicUrl?: string): Promise<void> {
  if (!supabase || !publicUrl) return;
  const parsed = new URL(publicUrl, 'http://localhost');
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const markerIndex = parsed.pathname.indexOf(marker);
  if (markerIndex < 0) return;
  const path = decodeURIComponent(parsed.pathname.slice(markerIndex + marker.length));
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) throw error;
}
