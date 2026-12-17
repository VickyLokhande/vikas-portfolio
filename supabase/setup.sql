-- Idempotent setup/migration for the schema used by this application.
-- Portfolio sections are stored together in site_content.data (JSONB); do not
-- create parallel profile/projects/skills tables for this application.

create table if not exists public.site_content (
  id integer primary key,
  data jsonb not null
);

alter table public.site_content
  add column if not exists published boolean not null default true;

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.site_content enable row level security;
alter table public.messages enable row level security;

grant usage on schema public to anon, authenticated;

revoke all on public.site_content from anon, authenticated;
revoke all on public.messages from anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;

drop policy if exists "read content" on public.site_content;
drop policy if exists "admin insert content" on public.site_content;
drop policy if exists "admin update content" on public.site_content;
drop policy if exists "public read published content" on public.site_content;
drop policy if exists "portfolio admin insert content" on public.site_content;
drop policy if exists "portfolio admin update content" on public.site_content;

create policy "public read published content"
  on public.site_content for select to anon, authenticated
  using (published is true);

create policy "portfolio admin insert content"
  on public.site_content for insert to authenticated
  with check (
    auth.uid() = 'c34c3691-843d-46a8-9a5d-b110d77b2376'::uuid
    and published is true
  );

create policy "portfolio admin update content"
  on public.site_content for update to authenticated
  using (auth.uid() = 'c34c3691-843d-46a8-9a5d-b110d77b2376'::uuid)
  with check (
    auth.uid() = 'c34c3691-843d-46a8-9a5d-b110d77b2376'::uuid
    and published is true
  );

drop policy if exists "send message" on public.messages;
drop policy if exists "admin read messages" on public.messages;
drop policy if exists "admin update messages" on public.messages;
drop policy if exists "admin delete messages" on public.messages;
drop policy if exists "public submit contact message" on public.messages;
drop policy if exists "portfolio admin read messages" on public.messages;
drop policy if exists "portfolio admin update messages" on public.messages;
drop policy if exists "portfolio admin delete messages" on public.messages;

create policy "public submit contact message"
  on public.messages for insert to anon, authenticated
  with check (
    char_length(btrim(name)) between 1 and 200
    and char_length(email) between 3 and 200
    and email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    and char_length(btrim(subject)) between 1 and 300
    and char_length(btrim(message)) between 1 and 5000
    and read is false
  );

create policy "portfolio admin read messages"
  on public.messages for select to authenticated
  using (auth.uid() = 'c34c3691-843d-46a8-9a5d-b110d77b2376'::uuid);

create policy "portfolio admin update messages"
  on public.messages for update to authenticated
  using (auth.uid() = 'c34c3691-843d-46a8-9a5d-b110d77b2376'::uuid)
  with check (auth.uid() = 'c34c3691-843d-46a8-9a5d-b110d77b2376'::uuid);

create policy "portfolio admin delete messages"
  on public.messages for delete to authenticated
  using (auth.uid() = 'c34c3691-843d-46a8-9a5d-b110d77b2376'::uuid);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio',
  'portfolio',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'application/pdf']::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public read files" on storage.objects;
drop policy if exists "admin add files" on storage.objects;
drop policy if exists "admin replace files" on storage.objects;
drop policy if exists "admin delete files" on storage.objects;
drop policy if exists "portfolio public read files" on storage.objects;
drop policy if exists "portfolio admin add files" on storage.objects;
drop policy if exists "portfolio admin replace files" on storage.objects;
drop policy if exists "portfolio admin delete files" on storage.objects;

create policy "portfolio public read files"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'portfolio');

create policy "portfolio admin add files"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'portfolio'
    and auth.uid() = 'c34c3691-843d-46a8-9a5d-b110d77b2376'::uuid
  );

create policy "portfolio admin replace files"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'portfolio'
    and auth.uid() = 'c34c3691-843d-46a8-9a5d-b110d77b2376'::uuid
  )
  with check (
    bucket_id = 'portfolio'
    and auth.uid() = 'c34c3691-843d-46a8-9a5d-b110d77b2376'::uuid
  );

create policy "portfolio admin delete files"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'portfolio'
    and auth.uid() = 'c34c3691-843d-46a8-9a5d-b110d77b2376'::uuid
  );

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'site_content'
  ) then
    alter publication supabase_realtime add table public.site_content;
  end if;
end
$$;
