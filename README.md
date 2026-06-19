# SubleaseHub

A college sublease marketplace where students can post, browse, search, and message about subleases near campus.

Built with **Next.js 16 (App Router)**, **TypeScript**, **Prisma + PostgreSQL**, **NextAuth v5**, **Tailwind CSS v4**, and **Cloudinary** for photo uploads.

## Features

- 🔐 Email/password auth (NextAuth Credentials + bcrypt, JWT sessions)
- 👤 User profiles — name, pronouns, phone, bio, university, avatar
- 🏠 Create / edit / activate / delete listings with photo uploads
- 🔎 Browse with search + filters (keyword, location, price range, beds, date availability) and pagination
- 📄 Listing detail pages with photo gallery and lister profile
- 💬 Messaging between users about a listing (conversation threads + unread counts)
- 📊 Dashboard — overview stats, your listings, messages, and profile editor

## Tech & architecture

| Layer      | Choice                                            |
| ---------- | ------------------------------------------------- |
| Framework  | Next.js 16 App Router (React 19, Turbopack)       |
| Language   | TypeScript                                        |
| Database   | PostgreSQL via Prisma ORM 6                        |
| Auth       | NextAuth v5 (Credentials provider, JWT sessions)  |
| Validation | Zod                                               |
| Images     | Cloudinary (signed, direct-from-browser uploads)  |
| Styling    | Tailwind CSS v4                                    |

- **API routes** live in `app/api/*` (route handlers). All write/owner-sensitive routes verify the session with `auth()` and enforce authorization.
- **Server components** (home, browse, listing detail, dashboard) read the DB directly through shared helpers in `lib/queries.ts` — no duplicated filter logic.
- **Shared modules:** `lib/prisma.ts` (client singleton), `lib/validations.ts` (Zod schemas), `lib/session.ts` (`getSessionUser`), `lib/cloudinary.ts`, `lib/format.ts`, `lib/api.ts` (error handling).

> **Note on Next.js 16:** `params`/`searchParams` are async (Promises) and `cookies()`/`headers()` are async. Route protection is done via `auth()` checks in server components and route handlers (not edge middleware, since `middleware` is now `proxy` with no edge runtime).

## Getting started

### 1. Install dependencies

```bash
npm install
```

(`postinstall` runs `prisma generate` automatically.)

### 2. Configure environment variables

Copy the example and fill in real values:

```bash
cp .env.example .env
```

| Variable                            | Description                                             |
| ----------------------------------- | ------------------------------------------------------- |
| `DATABASE_URL`                      | PostgreSQL connection string (Neon, Supabase, local, …) |
| `AUTH_SECRET`                       | Random secret — `openssl rand -base64 32`               |
| `AUTH_URL`                          | App base URL (e.g. `http://localhost:3000`)             |
| `CLOUDINARY_CLOUD_NAME`             | Cloudinary cloud name                                   |
| `CLOUDINARY_API_KEY`                | Cloudinary API key                                      |
| `CLOUDINARY_API_SECRET`             | Cloudinary API secret                                   |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Same cloud name, exposed to the browser uploader        |

### 3. Create the database schema

For local development you can push the schema directly:

```bash
npm run db:push
```

Or create a versioned migration (recommended for production):

```bash
npm run db:migrate
```

Inspect data with `npm run db:studio`.

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploying to Vercel

1. Push the repo to GitHub and import it in Vercel.
2. Add all environment variables from `.env.example` in the Vercel project settings.
3. Use a hosted Postgres (e.g. Neon/Supabase) for `DATABASE_URL`.
4. The build runs `prisma generate` via `postinstall`. Run `prisma migrate deploy` against your production database as part of your release process.

## Project structure

```
app/
  api/                 # Route handlers (auth, listings, messages, profile, upload)
  dashboard/           # Auth-gated dashboard (overview, listings, messages, profile)
  listings/            # Browse, detail, new, edit
  login, signup/       # Auth pages
  layout.tsx, page.tsx # Root layout + landing page
components/             # UI components (Navbar, ListingCard, forms, uploaders, …)
lib/                    # prisma, auth session, queries, validations, cloudinary, format
prisma/schema.prisma    # User, Listing, Message models
auth.ts                 # NextAuth configuration
types/next-auth.d.ts    # Session type augmentation
```
