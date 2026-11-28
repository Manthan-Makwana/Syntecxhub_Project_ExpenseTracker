# SpendWise — Finance OS 2.0

A modern, local-first personal finance management platform built with **React 19**, **Vite**, **Tailwind CSS v4**, **Framer Motion**, and **Recharts**. Designed with a commercial SaaS architecture, SpendWise combines multi-account ledger tracking, proactive budgeting, cash flow forecasting, 18+ financial calculators, and a complete Legal & Trust Center—all running privately in your browser with integer paise-level accounting precision.

---

## Key Features

### Financial Overview & Command Center
- **Real-Time KPI Strip**: Available Balance, Total Income, Total Expenses, and Net Period Savings with animated counters and period-over-period comparison badges (`This Month`, `This Week`, `Last Month`, `This Year`, `Custom Range`).
- **Safe-to-Spend Daily Allowance**: Automatically reserves upcoming recurring bills and goal allocations to calculate how much you can safely spend per day.
- **Customizable Dashboard Widgets**: Toggle individual dashboard sections on/off with preferences persisted locally.
- **Privacy Mode (`₹ •••••`)**: Instantly mask all currency amounts across KPIs, insights, charts, and ledgers from the top navbar or Command Palette (`Ctrl + K`).

### Multi-Account Ledger & Transactions
- **Accounts & Wallets**: Manage Savings/Current Bank Accounts, Digital Wallets, Physical Cash, and Credit Card Liabilities.
- **Earned Income & Internal Transfers**: Record income directly into any account or transfer between accounts with built-in **source-balance overdraft protection** (transfers never inflate income or expense totals).
- **Advanced Transaction Ledger**: URL-synced search & filters, bulk actions, duplicate detection, receipt metadata, **Undo accidental deletion**, and **CSV / Excel (`.xls`)** export.

### Planning, Insights & Forecasting
- **Category Budgets & Alerts**: Track real-time budget utilization with configurable threshold alerts.
- **Savings Goals & Recurring Schedules**: Manage both **Recurring Expenses** and **Recurring Income** with one-click payment/receipt recording and calendar reminders.
- **Debt Manager & Split Expenses**: Compare **Debt Avalanche vs. Snowball** payoff strategies and simplify group shared balances.
- **30 / 60 / 90-Day Cash Flow Forecast**: Project future liquidity and spot low-balance dates early.
- **Rule-Based Smart Insights & Financial Health Score**: Deterministic insights and a What-If Purchase Simulator backed by your actual ledger.

### Financial Calculator Center (18+ Tools)
- **Daily & Commercial**: Standard & Scientific Calculator (deterministic parser, zero `eval()`), Percentage, GST, Discount, Profit Margin vs. Markup.
- **Loans & Debt**: EMI, Home Loan, Car Loan, Personal Loan, Education Loan, Loan Comparison, **Loan Affordability (FOIR)**, and **Loan Prepayment**.
- **Wealth & Planning**: SIP, Lumpsum, Compound Interest, Simple Interest, Fixed Deposit (FD), Recurring Deposit (RD), Inflation, CAGR, **Investment Return (with expense ratio)**, Retirement, Emergency Fund, Net Worth, and Budget Rule Planner.
- **Favorites & History**: Save calculations, rename snapshots, and pin favorite tools.

### Production UX, Legal & Security
- **Global Command Palette (`Ctrl + K`)** and **Quick Ledger Search (`/`)** with live grouped autocomplete.
- **Offline Status Indicator** and **ErrorBoundary** route protection.
- **Cookie & Local Storage Consent Banner** with first-party cookie (`spendwise_consent`) and granular preference controls.
- **Legal & Trust Center**: Elaborate [Privacy Policy](/privacy-policy), [Terms & Conditions](/terms), [Security & Data Architecture](/security), [Cookie & Storage Policy](/cookies), and [Financial Disclaimer](/disclaimer).

---

## Tech Stack

- **Frontend**: React 19, React Router v7, Tailwind CSS v4
- **Animations**: Framer Motion (`MotionConfig reducedMotion="user"`)
- **Charts & Icons**: Recharts, Lucide React
- **Testing**: Vitest, React Testing Library, JSDOM
- **Build & Hosting**: Vite 6, Vercel (`vercel.json` SPA rewrites & security headers)

---

## Getting Started

### Prerequisites
- Node.js 18+ and `npm`

### Installation & Local Development
```bash
git clone https://github.com/Manthan-Makwana/Syntecxhub_Project_ExpenseTracker.git
cd Syntecxhub_Project_ExpenseTracker
npm install
npm run dev
```

### Run Tests
```bash
npm test
```

### Production Build
```bash
npm run build
npm run preview
```

---

## Local-First Storage Architecture

SpendWise stores data locally in your browser's `localStorage` under `spendwise_db_v1` (with automatic schema migration from v1) alongside UI preference keys (`spendwise_nav_prefs_v1`, `spendwise_dashboard_widgets_v1`, and `spendwise_consent_prefs_v1`). Use **Settings → Data Management** to export full JSON backups or import CSV/JSON records anytime.

---

## Deploying to Vercel

This repository includes a pre-configured `vercel.json` with SPA route rewrites, HTTP security headers, and immutable asset caching:

1. Import this GitHub repository at [vercel.com/new](https://vercel.com/new).
2. Keep the auto-detected **Vite** framework preset (`npm run build` → `dist`).
3. Click **Deploy**.
