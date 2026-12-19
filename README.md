# Prototype4: Cliently CRM

Next.js (App Router), React, TypeScript and Tailwind CSS v4.

    npm install
    npm run dev

Sign in as the admin: `admin@crm.com` / `password123` (override with `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`).
Copy `.env.example` to `.env.local` and set `AUTH_SECRET` to a long random string.

## Admin vs employee

| | Admin | Employee |
|---|---|---|
| Customers and deals | See and change everything | See all, change only what they created |
| Tasks | See all, assign to anyone, delete any | See only tasks assigned to them, create for themselves |
| Admin page (create/delete accounts) | Yes | No (hidden, and blocked by the server) |
| Settings (profile, password, notifications, theme) | Yes | Yes |

The rules live in `src/lib/permissions.ts` and are enforced in the server actions, not only in the UI.

## Pages
`/dashboard` (stats, revenue chart, pipeline), `/customers` (table with search, status filter, sorting and pagination in the URL), `/customers/[id]`, `/deals`, `/tasks`, `/settings`, `/admin`.

## Data and deploying
Data is stored by `src/lib/store.ts`: JSON files in `.data/` locally. To reset, stop the server and delete `.data`.
On Vercel the disk is read-only, so the store falls back to memory: the app works, but new accounts and records are lost when the server restarts or scales to another instance. For real persistence, replace the functions in `src/lib/data` and `src/lib/users.ts` with a hosted database. Set `AUTH_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the Vercel environment settings.
