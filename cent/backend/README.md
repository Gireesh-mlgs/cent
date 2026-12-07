# Cent Backend

Standalone API service for Cent. This workspace is intentionally isolated from the existing Next.js frontend; no frontend pages, components, styles, or layouts are changed.

## Requirements

- Node.js 22 or later
- npm

## Setup

```bash
cd cent/backend
npm install
cp .env.example .env
npm run dev
```

The API defaults to `http://localhost:4000`.

## Initial endpoint

- `GET /api/v1/health` — process health check

## Scripts

- `npm run dev` — development server with reload
- `npm run build` — compile TypeScript to `dist/`
- `npm run typecheck` — strict TypeScript validation
- `npm test` — compile the API and run HTTP regression tests with Node's test runner

## Automated verification

GitHub Actions runs the backend test suite and strict TypeScript check on pushes and pull requests that touch `cent/backend/**`. The tests cover the health contract, security headers, stable 404 responses, malformed JSON handling, and the 32kb request-body limit.

## Security baseline

Helmet security headers, explicit CORS origin, bounded JSON request bodies, request rate limiting, validated environment configuration, generic production error responses, and graceful shutdown are included.

## Financial product safety

This is infrastructure scaffolding, not a payment processor or authorization to move money. Do not store card data, bank credentials, secrets, or sensitive personal information in source control. Before any live money movement, integrate a licensed, appropriately regulated payment provider and complete legal, compliance, fraud, reconciliation, security, and operational reviews.
