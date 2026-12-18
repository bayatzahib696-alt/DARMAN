# DARMAN / درمان

DARMAN is a React + Vite + Supabase telehealth application with patient, doctor, and admin portals.

## Stack

- React 19
- Vite 7
- TanStack Router
- TanStack Query
- Supabase Auth + Postgres
- Tailwind CSS
- Vercel

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Add the existing Supabase project values:

```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

3. Install and run:

```bash
npm install
npm run dev
```

## Production verification

```bash
npm run build
npm run preview
```

## Deploy to a NEW DARMAN Vercel project

This package intentionally contains no `.vercel` folder, so it is not linked to the old DARMAN Vercel project.

```bash
npx vercel
```

When Vercel asks to link to an existing project, choose **No** and create a new project named `darman` (or your preferred DARMAN project name). Add the two Supabase environment variables in Vercel, then deploy production:

```bash
npx vercel --prod
```

## GitHub

This package intentionally contains no `.git` directory. Create a new DARMAN repository, then:

```bash
git init
git add .
git commit -m "initial DARMAN release"
git branch -M main
git remote add origin YOUR_DARMAN_REPOSITORY_URL
git push -u origin main
```

## Important backend note

The existing Supabase project ID, schema, migrations, table names, RLS policies, and auth behavior are preserved. Branding cleanup does not rename live database objects because doing that blindly could break the application.
