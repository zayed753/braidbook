# BraidBook — booking marketplace for hair braiders

Portfolio-ready SaaS demo: braiders publish services and availability; customers search, book real slots, pay a Stripe test deposit, and receive Resend confirmation emails.

![Screenshot placeholder — landing hero](/public/images/hero-bg.png)

## Features

- **Dual roles:** braider business dashboard + customer booking experience (Supabase Auth, dual profiles)
- **Real bookings:** availability-aware slots, appointments in Postgres, braider calendar updates
- **Deposits:** Stripe Checkout (test mode) + webhook marks `deposit_paid` and records payments
- **Email:** booking confirmation via Resend (no-op when `RESEND_API_KEY` is missing)
- **Demo mode:** one-click **Try demo customer / braider** (`npm run seed:demo` + Supabase)
- **AI assistant:** style and price suggestions on `/search` (OpenAI-compatible API, graceful fallback)
- **UI polish:** Sonner toasts, working footer/legal pages, split braider settings UI building blocks

## Stack

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- Supabase (Auth, Postgres, RLS, Realtime)
- Resend, Stripe (test keys only)
- Vercel-ready (no custom server)

## Local setup

1. **Clone and install**

   ```bash
   npm install
   ```

2. **Supabase**

   - Create a project at [supabase.com](https://supabase.com)
   - Run `supabase/migrations/20261102000000_consolidated_schema.sql` in the SQL editor (see `supabase/migrations/README.md`)
   - Enable Email auth provider; add `http://localhost:3000/auth/callback` to redirect URLs

3. **Environment**

   ```bash
   cp .env.example .env.local
   ```

   Fill in Supabase URL/keys at minimum.

4. **Seed demo data**

   ```bash
   npm run seed:demo
   ```

   Demo password (default): `BraidBookDemo2026!`  
   Customer: `maya@braidbook.demo` · Braider: `emma@braidbook.demo`

5. **Run**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000)

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Seed + webhooks | Service role (server only; never expose to client) |
| `NEXT_PUBLIC_APP_URL` | Deploy | Canonical site URL (e.g. `https://your-app.vercel.app`) |
| `STRIPE_SECRET_KEY` | Deposits | Stripe **test** secret key |
| `STRIPE_WEBHOOK_SECRET` | Deposits | Signing secret for `/api/stripe/webhook` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Optional | For future Payment Element flows |
| `RESEND_API_KEY` | Email | Resend API key |
| `RESEND_FROM_EMAIL` | Email | Verified sender (default `onboarding@resend.dev` for tests) |
| `AI_API_KEY` or `OPENAI_API_KEY` | AI | Provider key for booking assistant |
| `AI_API_BASE_URL` | AI | Default `https://api.openai.com/v1` (any OpenAI-compatible API) |
| `AI_MODEL` | AI | Default `gpt-4o-mini` |
| `DEMO_CUSTOMER_EMAIL` | Demo | Default `maya@braidbook.demo` |
| `DEMO_BRAIDER_EMAIL` | Demo | Default `emma@braidbook.demo` |
| `DEMO_PASSWORD` | Demo | Default `BraidBookDemo2026!` |

See `.env.example` for a copy-paste template (no secrets).

## Stripe webhook (test)

1. Install [Stripe CLI](https://stripe.com/docs/stripe-cli)
2. Forward events:

   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

3. Set `STRIPE_WEBHOOK_SECRET` from the CLI output.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run seed:demo` | Seed Supabase demo braiders, customers, services, availability, appointments |

## Screenshot placeholders

Replace these paths in your Upwork portfolio:

- Landing: `public/images/hero-bg.png`
- Braider dashboard: `public/images/app-mockup.png`
- Auth: `public/images/auth-side.png`

## Deploy (Vercel)

1. Import repo, set env vars from the table above
2. Add the same Supabase redirect URL for your production domain
3. Configure Stripe webhook endpoint: `https://<your-domain>/api/stripe/webhook`
4. Run consolidated SQL + `seed:demo` against production Supabase **only for demo/staging** (not recommended on a live DB with real users)

## License

Private portfolio project — all rights reserved by the owner unless stated otherwise.
