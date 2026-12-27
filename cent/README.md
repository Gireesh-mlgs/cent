# Cent

Cent is a Next.js money-movement product prototype. The current deployed version provides account registration/sign-in, an INR sandbox wallet, public handles, and a database-backed demo transfer history.

**Important:** Cent is not a licensed payment service. Wallet balances are test data only; there are no deposits, withdrawals, cards, bank connections, or real-money transfers.

## Local development

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run dev
```

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Open http://localhost:3000.

## Supabase setup

1. Create/restore the Supabase project.
2. Apply `supabase/migrations/20261227120000_cent_wallets.sql`.
3. Set the Auth **Site URL** to the deployed app origin.
4. Add the deployed app's `/login` URL to Auth **Redirect URLs** (for example `https://your-cent-domain.example/**`).
5. Configure email confirmation and password security in Supabase Auth.

The migration creates profiles, zero-balance INR wallets, transfer history, row-level security policies, a user-creation trigger, and an atomic/idempotent sandbox transfer function. Do not disable RLS.

## Deployed environment

The Render frontend service requires:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Only the publishable key belongs in browser-visible configuration. Never put a Supabase secret/service-role key in a `NEXT_PUBLIC_*` variable.

## Current scope and remaining production work

- Account authentication and cookie-based session refresh.
- Persistent profile and wallet records.
- Transfers between existing sandbox balances, with atomic balance updates and idempotency.
- Recent transfer history.
- No user-facing test-credit minting; new wallets start at zero.

Before handling real money, integrate a regulated payment provider and complete KYC/AML, fraud controls, reconciliation, dispute handling, compliance, security review, and operational monitoring. Do not treat demo wallet balances as funds.
