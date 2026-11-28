<div align="center">

<img src="./public/images/dashboard-hero.jpg" alt="SpendWise Finance OS Banner" width="100%" />

# SpendWise — Finance OS 2.0

**A local-first personal finance operating system, multi-account ledger, cash flow forecaster, and 18+ financial calculator suite built for speed, precision, and zero-knowledge privacy.**

[![React](https://img.shields.io/badge/React-19-059669?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-0F172A?style=for-the-badge&logo=vite&logoColor=34D399)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-059669?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-Animated-0F172A?style=for-the-badge&logo=framer&logoColor=34D399)](https://www.framer.com/motion/)
[![Tests](https://img.shields.io/badge/Vitest-18%2F18_Passing-10B981?style=for-the-badge&logo=vitest&logoColor=white)](#-testing--verification)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-059669?style=for-the-badge&logo=vercel&logoColor=white)](https://spendwise-ruddy-phi.vercel.app/)

**[Live App: spendwise-ruddy-phi.vercel.app](https://spendwise-ruddy-phi.vercel.app/)**

[Live Demo](https://spendwise-ruddy-phi.vercel.app/) • [Features](#-core-features) • [Calculators](#-financial-calculator-center-18-tools) • [Architecture](#-architecture--project-structure) • [Quick Start](#-quick-start) • [Deploy](#-deploy-to-vercel) • [Privacy & Legal](#-legal-trust--compliance)

</div>

---

## Why SpendWise?

Most personal finance apps require handing over bank credentials, suffer from floating-point rounding bugs, or scatter tools across disconnected spreadsheets. **SpendWise Finance OS 2.0** unifies everyday expense tracking, multi-account balancing, forward forecasting, and institutional-grade financial calculators into a single **client-side, local-first** workspace.

| Pillar | How SpendWise Delivers It |
| :--- | :--- |
| **Zero-Credential Privacy** | 100% local-first (`localStorage` + first-party consent cookie). Never asks for bank logins, UPI PINs, or card CVVs. |
| **Paise-Level Accuracy** | Core aggregations convert INR values into integer minor units (`toPaise` / `fromPaise`) to eliminate IEEE-754 drift. |
| **Overdraft-Safe Accounting** | Internal transfers never inflate income/expenses, and liquid accounts enforce real source-balance limits. |
| **Instant Privacy Mode** | Toggle `₹ •••••` masking globally across KPIs, Safe-to-Spend, Smart Insights, charts, and ledgers in one click. |
| **Zero-`eval()` Math Engine** | Standard & Scientific calculators run on a custom deterministic expression parser (`expressionParser.js`). |

---

## Core Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>Financial Command Center</h3>
      <ul>
        <li><strong>Animated KPI Strip:</strong> Available Balance, Total Income, Total Expenses, and Net Savings with period-over-period comparison deltas.</li>
        <li><strong>Safe-to-Spend Allowance:</strong> Calculates daily spendable cash after reserving upcoming bills and goal commitments.</li>
        <li><strong>Customizable Widgets:</strong> Show or hide dashboard sections with persisted layout preferences.</li>
        <li><strong>Smart Insights &amp; Health Score:</strong> Rule-based analytics and a What-If Purchase Simulator backed by real ledger data.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>Multi-Account Ledger &amp; Planning</h3>
      <ul>
        <li><strong>Accounts &amp; Wallets:</strong> Track Savings, Current, Digital Wallets, Physical Cash, and Credit Card Liabilities separately.</li>
        <li><strong>Undoable Deletions:</strong> Single and bulk transaction deletions include an instant <strong>Undo</strong> toast action.</li>
        <li><strong>Budgets, Goals &amp; Recurring:</strong> Category caps with threshold alerts, savings milestones, and <strong>Recurring Income &amp; Expenses</strong>.</li>
        <li><strong>Debt &amp; Split Engines:</strong> Compare <em>Avalanche vs. Snowball</em> debt payoff and simplify group expense splits.</li>
      </ul>
    </td>
  </tr>
</table>

<div align="center">
  <table>
    <tr>
      <td align="center" width="50%">
        <img src="./public/images/accounts-wallet.jpg" alt="Accounts and Wallets" width="100%" />
        <br /><sub><b>Unified Accounts, Wallets &amp; Overdraft-Protected Transfers</b></sub>
      </td>
      <td align="center" width="50%">
        <img src="./public/images/savings-growth.jpg" alt="Savings Goals and Growth" width="100%" />
        <br /><sub><b>Goal-Based Savings Milestones &amp; Wealth Projections</b></sub>
      </td>
    </tr>
  </table>
</div>

---

## Financial Calculator Center (18+ Tools)

Every calculator includes real-time slider + numeric validation, interactive Recharts visualizations, transparent formulas, and one-click history/favorites saving.

| Category | Included Calculators |
| :--- | :--- |
| **Daily &amp; Commercial** | Standard &amp; Scientific Calculator (zero `eval()`), Percentage, GST, Discount, Profit Margin vs. Markup |
| **Loans &amp; Credit** | EMI, Home Loan, Car Loan, Personal Loan, Education Loan, Loan Comparison, **Loan Affordability (FOIR)**, **Loan Prepayment** |
| **Wealth &amp; Planning** | SIP, Lumpsum, Compound Interest, Simple Interest, Fixed Deposit (FD), Recurring Deposit (RD), Inflation, CAGR, **Investment Return (Expense Ratio)**, Retirement, Emergency Fund, Net Worth, Budget Rule Planner |

---

## Architecture & Project Structure

```text
expencetracker/
├── public/
│   ├── favicon.svg                    # SpendWise vector brand icon
│   └── images/                        # High-resolution fintech visual assets
├── src/
│   ├── assets/                        # Brand logo & SVG mark components
│   ├── components/
│   │   ├── calculators/               # Shared CalculatorShell & SliderField
│   │   ├── illustrations/             # Bespoke empty-state, banner & avatar SVGs
│   │   ├── ui/                        # AnimatedNumber, Card, StatCard, Toast, Modal, VisualHeroBanner
│   │   ├── CommandPalette.jsx         # Ctrl+K global command launcher
│   │   ├── CookieConsentBanner.jsx    # First-party cookie & localStorage consent manager
│   │   ├── ErrorBoundary.jsx          # Route-level resilience boundary
│   │   ├── GlobalLedgerSearch.jsx     # Live grouped autocomplete search (/)
│   │   ├── LegalDocumentLayout.jsx    # Shared Trust & Legal Center layout + TOC
│   │   └── NotificationCenter.jsx     # Filterable alerts & renewal reminders
│   ├── context/
│   │   └── FinanceContext.jsx         # Central state, paise math, undo queue & Privacy Mode
│   ├── layouts/
│   │   └── AppLayout.jsx              # Responsive navbar, mobile drawer, offline banner & footer
│   ├── pages/
│   │   ├── calculators/               # 18+ calculator views + Hub, History & Favorites
│   │   ├── DashboardPage.jsx          # Main Financial Overview
│   │   ├── TransactionsPage.jsx       # Ledger with URL-synced filters, CSV & Excel (.xls) export
│   │   ├── AccountsPage.jsx           # Earned money deposits & overdraft-safe transfers
│   │   ├── BudgetsPage.jsx            # Category budgets & threshold alerts
│   │   ├── GoalsPage.jsx              # Savings goals & monthly allocation planner
│   │   ├── RecurringPage.jsx          # Recurring expenses & income scheduler
│   │   ├── CashFlowForecastPage.jsx   # 30/60/90-day liquidity projection
│   │   └── ...                        # Debts, Split Expenses, Reports, Insights, Legal Suite
│   ├── routes/
│   │   ├── calculatorRegistry.js      # Metadata & routing table for all calculators
│   │   └── navigationConfig.js        # Section menus, breadcrumbs & route titles
│   ├── services/
│   │   ├── mockApi.js                 # Storage abstraction & v1 -> v2 schema migration
│   │   └── seedData.js                # Realistic INR starter dataset
│   ├── test/
│   │   └── spendwise.test.jsx         # 18 Vitest unit & integration specs
│   └── utils/
│       ├── calculatorEngine.js        # Financial formulas (EMI, FOIR, SIP, CAGR, etc.)
│       ├── cookieConsent.js           # First-party cookie & consent storage helper
│       ├── expressionParser.js        # Safe deterministic math expression evaluator
│       ├── financeEngine.js           # Paise-precision totals, budgets, Safe-to-Spend & health
│       └── formatters.js              # en-IN currency formatting, Privacy Mode, CSV & Excel export
├── vercel.json                        # SPA fallback rewrites, security headers & asset caching
└── vite.config.js                     # Route code-splitting & manual chunk optimization
```

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Open Global Command Palette (navigate, toggle theme, toggle Privacy Mode) |
| `/` | Focus Global Ledger Search bar |
| `Esc` | Close active dropdowns, modals, or search results |
| `Enter` / `=` | Evaluate expression in Standard &amp; Scientific Calculators |

---

## Quick Start

### Prerequisites
- **Node.js** `18+` and **npm** `9+`

### 1. Clone & Install
```bash
git clone https://github.com/Manthan-Makwana/Syntecxhub_Project_ExpenseTracker.git
cd Syntecxhub_Project_ExpenseTracker
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Build for Production
```bash
npm run build
npm run preview
```

---

## Testing & Verification

SpendWise includes a Vitest + React Testing Library suite covering mathematical engines, IEEE-754 paise precision, overdraft protections, Privacy Mode masking, Undo deletion, calculators, legal routes, and cookie consent persistence:

```bash
npm test
```

---

## Legal, Trust & Compliance

SpendWise ships with an integrated **Trust & Legal Center** accessible from the footer and Preferences menu:

- **Privacy Policy** (`/privacy-policy`) — DPDP Act 2023 (India) & GDPR-aligned data inventory and local custody guarantees.
- **Terms & Conditions** (`/terms`) — Platform usage, ledger accuracy, transfer guards, and liability terms.
- **Security & Data Architecture** (`/security`) — Zero-credential architecture, paise math, and deterministic parsing.
- **Cookie & Storage Policy** (`/cookies`) — Exact inventory of `localStorage` keys and the first-party `spendwise_consent` cookie.
- **Financial Disclaimer** (`/disclaimer`) — Explicit calculator formulas, assumptions, and non-advisory disclosures.

---

## Deploy to Vercel

**Live Production Deployment:** [https://spendwise-ruddy-phi.vercel.app/](https://spendwise-ruddy-phi.vercel.app/)

This repository is pre-configured with [`vercel.json`](./vercel.json) for React Router SPA rewrites, security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`), and immutable `/assets/*` caching.

<div align="left">

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FManthan-Makwana%2FSyntecxhub_Project_ExpenseTracker)

</div>

Or deploy manually via CLI:
```bash
npm i -g vercel
vercel --prod
```

---

<div align="center">
  <sub>Built with precision for personal finance clarity • <b>SpendWise Finance OS 2.0</b></sub>
</div>
