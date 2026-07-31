# Flight Board — Jobs & Exams Ops

A Vite + React + TypeScript + Tailwind + PWA app for tracking job applications and exam prep.

## Local development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Optional Supabase environment variables

Create `.env` with:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_VAPID_PUBLIC_KEY` (optional push setup)

Without Supabase variables, the app runs in local guest mode using browser storage.
