# Sertifikat Generator — AI-powered Certificate Generator

Dynamic, IP-aware motivational certificate generator. A visitor enters their
first/last name, the server captures their IP address, looks up which quotes
that IP has already received, and assigns a new one that has never been
shown to that IP before. The result renders as a certificate card that can
be downloaded as a PNG image. UI copy is in Azerbaijani.

## Stack

- Next.js 16 (App Router, Route Handlers)
- React 19 + TypeScript
- Tailwind CSS v4 + hand-rolled shadcn/ui-style primitives (`src/components/ui`)
- Supabase (Postgres) for per-IP quote history
- `html2canvas-pro` for client-side PNG export (the `html2canvas-pro` fork is
  used instead of the original `html2canvas` because Tailwind v4 emits
  `oklch()` colors, which the unmaintained original library cannot parse)

## 1. Project structure

```
src/
  app/
    api/certificate/route.ts   # POST: IP capture + unique quote assignment
    layout.tsx
    page.tsx                   # Landing page (AZ copy) + form
    globals.css
  components/
    certificate-form.tsx       # Form -> calls API -> shows CertificateCard
    certificate-card.tsx       # Certificate UI + html2canvas-pro download
    ui/                        # button, input, label, card (shadcn-style)
  lib/
    quotes.ts                  # Predefined AZ quote pool
    get-client-ip.ts           # Extracts IP from proxy headers
    supabase/server.ts         # Service-role Supabase client (server-only)
    utils.ts                   # cn() helper
  types/database.ts            # Supabase table types
supabase/
  schema.sql                   # SQL schema (run in Supabase SQL editor)
.env.example
```

## 2. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open the SQL editor and run `supabase/schema.sql` (also shown below).
3. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` — Project Settings → API → Project URL.
   - `SUPABASE_SERVICE_ROLE_KEY` — Project Settings → API → `service_role` secret.

The API route uses the **service role** key (server-only, never sent to the
browser) so the `certificates` table can stay fully locked down by Row Level
Security — all reads/writes go exclusively through `app/api/certificate/route.ts`.

### SQL schema

```sql
create extension if not exists "pgcrypto";

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  ip_address text not null,
  first_name text not null,
  last_name text not null,
  user_name text generated always as (trim(first_name || ' ' || last_name)) stored,
  assigned_quote text not null,
  created_at timestamptz not null default now()
);

create index if not exists certificates_ip_address_idx
  on public.certificates (ip_address);

-- Hard database-level backstop: the same quote can never be assigned twice
-- to the same IP, even under a race condition.
create unique index if not exists certificates_ip_quote_unique
  on public.certificates (ip_address, assigned_quote);

alter table public.certificates enable row level security;
```

## 3. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> Locally you'll usually see `ip_address = "unknown"` or `127.0.0.1` since
> there's no reverse proxy setting `x-forwarded-for`. This is expected — in
> production behind Vercel/nginx/etc. the real client IP is used.

## 4. How the uniqueness logic works (`src/app/api/certificate/route.ts`)

1. Read `firstName`/`lastName` from the POST body, sanitize/validate them.
2. Resolve the caller's IP via `getClientIp()` (`x-forwarded-for` → `x-real-ip` → `x-vercel-forwarded-for`).
3. Query Supabase for every `assigned_quote` already recorded for that `ip_address`.
4. Filter the static `QUOTES` pool (`src/lib/quotes.ts`) down to quotes not yet seen by this IP.
5. If none remain, return `409` with an "you've already collected them all" message.
6. Otherwise pick one at random from the remaining pool, `insert` a new row, and return it.
7. The unique index on `(ip_address, assigned_quote)` guarantees no duplicate can ever be persisted, even if two requests race.

## 5. Certificate rendering & download

`CertificateCard` (`src/components/certificate-card.tsx`) renders the name +
quote inside a styled card. The "Sertifikatı yüklə" button dynamically
imports `html2canvas-pro`, rasterizes the card `div` at `scale: 3` for a
high-resolution export, and triggers a PNG download via a generated
`<a download>` link — no server round-trip needed for the image itself.

## 6. Deploy

### Vercel

Works out of the box. Set the two environment variables from `.env.example`
in the project's dashboard before deploying.

### Netlify

Also works out of the box — Netlify auto-detects Next.js and builds it with
`@netlify/plugin-nextjs` (declared in `netlify.toml`), which runs Route
Handlers like `app/api/certificate/route.ts` as serverless functions.

1. [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import
   an existing project** → connect GitHub → pick the repo and the
   `claude/certificate-generator-app-xe1f97` branch.
2. Build command `npm run build` and the publish directory are picked up
   automatically from `netlify.toml` — no changes needed.
3. **Site configuration → Environment variables** → add
   `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from
   `.env.example`.
4. **Deploy site**. Netlify gives you a `https://<site-name>.netlify.app` URL
   (customizable in site settings) once the build finishes.

`getClientIp()` (`src/lib/get-client-ip.ts`) checks Netlify's
`x-nf-client-connection-ip` header first, then falls back to
`x-forwarded-for` / `x-real-ip`, so IP-based uniqueness works correctly on
either platform.
