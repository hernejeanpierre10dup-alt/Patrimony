# Patrimony

A responsive personal wealth and retirement dashboard with account sign-in and private cloud backup/sync.

## Features
- Email/password authentication through Supabase Auth.
- A PostgreSQL JSON snapshot for each user, protected by Row Level Security.
- Net-worth dashboard with manually entered investment accounts, assets, and liabilities.
- Retirement scenario calculator with editable ages, contributions, assumed return, and goal.
- Per-user browser cache and downloadable JSON backup.
- Responsive desktop/mobile web app.

## Configure Supabase (required for sign-in and cloud sync)

1. Create a Supabase project at https://supabase.com/dashboard.
2. In project settings, copy the **Project URL** and **publishable key**.
3. Copy `.env.example` to `.env.local` in the project root and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. In Supabase **SQL Editor**, run `supabase/migrations/202612180001_create_wealth_snapshots.sql`.
5. In Supabase **Authentication → URL Configuration**, set your local site URL to `http://localhost:5173` and add your production URL to the redirect allow list. Configure email confirmation and password policies before launch.
6. Run:
   ```bash
   npm install
   npm run dev
   ```

For production, configure the same environment variables in your hosting provider and set correct production redirect URLs.

## Security
- Only the Supabase project URL and publishable key belong in browser code. **Never use a service-role or secret key in Vite client variables or commit secrets.**
- The migration enables RLS and scopes select/insert/update to `auth.uid() = user_id`.
- Review Supabase Auth settings, email deliverability, backups, and database access before production use.
- Browser cache is namespaced per authenticated user. Use Export to download a JSON backup.

## Limitations
- No bank/brokerage integrations or live market prices are connected yet.
- No trades, transfers, or purchases can be placed.
- Retirement values are hypothetical illustrations, not forecasts or guarantees. Patrimony is not financial, tax, or investment advice.
- New accounts start empty; enter your own verified values.

## RAHTS research module

The repository also includes a standalone Python trading research prototype
under `rahts/`. Run `python3 -m rahts.cli` and see `rahts/README.md`.
