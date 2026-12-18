# Patrimony

A responsive personal wealth and retirement dashboard built with React and Vite.

## Features
- Net-worth overview across manually entered investment accounts, assets, and liabilities.
- Add investment, retirement, cash accounts, assets, and debts.
- Retirement scenario calculator with editable age, monthly contributions, assumed annual return, and target.
- Browser-local storage and downloadable JSON backup.
- Responsive desktop/mobile layout and installable PWA shell.

## Run locally
Requires Node.js 18+.

```bash
npm install
npm run dev
```

Create a production build with `npm run build`.

## Important
Starter balances are sample data. Replace them with your own. Data is stored only in the current browser and is not synced between devices. Retirement results are hypothetical, not guaranteed forecasts. This app does not connect to banks, place trades, or move money, and is not financial or tax advice. Export a backup before clearing browser data.

Deploy the Vite `dist/` folder to any static hosting provider.