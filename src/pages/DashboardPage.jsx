import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  PiggyBank,
  Repeat,
  SlidersHorizontal,
  Target,
  Wallet,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FinancialHealthCard } from '../components/FinancialHealthCard';
import { EmptyTransactionsIllustration } from '../components/illustrations/FinanceIllustrations';
import { SafeToSpendCard } from '../components/SafeToSpendCard';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { VisualHeroBanner } from '../components/ui/VisualHeroBanner';
import { useFinance } from '../hooks/useFinance';
import {
  computeSummaryTotals,
  filterTransactionsByPeriod,
} from '../utils/financeEngine';
import {
  formatDate,
  formatINR,
  getMonthKey,
  getMonthLabel,
  getTodayIso,
} from '../utils/formatters';

const PERIOD_OPTIONS = [
  { id: 'month', label: 'This Month' },
  { id: 'week', label: 'This Week' },
  { id: 'last_month', label: 'Last Month' },
  { id: 'year', label: 'This Year' },
  { id: 'custom', label: 'Custom Range' },
];

const WIDGET_PREFS_KEY = 'spendwise_dashboard_widgets_v1';

const DEFAULT_WIDGETS = {
  kpis: true,
  pulse: true,
  charts: true,
  activity: true,
  planning: true,
};

const WIDGET_LABELS = [
  { id: 'kpis', label: 'KPI Summary Strip' },
  { id: 'pulse', label: 'Safe-to-Spend & Health Score' },
  { id: 'charts', label: 'Income vs Expenses & Category Charts' },
  { id: 'activity', label: 'Recent Activity & Smart Insights' },
  { id: 'planning', label: 'Budgets, Renewals & Savings Goals' },
];

