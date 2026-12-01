# Flight Board — Jobs & Exams Ops

A real, independent web app (not a Claude artifact) for tracking job applications and exams:
live countdowns, prep checklists, file attachments, an AI prep-plan generator (any provider),
a calendar view, and push notifications — all synced instantly across every device you sign
into, because everything lives in a real database instead of one browser's local storage.

This was built and compiled in a sandbox to confirm it's error-free (`npm run build` passes
clean — zero TypeScript errors). What's left is setup that only you can do: creating your own
free Supabase project and (optionally) deploying it to a public URL.

---

## What you're setting up, in plain terms

- **Supabase** (free tier) is your backend: a Postgres database, user accounts, realtime sync,
  and file storage, all in one. You create your own project — nobody else can see your data.
- **Vercel** (free tier) hosts the app at a real URL you can open from any device and add to
  your phone's home screen like a native app.
- **Push notifications** are optional and a bit more involved (Part 5) — everything else works
  fully without them.

Total one-time setup time: roughly 20–30 minutes for the core app, +15 minutes if you also want
push notifications.

---

## Part 1 — Create your Supabase project

1. Go to https://supabase.com → sign up (free) → **New project**.
2. Pick a name (e.g. `flightboard`), a database password (save it somewhere), and a region close
   to you (e.g. Mumbai/Singapore for lowest latency from India).
3. Wait ~2 minutes for it to provision.
4. In the left sidebar: **SQL Editor** → **New query**.
5. Open `supabase/schema.sql` from this project, copy the **entire file**, paste it into the SQL
   editor, and click **Run**. This creates all tables, security rules, and the file storage bucket.
   (Leave the commented-out Part 5 at the bottom alone for now — that's for push notifications later.)
6. In the left sidebar: **Settings → API**. Copy two values:
   - **Project URL**
   - **anon public** key

---

## Part 2 — Configure and run the app locally

1. Open a terminal in this project folder.
2. `cp .env.example .env.local`
3. Open `.env.local` and paste in your Project URL and anon key from Part 1.
4. Install and run:
   ```bash
   npm install
   npm run dev
   ```
5. Open the printed `http://localhost:5173` link. You should see a sign-in screen.
6. Click **Sign up**, enter an email + password, create your account.
   - By default Supabase requires email confirmation. For personal use you can turn this off:
     **Authentication → Providers → Email → toggle off "Confirm email"** — then sign up again
     and you're straight in. (Leave it on if you'd rather confirm via email link — check your inbox.)
7. You're in. Add a job or exam, refresh the page — it's still there, because it's in your
   database now, not a browser tab.

---

## Part 3 — Confirm real-time sync works

1. Open the app in two browser windows (or your phone once deployed — see Part 4) signed into
   the same account.
2. Add or edit an item in one window.
3. Watch it appear in the other **within a second or two**, no refresh needed — that's Supabase
   Realtime pushing the change over a live connection, not polling.

---

## Part 4 — Deploy it to a real URL (so your phone can use it too)

Using Vercel (free):

```bash
npm install -g vercel
vercel login
vercel
```

When prompted, accept the defaults. Then add your environment variables so the *deployed* app
can reach Supabase too:

```bash
vercel env add VITE_SUPABASE_URL production
vercel env add VITE_SUPABASE_ANON_KEY production
```
(paste the same values from `.env.local` when prompted for each)

```bash
vercel --prod
```

You'll get a real `https://your-app.vercel.app` URL. Open it on your phone, and:
- **iPhone**: Share → Add to Home Screen
- **Android**: browser menu → Install app / Add to Home Screen

It'll launch full-screen like a native app, and stays signed in and synced.

*(Netlify works the same way if you prefer it — `netlify deploy` after `npm i -g netlify-cli`,
with the same two env vars set in the Netlify dashboard.)*

---

## Part 5 — Push notifications (optional, more advanced)

This is the part that lets your phone get a real notification for an upcoming exam or interview
**even when the app isn't open**. It needs three pieces wired together: a key pair, a scheduled
server-side check, and your browser's push permission.

### 5a. Generate a VAPID key pair (identifies your app to push services)

```bash
npx web-push generate-vapid-keys
```

You'll get a **Public Key** and a **Private Key**. Keep both safe.

### 5b. Add the public key to your app

In `.env.local` (and in your Vercel/Netlify env vars for the deployed version):
```
VITE_VAPID_PUBLIC_KEY=<the public key from 5a>
```
Redeploy after adding it (`vercel --prod`) if you already deployed.

### 5c. Deploy the reminder Edge Function to Supabase

```bash
npm install -g supabase
supabase login
supabase link --project-ref <your-project-ref>   # found in your Supabase project URL
supabase functions deploy send-reminders
```

Then set its secrets (the private key must **never** go in the frontend `.env`):
```bash
supabase secrets set VAPID_PUBLIC_KEY=<public key from 5a>
supabase secrets set VAPID_PRIVATE_KEY=<private key from 5a>
supabase secrets set VAPID_CONTACT_EMAIL=mailto:you@example.com
```

### 5d. Schedule it to run every 15 minutes

Back in the Supabase SQL Editor, run the commented-out block at the bottom of `schema.sql`
(Part 5), after replacing `<project-ref>` and `<anon-or-service-key>` with your real values
(the **anon public** key from Part 1 works fine here).

### 5e. Turn it on in the app

Open the deployed app (push notifications need a real HTTPS URL — they won't work on
`localhost`) → click **"Enable reminders"** → allow notifications when your browser asks.

You'll now get a push 24 hours and 1 hour before anything due, straight to your phone's lock
screen, sent by Supabase's scheduled job — independent of whether the app is open.

---

## Project structure

```
src/
  App.tsx                 top-level state, view routing (Board / Calendar / Detail)
  hooks/
    useAuth.ts             Supabase email/password session
    useItems.ts             CRUD + Realtime subscription
    useAttachments.ts       Supabase Storage file upload/download
  lib/
    supabase.ts             Supabase client
    types.ts                 shared TS types
    ai.ts                     multi-provider AI call (Anthropic / OpenAI-compatible / Gemini)
    ics.ts                    .ics calendar file export
    push.ts                    Web Push subscription helper
  components/                UI components (dashboard, form, detail, calendar, AI panel)
  sw.ts                        custom service worker (precaching + push event handling)
supabase/
  schema.sql                   run once in the SQL editor — tables, RLS, storage bucket
  functions/send-reminders/    Edge Function for scheduled push reminders
```

## Common issues

- **Blank page after deploy**: almost always missing env vars — check
  `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` are set in your host's dashboard, then redeploy.
- **"Email not confirmed" on sign-in**: either confirm via the email Supabase sent, or turn off
  email confirmation (Part 2, step 6).
- **Attachments won't upload**: check the `attachments` bucket exists (Supabase → Storage) —
  it's created by `schema.sql`, but if you skipped that section, re-run just that part.
- **Push notifications never arrive**: confirm the cron job is scheduled
  (`select * from cron.job;` in the SQL editor) and check the Edge Function logs
  (Supabase → Edge Functions → send-reminders → Logs) for errors — usually a wrong VAPID secret.
