[![Make.fun competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/jesky1/makefun-household-budget-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/jesky1/makefun-household-budget-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# Marlowe Family Budget — dashboard, envelopes, bills, goals & reports: a working household budget site with real November figures, offline, phone-ready

A working household budget site for a fictional family — the Marlowes (Daniel & Priya, Maya 9 and Leo 6) — built for the [make.fun best household budget site bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457). It runs entirely from static files with no network request, on desktop Chrome and on a phone.

## What it does

- **Dashboard** — November 2026 at a glance: $6,751.15 income, $3,490.99 spent, $3,260.16 left over, checking balance $4,544.46, a spending-vs-budget bar chart per category and the 50/30/20 split as a donut (needs 45.6%, wants 6.1%, saved 48.3%).
- **Transactions** — all 28 November transactions with real figures, filterable by category, type and search; add, edit and delete transactions from a working form (saved in the browser only) and every total on every page updates.
- **Budgets** — eight envelopes (Housing $1,860, Groceries $680, Transport $340, Dining $160, Fun $200, Health $120, Kids $180, Clothing $150) with progress bars; every envelope finished November under budget, $199.01 under plan in total.
- **Bills** — six November bills, all paid and matching their transactions, plus the phone plan ($54, 1 Dec) and gym ($29, 5 Dec) still to come, with a working "Mark paid" button.
- **Goals** — three savings goals (Emergency fund $8,400 of $10,000, Lake Tahoe holiday $1,950 of $3,000, New car $4,250 of $12,000) with progress bars and a working "Add funds" form.
- **Reports** — October vs November by category, a six-month income-vs-spending chart, and written notes on what changed.

## The numbers add up

Every figure on the site comes from one data file (`app/data.js`), so the pages cannot disagree: income items sum to $6,751.15, the 23 spending transactions sum to $3,490.99, each envelope's actual matches its transactions, each paid bill matches a transaction, and the checking balance reconciles from $1,284.30 on 1 November.

## Run it

Open `app/index.html` in a browser, or serve `app/` with any static server — no build step, no dependencies, no network requests. The six sections are hash routes: `#/`, `#/transactions`, `#/budgets`, `#/bills`, `#/goals`, `#/reports`.

## Hand-in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of this site's own code in Chrome: dashboard, transactions/budgets, goals/reports at 1280×800, and the dashboard at 390×844 on a phone.

## License

MIT — see [LICENSE](LICENSE).
