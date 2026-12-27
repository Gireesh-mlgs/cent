# Cent

**Money moves. Borders don't.**

Cent is a money-movement product prototype exploring a clearer, more approachable transfer experience. The current web app includes account authentication, public handles, INR sandbox wallets, a transfer calculator and database-backed demo transfers.

> **Sandbox notice:** Cent is not a licensed payment service. Wallet balances are not cash, cannot be withdrawn and do not represent real funds. No real-money payments or bank transfers are available.

## Live app

- Web: https://cent-fkq1.onrender.com
- Source: https://github.com/Gireesh-mlgs/cent
- UI reference: https://github.com/Gireesh-mlgs/cent-web

## Current features

- Email/password registration and sign-in with Supabase Auth.
- Email confirmation resend and password recovery.
- Public Cent handles and zero-balance INR sandbox wallets.
- Atomic demo transfers between existing sandbox balances.
- Recent transfer activity and wallet balance display.
- Responsive landing, account and dashboard interfaces.

## Architecture

- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS.
- **Authentication and data:** Supabase Auth and PostgreSQL with row-level security.
- **Backend:** Node.js/TypeScript service foundation under `cent/backend`.
- **Hosting:** Render.

## Repository layout

```text
.
├── .github/workflows/       # Backend CI
├── cent/
│   ├── app/                 # Next.js routes and styles
│   ├── backend/              # Node.js API service and tests
│   ├── components/           # Shared UI components
│   ├── lib/                  # Supabase client/session helpers
│   └── supabase/migrations/  # Database schema and policies
├── render.yaml
└── README.md
```

## Run locally

Requirements: Node.js 22+ and npm.

```bash
cd cent
npm ci
npm run dev
```

Create `.env.local` inside `cent/`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Then open http://localhost:3000.

## Quality checks

```bash
npm run lint
npm run build
```

## Supabase setup

1. Apply `cent/supabase/migrations/20261227120000_cent_wallets.sql`.
2. Configure the Supabase Auth Site URL and allowed redirect URLs for the deployed domain.
3. Configure custom SMTP for confirmation and recovery emails to arbitrary users.
4. Keep row-level security enabled. Never expose a service-role key in browser configuration.

## Deployment

The Render frontend uses the `main` branch with `cent/` as its root directory. Render auto-deploys new commits. Required browser-safe environment variables are `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL`.

## Before real-money launch

Real payments require a regulated payment provider, appropriate licensing and compliance review, KYC/AML controls, fraud prevention, reconciliation, disputes/refunds, security testing, incident response and operational monitoring. Demo wallet functionality must not be represented as real funds.
