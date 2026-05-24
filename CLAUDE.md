# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Fluss

> A self-hosted personal cashflow tracker. Monthly income, fixed costs, variable costs, and savings — at a glance, per month, per year.

---

## Commands

```bash
npm run dev          # Start dev server (port 3000)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint
npm run typecheck    # TypeScript (tsc --noEmit)
npm run db:generate  # Generate Drizzle migration from schema changes
npm run db:migrate   # Apply migrations
npm run db:studio    # Drizzle Studio UI
npm run test         # Run Vitest tests
```

Single test: `npx vitest run lib/utils.test.ts`

---

## Instructions for Claude Code

- Always refer to this file before making architectural decisions
- Keep the codebase simple — if a feature adds complexity without clear user value, push back
- Follow the design language exactly — do not introduce new patterns without discussion
- All data must be scoped to `user_id` — never return data across users
- Prefer server components; only use `"use client"` when interactivity requires it
- All styling uses inline styles with CSS custom properties. Do not introduce Tailwind utility classes for colour or layout — keep the pattern consistent
- Numbers are always formatted with `€` suffix, German locale (`.` thousands, `,` decimal), two decimal places using `formatEur()` / `formatEurSigned()` from `lib/utils.ts`
- Theme (light/dark) is stored in `localStorage` AND a cookie (`fluss-theme`) for flash-free SSR. The `app/layout.tsx` reads the cookie to set `data-theme` on `<html>`
- All API mutations must verify resource ownership via `userId` — never trust `userId` from the client body

---

## Concept

Monthly cashflow tracking across four top-level categories: Income, Savings, Fixed Costs, Variable Costs. The net cashflow per month is the primary KPI. Data is structured by year and quarter. Instalment payments (Klarna, PayPal, credit card) are tracked with a current/total counter.

This replaces an Excel spreadsheet with the same four-category structure.

---

## Data Model

### Category hierarchy

```
Income (Einnahmen)
  ├── Salary (Gehalt)
  ├── ETF payout (Auszahlung ETF)
  └── Variable income (Variable Einnahmen)

Savings (Sparen)
  ├── Savings pot (Spartopf)
  ├── ETF
  └── Building savings (Bausparvertrag)

Fixed Costs (Fixkosten)
  ├── Rent + partner savings (Miete + Partner Sparen)
  ├── Motorcycle loan (Kredit Motorrad)
  ├── Car loan (Kredit Auto)
  ├── Mobile phone (Handy)
  └── Subscriptions (Adobe, Deutschlandticket, Zahnzusatz, Apple TV, Audible,
      Finanzguru, iCloud+, Google One, Hetzner)

Variable Costs (Variable Kosten)
  ├── Credit card total
  └── Individual items — description, amount, optional provider + instalment
```

### Net cashflow formula

```
Netto-Cashflow = Income − Savings − Fixed Costs − Variable Costs
```

### Instalment tracking

Variable cost items support optional instalment metadata: `provider` (Klarna | PayPal | Kreditkarte | none), `instalment_current` (int), `instalment_total` (int). Displayed inline as e.g. `Sendra Boots 3/3`.

---

## Views

1. **Year overview** — 12-month grid (3 columns × 4 quarters), summary strip, click month → month detail
2. **Month detail** — full line-item breakdown per category with add/edit/delete
3. _(V2)_ Trends — sparkline charts per category across months

---

## Design Language

### Aesthetic

Clean, minimal, confident. Inspired by Claude's own UI. Warm off-white surfaces in light mode, near-black in dark mode. No gradients, no drop shadows, no decorative effects. Rounded corners, generous whitespace.

### Theme

Both light and dark modes are supported. Theme is toggled via the settings icon in the top bar and persisted in `localStorage`. All colours are CSS custom properties that switch via a `data-theme="dark"` attribute on `<html>`.

### Colour tokens

| Token              | Light              | Dark                     | Role                         |
| ------------------ | ------------------ | ------------------------ | ---------------------------- |
| `--bg-page`        | `#f5f4f1`          | `#111111`                | Page background              |
| `--bg-surface`     | `#ffffff`          | `#1a1a1a`                | Cards, cells                 |
| `--bg-topbar`      | `#ffffff`          | `#151515`                | Top bar                      |
| `--border`         | `rgba(0,0,0,0.07)` | `rgba(255,255,255,0.06)` | All borders                  |
| `--text-primary`   | `#111111`          | `#e8e8e8`                | Primary text                 |
| `--text-secondary` | `#888888`          | `#666666`                | Labels, meta                 |
| `--text-tertiary`  | `#bbbbbb`          | `#444444`                | Muted, placeholders          |
| `--accent`         | `#2563eb`          | `#5b8def`                | Logo, selected ring, buttons |
| `--positive`       | `#16a34a`          | `#4ade80`                | Positive net, income         |
| `--negative`       | `#dc2626`          | `#f87171`                | Negative net                 |
| `--amber`          | `#b45309`          | `#fbbf24`                | Fixed costs                  |

### Category colour coding

| Category       | Bar colour               | Label colour       |
| -------------- | ------------------------ | ------------------ |
| Income         | `--positive`             | `--positive`       |
| Fixed costs    | `--amber`                | `--amber`          |
| Variable costs | `--text-tertiary` (gray) | `--text-secondary` |
| Savings        | `--accent` (blue)        | `--accent`         |

### Typography

- System sans-serif (`-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif`)
- Weights: 400 regular, 500 medium only — never 600/700
- Sentence case everywhere
- Monetary values: `font-variant-numeric: tabular-nums`, right-aligned

