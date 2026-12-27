# Cent web application

This directory contains the deployed Next.js frontend for Cent.

## Local development

Requirements: Node.js 22+ and npm.

```bash
npm ci
npm run dev
```

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Available commands

- `npm run dev` — local development server.
- `npm run lint` — ESLint checks.
- `npm run build` — production build.
- `npm run start` — serve the production build.

## Production deployment

The Render service deploys this directory from the `main` branch at https://cent-fkq1.onrender.com.

Required environment variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL=https://cent-fkq1.onrender.com`

Configure Supabase Auth Site URL and Redirect URLs to match the production domain. Custom SMTP is required for confirmation and recovery messages to be delivered to arbitrary users.

## Safety boundary

The wallet is a sandbox ledger. New wallets start at zero. Demo transfers only move existing sandbox balances. No deposits, withdrawals, bank rails or real-money payments are connected.
