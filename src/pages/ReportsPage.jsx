import { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyReportsIllustration } from '../components/illustrations/FinanceIllustrations';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { StatCard } from '../components/ui/StatCard';
import { useFinance } from '../hooks/useFinance';
import { computeSummaryTotals } from '../utils/financeEngine';
import {
  exportTransactionsCsv,
  exportTransactionsExcel,
  formatINR,
  getMonthKey,
  getMonthLabel,
} from '../utils/formatters';

export function ReportsPage() {
  const { transactions, categories, budgetStatuses, goals } = useFinance();

  const [dateRange, setDateRange] = useState({
    start: '2026-09-01',
    end: '2026-11-30',
  });

  const filtered = useMemo(
    () =>
      transactions.filter((t) => {
        if (dateRange.start && t.date < dateRange.start) return false;
        if (dateRange.end && t.date > dateRange.end) return false;
        return true;
      }),
    [transactions, dateRange]
  );

  const summary = useMemo(() => computeSummaryTotals(filtered), [filtered]);

  const dailyAverage = useMemo(() => {
    const start = new Date(dateRange.start);
    const end = new Date(dateRange.end);
    const days = Math.max(Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1, 1);
    return Math.round(summary.totalExpenses / days);
  }, [summary.totalExpenses, dateRange]);

  const monthlyTrend = useMemo(() => {
    const map = new Map();
    for (const txn of filtered) {
      const mk = getMonthKey(txn.date);
      const entry = map.get(mk) || {
        monthKey: mk,
        month: getMonthLabel(mk),
        income: 0,
        expenses: 0,
        savings: 0,
      };
      if (txn.type === 'income') entry.income += txn.amount;
      else entry.expenses += txn.amount;
      entry.savings = Math.max(entry.income - entry.expenses, 0);
      map.set(mk, entry);
    }
    return Array.from(map.values()).sort((a, b) =>
      a.monthKey.localeCompare(b.monthKey)
    );
  }, [filtered]);

  const categoryBreakdown = useMemo(() => {
    const colorMap = new Map(categories.map((c) => [c.name, c.color]));
    const map = new Map();
    for (const txn of filtered) {
      if (txn.type !== 'expense') continue;
      map.set(txn.category, (map.get(txn.category) || 0) + txn.amount);
    }
    return Array.from(map.entries())
      .map(([name, value]) => ({
        name,
        value,
        color: colorMap.get(name) || '#0F766E',
      }))
      .sort((a, b) => b.value - a.value);
  }, [filtered, categories]);

  const paymentMethodAnalysis = useMemo(() => {
    const map = new Map();
    for (const txn of filtered) {
      if (txn.type !== 'expense') continue;
      const entry = map.get(txn.paymentMethod) || {
        method: txn.paymentMethod,
        total: 0,
        count: 0,
      };
      entry.total += txn.amount;
      entry.count += 1;
      map.set(txn.paymentMethod, entry);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [filtered]);

  const savingsProgressTotal = useMemo(() => {
    const saved = goals.reduce((s, g) => s + g.savedAmount, 0);
    const target = goals.reduce((s, g) => s + g.targetAmount, 0);
    return {
      saved,
      target,
      pct: target > 0 ? Math.round((saved / target) * 100) : 0,
    };
  }, [goals]);

  const inputClass =
    'h-9 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs text-[#182230] dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E7EC] bg-white p-4 dark:border-[#233040] dark:bg-[#121A23]">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-1.5">
            <span className="text-[#667085]">From</span>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) =>
                setDateRange((p) => ({ ...p, start: e.target.value }))
              }
              className={inputClass}
            />
          </label>
          <label className="flex items-center gap-1.5">
            <span className="text-[#667085]">To</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) =>
                setDateRange((p) => ({ ...p, end: e.target.value }))
              }
              className={inputClass}
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              exportTransactionsCsv(filtered, 'spendwise-financial-report.csv')
            }
            disabled={filtered.length === 0}
          >
            <Download size={14} /> Export CSV
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              exportTransactionsExcel(filtered, 'spendwise-financial-report.xls')
            }
            disabled={filtered.length === 0}
          >
            <FileSpreadsheet size={14} /> Export Excel
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Printer size={14} /> Print PDF Report
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          illustration={<EmptyReportsIllustration />}
          title="No transactions in this report range"
          description="Widen your start and end dates to generate category, trend, and PDF summaries."
        />
      ) : (
        <>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Period Income" value={formatINR(summary.totalIncome)} tone="success" />
        <StatCard label="Period Expenses" value={formatINR(summary.totalExpenses)} tone="danger" />
        <StatCard label="Daily Avg Spend" value={formatINR(dailyAverage)} tone="primary" />
        <StatCard
          label="Goals Funded"
          value={`${savingsProgressTotal.pct}%`}
          subtext={`${formatINR(savingsProgressTotal.saved)} / ${formatINR(savingsProgressTotal.target)}`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Monthly Spending & Savings Trend" subtitle="Month-to-month cashflow trajectory">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#667085' }} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#667085' }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(value) => formatINR(value)} />
                <Line
                  type="monotone"
                  dataKey="income"
                  name="Income"
                  stroke="#16A34A"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#DC2626"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="savings"
                  name="Net Savings"
                  stroke="#0F766E"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Payment Method Analysis" subtitle="Outflow breakdown by channel">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={paymentMethodAnalysis} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#667085' }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <YAxis
                  type="category"
                  dataKey="method"
                  width={100}
                  tick={{ fontSize: 12, fill: '#667085' }}
                />
                <Tooltip formatter={(value) => formatINR(value)} />
                <Bar dataKey="total" name="Spent" fill="#0F766E" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card title="Category-Wise Expenses" subtitle="Distribution across selected dates">
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={80}
                  >
                    {categoryBreakdown.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatINR(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="space-y-2 text-xs">
              {categoryBreakdown.map((c) => (
                <li key={c.name} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: c.color }}
                    />
                    <span className="truncate">{c.name}</span>
                  </span>
                  <span className="font-semibold tabular-nums">{formatINR(c.value)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card title="Budget Performance Summary" subtitle="Actual utilization vs configured limits">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E4E7EC] text-[#667085] dark:border-[#233040]">
                <tr>
                  <th className="py-2">Budget</th>
                  <th className="py-2 text-right">Limit</th>
                  <th className="py-2 text-right">Spent</th>
                  <th className="py-2 text-right">Utilization</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC] dark:divide-[#233040]">
                {budgetStatuses.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2.5 font-medium">{b.name}</td>
                    <td className="py-2.5 text-right tabular-nums">{formatINR(b.amount)}</td>
                    <td className="py-2.5 text-right tabular-nums">{formatINR(b.spent)}</td>
                    <td
                      className={`py-2.5 text-right font-semibold tabular-nums ${
                        b.status === 'exceeded'
                          ? 'text-[#DC2626]'
                          : b.status === 'warning'
                            ? 'text-[#D97706]'
                            : 'text-[#16A34A]'
                      }`}
                    >
                      {Math.round(b.percentage)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
        </>
      )}
    </div>
  );
}