### Top bar

- Left: `fluss` logo (accent-coloured `uss`) → year tabs
- Right: `+` add entry · settings icon (opens theme toggle + account)
- Month navigation (`‹ April 2026 ›`) appears when inside a month detail view

### Year overview — month cell

Each cell contains:

1. **Month name** (left) + **net cashflow** (right, coloured positive/negative)
2. Four micro-rows: Income · Fixed · Variable · Savings with right-aligned amounts
3. **Proportional colour bar** (3px, bottom of card) — segments sized proportionally by amount: green (income) · amber (fixed) · gray (variable) · blue (savings)
4. Selected state: `2px solid var(--accent)` ring + subtle accent tint on background
5. Future months: all values `—`, bar empty, opacity 0.38

### Year overview — summary strip

Four stat cards above the grid: YTD net · Avg income · Avg fixed · Avg variable.

### Month detail

- Large net cashflow figure at top, coloured by positive/negative
- One collapsible section per category — header shows category name + total
- Line items: name (left) · provider badge + instalment counter inline · amount (right)
- `+ Add item` row at bottom of each section

### Add/edit modal

Fields: Description · Amount · Category · Provider (None / Klarna / PayPal / Kreditkarte) · Instalment current + total (visible only when provider ≠ None)

---

## Tech Stack

| Layer     | Choice                                         | Notes                                         |
| --------- | ---------------------------------------------- | --------------------------------------------- |
| Framework | Next.js 15 (App Router)                        | Server components by default                  |
| Styling   | Inline styles + CSS custom properties          | No Tailwind utility classes for colour/layout |
| DB        | SQLite via Drizzle ORM                         | WAL mode; `data/fluss.db` on host             |
| Auth      | Auth.js v5                                     | Credentials login; JWT sessions               |
| API       | Next.js Route Handlers                         | `app/api/`                                    |
| Container | Docker multi-stage, multi-arch (amd64 + arm64) |                                               |
| Registry  | GitHub Container Registry (GHCR)               |                                               |
| CI/CD     | GitHub Actions — trigger on `v*` tag           |                                               |
| Export    | `exceljs` (xlsx) + native JSON serialisation   |                                               |

---

## Database Schema

```sql
users         id, email, password_hash, name, created_at
months        id, user_id, year (int), month (1–12), created_at
line_items    id, month_id, user_id,
              category (income|savings|fixed|variable),
              label,
              amount (real),
              provider (none|klarna|paypal|kreditkarte),
              instalment_current (int, nullable),
              instalment_total (int, nullable),
              note (text, nullable),
              created_at
```

Everything scoped to `user_id`. Year is derived from `months.year` — no separate years table needed.

---

## Project Structure

```
fluss/
├── app/
│   ├── (auth)/login/
│   ├── (app)/
│   │   ├── layout.tsx               # Topbar + theme provider
│   │   ├── page.tsx                 # Redirect → current year
│   │   ├── [year]/page.tsx          # Year overview (12-month grid)
│   │   └── [year]/[month]/page.tsx  # Month detail
│   └── api/
│       ├── auth/[...nextauth]/
│       ├── months/
│       └── line-items/
├── components/
│   ├── year/                        # YearGrid, MonthCell, SummaryStrip
│   ├── month/                       # CategorySection, LineItem, AddItemModal
│   └── layout/                      # Topbar, ThemeToggle
├── server/db/
│   ├── schema.ts
│   ├── index.ts
│   └── migrations/
├── lib/
│   ├── auth.ts
│   ├── types.ts
│   └── utils.ts                     # formatEur, calcNet, getCategoryColor
├── Dockerfile
├── docker-compose.yml
└── .github/workflows/release.yml
```

---

## V1 Scope

- [ ] Auth (login, session)
- [ ] Year overview — 12-month grid with category breakdown + colour bar per cell
- [ ] Month detail — line items per category, collapsible sections
- [ ] CRUD for line items (add / edit / delete)
- [ ] Instalment tracking (provider + n/total counter)
- [ ] Light / dark theme toggle, persisted in localStorage
- [ ] Export to xlsx (per year or all) and JSON backup
- [ ] Docker deployment

### Out of scope for V1

- Trends / charts view
- Multi-user UI
- Budget targets / alerts
- Mobile app
- Recurring item automation
- Excel import

---

## Export

Accessible via the settings menu. Two formats:

### Excel (.xlsx)

- One sheet per year, rows grouped by month then category
- Columns: Month · Category · Label · Provider · Instalment · Amount
- Summary row per month (net cashflow)
- Generated server-side using `exceljs`
- Filename: `fluss-export-{year}.xlsx` or `fluss-export-all.xlsx`

### JSON (full backup)

- Complete data dump scoped to the authenticated user
- Structure: `{ exportedAt, user: { email, name }, years: [ { year, months: [ { month, lineItems: [...] } ] } ] }`
- Can be used to restore data or migrate to a new instance
- Filename: `fluss-backup-{YYYY-MM-DD}.json`

### API routes

```
GET /api/export/xlsx?year=2026        # single year
GET /api/export/xlsx                  # all years
GET /api/export/json                  # full backup
```

---

## Deployment

```bash
cp .env.example .env   # AUTH_SECRET, NEXTAUTH_URL, DATABASE_URL
npm install
npm run db:generate && npm run db:migrate
npm run dev
```

Release:

```bash
git tag v0.1.0 && git push origin v0.1.0
```
