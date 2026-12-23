# Patrimony

A responsive personal wealth and retirement dashboard built with React and Vite.

## Features
- A five-step plan view for debt tracking, a user-defined cash reserve target, investing scenarios, and snapshot progress.
- Net-worth overview across manually entered investment accounts, assets, and liabilities.
- Add investment, retirement, cash accounts, assets, and debts.
- Retirement scenario calculator with editable age, monthly contributions, assumed annual return, and target.
- Browser-local storage and downloadable JSON backup.
- Responsive desktop/mobile layout and installable PWA shell.

The 20-year plan scenarios are hypothetical and assume monthly contributions begin immediately. They do not model payoff timing, reserve milestones, fees, taxes, inflation, or withdrawals.
Enter the monthly amount you currently invest, not a future contribution you expect to make after debt payoff. Review federal student-loan repayment and forgiveness options with the [Federal Student Aid Loan Simulator](https://studentaid.gov/loan-simulator/) before making extra payments.

## Run locally
Requires Node.js 18+.

```bash
npm install
npm run dev
```

Create a production build with `npm run build`.

## Google and GitHub sign-in

The sign-in panel supports Supabase OAuth for Google and GitHub. To enable it,
copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` from your Supabase project, then restart the dev server.
The anon/publishable key is intended for browser use; never put a Supabase
service-role key or OAuth client secret in Vite environment variables.

Enable Google and GitHub under **Supabase → Authentication → Providers**, add
their OAuth client IDs and secrets there, and allow your app origin
(`http://localhost:5173`) in Supabase's redirect URL configuration. Configure
the provider callback URL shown by Supabase in each OAuth provider console.
When using another host, allow that origin in Supabase as well.

The dashboard remains accessible without signing in. The sign-in UI does not
protect dashboard data; data is currently stored locally in the browser.

The `supabase/migrations` directory contains the `wealth_snapshots` table and
per-user row-level security policies. Apply the migration with the Supabase CLI
after linking your project, or run its SQL in the Supabase SQL Editor. The
Snapshots page captures the current dashboard totals and lets signed-in users
save and load records from this table. Individual accounts and assets remain
local to the browser and are not uploaded.

## Important
Starter balances are sample data. Replace them with your own. Data is stored only in the current browser and is not synced between devices. Retirement results are hypothetical, not guaranteed forecasts. This app does not connect to banks, place trades, or move money, and is not financial or tax advice. Export a backup before clearing browser data.

Deploy the Vite `dist/` folder to any static hosting provider.

## Windows PowerShell

PowerShell 7 is available from the [Microsoft Store](https://apps.microsoft.com/detail/9MZ1SNWT0N5D?hl=en-us&gl=US&ocid=pdpshare).

The included automation script supports setup, development, and production builds:

```powershell
.\scripts\patrimony.ps1 install
.\scripts\patrimony.ps1 dev
.\scripts\patrimony.ps1 build
```