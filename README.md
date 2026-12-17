# Vikas Lokhande – Portfolio

Next.js 14 (App Router, TypeScript), Tailwind CSS, Framer Motion, Lucide, and Supabase. Portfolio content and uploaded files are stored in Supabase; the public page reads current content on each request.

## Run locally

1. Use Node.js 18.18 or later.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and add the values listed below.
4. Run `npm run dev`, then open `http://localhost:3000` and `http://localhost:3000/admin`.

The site uses `lib/defaults.ts` only before the first database content record is saved or when Supabase is not configured. Database errors are surfaced instead of silently replacing saved content.

## Supabase setup and migration

1. Create a Supabase project and configure an administrator user in Authentication → Users. Disable public sign-ups.
2. Open `supabase/setup.sql` in the Supabase SQL Editor and run it. It is safe to re-run and uses the existing `site_content` JSONB document and `messages` table; it does not create duplicate per-section tables.
3. The SQL migration restricts writes to the administrator Auth UUID configured in the SQL policies. Confirm it matches your Auth user ID before running the migration.
4. The `portfolio` Storage bucket is public-read for published portfolio assets and restricted to the administrator for uploads, replacements, and deletes. The bucket accepts supported images and PDFs up to 5 MB.
5. Add the Supabase Project URL and `anon` public key to `.env.local`. Never use a Supabase `service_role` key in this frontend project.
6. Log in to `/admin` and save content once to create the initial database record.

If the home page reports `permission denied for table site_content`, run `supabase/setup.sql` again in the SQL Editor for the same Supabase project whose URL is set in `.env.local`. The migration grants the public `anon` role read access to published content; restarting Next.js alone cannot apply database permissions.

Portfolio data uses the existing `site_content.data` JSONB structure for profile, theme, sections, projects, skills, education, and experience. Recruiter messages are stored separately in `messages`.

## Environment variables

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
NEXT_PUBLIC_FORMSPREE_ID=your-form-id
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

`NEXT_PUBLIC_FORMSPREE_ID` is the Formspree form ID (not the whole endpoint URL). The contact form submits to Supabase and Formspree independently and reports partial failures accurately.

## Formspree email notifications

1. Create a form in Formspree and configure its verified recipient as `vikaslokhande901@gmail.com`.
2. Copy the form ID from its endpoint, such as `https://formspree.io/f/FORM_ID`.
3. Set `NEXT_PUBLIC_FORMSPREE_ID=FORM_ID` in `.env.local` and in Vercel’s Production and Preview environment settings as appropriate.
4. Submit a test message and verify it appears both in Admin → Contact Messages and in the Formspree submission/inbox. Formspree may require email-recipient verification before forwarding.

## Deploy to Vercel

1. Import the project into Vercel.
2. Add all four environment variables in Project Settings → Environment Variables. Set `NEXT_PUBLIC_SITE_URL` to the production deployment URL.
3. Deploy. Supabase content changes are read fresh and published updates refresh open portfolio pages through Supabase Realtime; they do not require a Vercel redeployment.

For local checks, run `npm install`, `npm run build`, then `npm run dev`. Test an admin save, file upload, public refresh, visitor contact submission, and admin message actions against the configured Supabase project.

## Credential hygiene

Do not store account passwords in source files or README content. If a password was previously committed or shared, rotate it in the associated service.