function getPreviousPeriodTransactions(transactions, period, customRange = {}) {
  const ref = new Date();
  if (period === 'month') {
    return filterTransactionsByPeriod(transactions, 'last_month', {}, ref);
  }
  if (period === 'last_month') {
    const twoMonthsAgo = new Date(ref.getFullYear(), ref.getMonth() - 2, 1);
    const key = getTodayIso(twoMonthsAgo).slice(0, 7);
    return transactions.filter((t) => getMonthKey(t.date) === key);
  }
  if (period === 'week') {
    const start = new Date(ref);
    const dayOfWeek = start.getDay();
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    start.setDate(start.getDate() - diffToMonday - 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    const startIso = getTodayIso(start);
    const endIso = getTodayIso(end);
    return transactions.filter((t) => t.date >= startIso && t.date <= endIso);
  }
  if (period === 'year') {
    const prevYear = String(ref.getFullYear() - 1);
    return transactions.filter((t) => t.date.startsWith(prevYear));
  }
  if (period === 'custom' && customRange.start && customRange.end) {
    const startMs = new Date(customRange.start).getTime();
    const endMs = new Date(customRange.end).getTime();
    if (Number.isFinite(startMs) && Number.isFinite(endMs) && endMs >= startMs) {
      const span = endMs - startMs + 24 * 60 * 60 * 1000;
      const prevEnd = getTodayIso(new Date(startMs - 24 * 60 * 60 * 1000));
      const prevStart = getTodayIso(new Date(startMs - span));
      return transactions.filter((t) => t.date >= prevStart && t.date <= prevEnd);
    }
  }
  return [];
}

function formatComparisonDelta(current, previous, invertFavorable = false) {
  if (previous <= 0) {
    return current > 0 ? { label: 'New vs prev', tone: 'neutral' } : null;
  }
  const pct = ((current - previous) / previous) * 100;
  const rounded = Math.round(pct);
  const sign = rounded > 0 ? '+' : '';
  const isGood = invertFavorable ? rounded <= 0 : rounded >= 0;
  return {
    label: `${sign}${rounded}% vs prev`,
    tone: rounded === 0 ? 'neutral' : isGood ? 'success' : 'danger',
  };
}

export function DashboardPage() {
  const {
    transactions,
    categories,
    budgetStatuses,
    goals,
    recurring,
    safeToSpend,
    insights,
    healthScore,
    resetDemoData,
  } = useFinance();

  const navigate = useNavigate();
  const [period, setPeriod] = useState('month');
  const [customRange, setCustomRange] = useState({
    start: '2026-11-01',
    end: '2026-11-27',
  });
  const [widgetMenuOpen, setWidgetMenuOpen] = useState(false);
  const [visibleWidgets, setVisibleWidgets] = useState(() => {
    try {
      const raw = window.localStorage.getItem(WIDGET_PREFS_KEY);
      return raw ? { ...DEFAULT_WIDGETS, ...JSON.parse(raw) } : DEFAULT_WIDGETS;
    } catch {
      return DEFAULT_WIDGETS;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(WIDGET_PREFS_KEY, JSON.stringify(visibleWidgets));
    } catch {
      // Ignore storage failures
    }
  }, [visibleWidgets]);

  const periodTransactions = useMemo(
    () => filterTransactionsByPeriod(transactions, period, customRange),
    [transactions, period, customRange]
  );

  const prevPeriodTransactions = useMemo(
    () => getPreviousPeriodTransactions(transactions, period, customRange),
    [transactions, period, customRange]
  );

  const periodTotals = useMemo(
    () => computeSummaryTotals(periodTransactions),
    [periodTransactions]
  );

  const prevPeriodTotals = useMemo(
    () => computeSummaryTotals(prevPeriodTransactions),
    [prevPeriodTransactions]
  );

  const comparisons = useMemo(
    () => ({
      income: formatComparisonDelta(periodTotals.totalIncome, prevPeriodTotals.totalIncome, false),
      expenses: formatComparisonDelta(
        periodTotals.totalExpenses,
        prevPeriodTotals.totalExpenses,
        true
      ),
      savings: formatComparisonDelta(periodTotals.netSavings, prevPeriodTotals.netSavings, false),
    }),
    [periodTotals, prevPeriodTotals]
  );

  // Overall liquid balance across all recorded transactions
  const allTimeTotals = useMemo(
    () => computeSummaryTotals(transactions),
    [transactions]
  );

  // Monthly Income vs Expense chart across available months
  const monthlyChartData = useMemo(() => {
    const map = new Map();
    for (const txn of transactions) {
      const monthKey = getMonthKey(txn.date);
      if (!monthKey) continue;
      const entry = map.get(monthKey) || {
        monthKey,
        month: getMonthLabel(monthKey),
        income: 0,
        expenses: 0,
      };
      if (txn.type === 'income') entry.income += txn.amount;
      else entry.expenses += txn.amount;
      map.set(monthKey, entry);
    }
    return Array.from(map.values()).sort((a, b) =>
      a.monthKey.localeCompare(b.monthKey)
    );
  }, [transactions]);

  // Expense distribution by category for selected period
  const categoryChartData = useMemo(() => {
    const colorMap = new Map(categories.map((c) => [c.name, c.color]));
    const totals = new Map();
    for (const txn of periodTransactions) {
      if (txn.type !== 'expense') continue;
      totals.set(txn.category, (totals.get(txn.category) || 0) + txn.amount);
    }
    return Array.from(totals.entries())
      .map(([name, value]) => ({
        name,
        value,
        color: colorMap.get(name) || '#0F766E',
      }))
      .sort((a, b) => b.value - a.value);
  }, [periodTransactions, categories]);

  const recentTransactions = useMemo(
    () =>
      [...periodTransactions]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5),
    [periodTransactions]
  );

  const upcomingPayments = useMemo(
    () =>
      [...recurring]
        .sort((a, b) => a.nextPaymentDate.localeCompare(b.nextPaymentDate))
        .slice(0, 4),
    [recurring]
  );

  const overallBudgetTotals = useMemo(() => {
    const allocated = budgetStatuses.reduce((s, b) => s + b.amount, 0);
    const spent = budgetStatuses.reduce((s, b) => s + b.spent, 0);
    const pct = allocated > 0 ? Math.min((spent / allocated) * 100, 100) : 0;
    return { allocated, spent, pct };
  }, [budgetStatuses]);

  return (
    <div className="space-y-6">
      <VisualHeroBanner
        eyebrow="SpendWise Finance OS 2.0"
        title="Your Personal Wealth & Cash Flow Command Center"
        description="Track real-time balances across bank accounts, wallets, budgets, and goals with paise-level accuracy and local-first privacy."
        imageSrc="/images/dashboard-hero.jpg"
        imageAlt="SpendWise financial analytics and digital wallet overview illustration"
        actions={
          <>
            <Button size="sm" onClick={() => navigate('/transactions/new')}>
              + Add Transaction
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate('/reports')}>
              View Reports
            </Button>
            {transactions.length === 0 && (
              <Button variant="ghost" size="sm" onClick={() => void resetDemoData()}>
                Load Sample Data
              </Button>
            )}
          </>
        }
      />

      {/* Period Filters & Widget Customizer */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 dark:border-[#1E293B] dark:bg-[#111827]">
        <div className="flex flex-wrap items-center gap-1.5">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPeriod(opt.id)}
              className={`h-8 rounded-lg px-3 text-xs font-medium transition-colors ${
                period === opt.id
                  ? 'bg-[#059669] text-white dark:bg-[#10B981] dark:text-[#0B1120]'
                  : 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {period === 'custom' && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="flex items-center gap-1.5 text-[#64748B]">
                <span>From</span>
                <input
                  type="date"
                  value={customRange.start}
                  onChange={(e) =>
                    setCustomRange((prev) => ({ ...prev, start: e.target.value }))
                  }
                  className="h-8 rounded-lg border border-[#E2E8F0] bg-white px-2 text-xs text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
                />
              </label>
              <label className="flex items-center gap-1.5 text-[#64748B]">
                <span>To</span>
                <input
                  type="date"
                  value={customRange.end}
                  onChange={(e) =>
                    setCustomRange((prev) => ({ ...prev, end: e.target.value }))
                  }
                  className="h-8 rounded-lg border border-[#E2E8F0] bg-white px-2 text-xs text-[#0F172A] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#F8FAFC]"
                />
              </label>
            </div>
          )}

          <div className="relative">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setWidgetMenuOpen((o) => !o)}
              aria-expanded={widgetMenuOpen}
            >
              <SlidersHorizontal size={13} aria-hidden="true" />
              Customize Widgets
            </Button>

            {widgetMenuOpen && (
              <div className="absolute right-0 z-30 mt-2 w-72 rounded-xl border border-[#E2E8F0] bg-white p-3 shadow-lg dark:border-[#1E293B] dark:bg-[#111827]">
                <div className="mb-2 flex items-center justify-between border-b border-[#E2E8F0] pb-2 dark:border-[#1E293B]">
                  <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Dashboard Sections
                  </span>
                  <button
                    type="button"
                    onClick={() => setVisibleWidgets(DEFAULT_WIDGETS)}
                    className="text-[11px] font-medium text-[#059669] hover:underline"
                  >
                    Reset
                  </button>
                </div>
                <div className="space-y-1.5">
                  {WIDGET_LABELS.map((w) => (
                    <label
                      key={w.id}
                      className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-xs hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]"
                    >
                      <span>{w.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(visibleWidgets[w.id])}
                        onChange={(e) =>
                          setVisibleWidgets((prev) => ({
                            ...prev,
                            [w.id]: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 rounded accent-[#059669]"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      {visibleWidgets.kpis && (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          aria-label="Key financial metrics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <StatCard
            label="Available Balance"
            value={<AnimatedNumber value={allTimeTotals.availableBalance} />}
            subtext="Cumulative liquid net position"
            icon={Wallet}
            tone="primary"
          />
          <StatCard
            label="Total Income"
            value={<AnimatedNumber value={periodTotals.totalIncome} />}
            subtext={`${periodTransactions.filter((t) => t.type === 'income').length} inflow entries`}
            icon={ArrowDownLeft}
            tone="success"
            badge={
              comparisons.income ? (
                <Badge tone={comparisons.income.tone}>{comparisons.income.label}</Badge>
              ) : null
            }
          />
          <StatCard
            label="Total Expenses"
            value={<AnimatedNumber value={periodTotals.totalExpenses} />}
            subtext={`${periodTransactions.filter((t) => t.type === 'expense').length} outflow entries`}
            icon={ArrowUpRight}
            tone="danger"
            badge={
              comparisons.expenses ? (
                <Badge tone={comparisons.expenses.tone}>{comparisons.expenses.label}</Badge>
              ) : null
            }
          />
          <StatCard
            label="Net Period Savings"
            value={<AnimatedNumber value={periodTotals.netSavings} />}
            subtext={
              periodTotals.totalIncome > 0
                ? `${Math.max(0, Math.round(periodTotals.savingsRate))}% savings rate`
                : 'No income in selected period'
            }
            icon={PiggyBank}
            badge={
              comparisons.savings ? (
                <Badge tone={comparisons.savings.tone}>{comparisons.savings.label}</Badge>
              ) : null
            }
          />
        </motion.section>
      )}

      {/* Safe to Spend & Financial Health Score */}
      {visibleWidgets.pulse && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <SafeToSpendCard safeToSpend={safeToSpend} />
          <FinancialHealthCard healthScore={healthScore} compact />
        </div>
      )}

      {/* Charts Row */}
      {visibleWidgets.charts && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card
            className="lg:col-span-2"
            title="Monthly Income vs Expenses"
            subtitle="Cashflow comparison across recorded months"
            action={
              <Link
                to="/reports"
                className="text-xs font-medium text-[#059669] hover:underline dark:text-[#10B981]"
              >
                Full Reports
              </Link>
            }
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyChartData} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis
                    tick={{ fontSize: 12, fill: '#64748B' }}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    formatter={(value) => formatINR(value)}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="income" name="Income" fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses" fill="#0F172A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card
            title="Expense Distribution"
            subtitle="Spending share by category"
            action={
              <Link
                to="/categories"
                className="text-xs font-medium text-[#059669] hover:underline dark:text-[#10B981]"
              >
                Categories
              </Link>
            }
          >
            {categoryChartData.length === 0 ? (
              <p className="py-16 text-center text-xs text-[#64748B]">
                No expenses recorded in this period.
              </p>
            ) : (
              <div className="space-y-3">
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryChartData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={48}
                        outerRadius={76}
                        paddingAngle={2}
                      >
                        {categoryChartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatINR(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="space-y-1.5 text-xs">
                  {categoryChartData.slice(0, 5).map((cat) => (
                    <li key={cat.name} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 truncate">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="truncate">{cat.name}</span>
                      </span>
                      <span className="font-medium tabular-nums">
                        {formatINR(cat.value)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Bottom Workspace Grid */}
      {visibleWidgets.activity && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Recent Transactions */}
          <Card
            className="lg:col-span-2"
            title="Recent Transactions"
            subtitle="Latest activity in the selected period"
            action={
              <Link
                to="/transactions"
                className="text-xs font-medium text-[#059669] hover:underline dark:text-[#10B981]"
              >
                View All
              </Link>
            }
          >
            {recentTransactions.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center">
                <EmptyTransactionsIllustration className="mb-2 h-20 w-28" />
                <p className="text-xs text-[#64748B]">No transactions in this range.</p>
                <Button
                  size="sm"
                  className="mt-3"
                  onClick={() => navigate('/transactions/new')}
                >
                  Record Transaction
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                {recentTransactions.map((txn) => (
                  <li key={txn.id}>
                    <Link
                      to={`/transactions/${txn.id}`}
                      className="flex items-center justify-between gap-3 py-3 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                          {txn.title}
                        </p>
                        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                          {txn.category} · {txn.paymentMethod} · {formatDate(txn.date, 'short')}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 text-sm font-semibold tabular-nums ${
                          txn.type === 'income' ? 'text-[#059669] dark:text-[#34D399]' : 'text-[#0F172A] dark:text-[#F8FAFC]'
                        }`}
                      >
                        {txn.type === 'income' ? '+' : '−'}
                        {formatINR(txn.amount)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Smart Financial Recommendations */}
          <Card
            title="Smart Insights"
            subtitle="Rule-based observations from your ledger"
            action={
              <Link
                to="/insights"
                className="text-xs font-medium text-[#059669] hover:underline dark:text-[#10B981]"
              >
                Explore &amp; Simulate
              </Link>
            }
          >
            <ul className="space-y-3">
              {insights.slice(0, 4).map((ins) => (
                <li
                  key={ins.id}
                  className="rounded-lg border border-[#E2E8F0] p-3 dark:border-[#1E293B]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      {ins.title}
                    </p>
                    <Badge
                      tone={
                        ins.severity === 'danger'
                          ? 'danger'
                          : ins.severity === 'warning'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {ins.metric}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {ins.description}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {/* Planning Strip: Budgets, Upcoming Recurring, Savings Goals */}
      {visibleWidgets.planning && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card
            title="Monthly Budget Utilization"
            subtitle={`${formatINR(overallBudgetTotals.spent)} of ${formatINR(overallBudgetTotals.allocated)} used`}
            action={
              <Link
                to="/budgets"
                className="text-xs font-medium text-[#059669] hover:underline dark:text-[#10B981]"
              >
                Manage
              </Link>
            }
          >
            <div className="space-y-3">
              {budgetStatuses.slice(0, 4).map((b) => {
                const barColor =
                  b.status === 'exceeded'
                    ? 'bg-[#DC2626]'
                    : b.status === 'warning'
                      ? 'bg-[#D97706]'
                      : 'bg-[#059669]';
                return (
                  <div key={b.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">{b.name}</span>
                      <span className="tabular-nums text-[#64748B]">
                        {Math.round(b.percentage)}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0] dark:bg-[#1E293B]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(b.percentage, 100)}%` }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        className={`h-full rounded-full ${barColor}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card
            title="Upcoming Recurring"
            subtitle="Next scheduled subscriptions, bills & income"
            action={
              <Link
                to="/recurring"
                className="text-xs font-medium text-[#059669] hover:underline dark:text-[#10B981]"
              >
                Schedule
              </Link>
            }
          >
            <ul className="space-y-2.5">
              {upcomingPayments.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs dark:border-[#1E293B]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Repeat size={14} className="shrink-0 text-[#059669]" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{item.name}</p>
                      <p className="text-[#64748B]">Due {formatDate(item.nextPaymentDate, 'short')}</p>
                    </div>
                  </div>
                  <span className="font-semibold tabular-nums">{formatINR(item.amount)}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card
            title="Savings Goals Progress"
            subtitle="Dedicated targets separated from expenses"
            action={
              <Link
                to="/goals"
                className="text-xs font-medium text-[#059669] hover:underline dark:text-[#10B981]"
              >
                View Goals
              </Link>
            }
          >
            <div className="space-y-3">
              {goals.slice(0, 3).map((goal) => {
                const pct =
                  goal.targetAmount > 0
                    ? Math.min((goal.savedAmount / goal.targetAmount) * 100, 100)
                    : 0;
                return (
                  <div key={goal.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Target size={13} className="text-[#059669]" />
                        {goal.name}
                      </span>
                      <span className="tabular-nums text-[#64748B]">
                        {Math.round(pct)}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0] dark:bg-[#1E293B]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        className="h-full rounded-full bg-[#059669] dark:bg-[#10B981]"
                      />
                    </div>
                    <p className="text-[11px] tabular-nums text-[#64748B]">
                      {formatINR(goal.savedAmount)} saved of {formatINR(goal.targetAmount)}
                    </p>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
