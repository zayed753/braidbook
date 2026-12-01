# Supabase migrations

## Fresh project

Run **`20261102000000_consolidated_schema.sql`** in the Supabase SQL editor (or `supabase db push` on a new linked project). It includes profiles, services, availability, appointments (with Stripe fields), payments, favorites, reviews, notifications, blocked times, RLS, realtime, and helper functions.

Then seed demo accounts and sample data:

```bash
npm run seed:demo
```

Requires `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

## Legacy migrations

Older incremental migrations live in `_archive/` for reference only. Do not apply them on top of the consolidated schema.
