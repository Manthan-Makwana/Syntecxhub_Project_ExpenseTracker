import { useCallback, useMemo, useRef, useState } from 'react';
import { CreditCard, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { StatCard } from '../components/ui/StatCard';
import { useFinance } from '../hooks/useFinance';
import { simulateDebtStrategy } from '../utils/debtEngine';
import { formatDate, formatINR, getTodayIso } from '../utils/formatters';

const BLANK_DEBT = {
  name: '',
  originalAmount: '',
  outstandingBalance: '',
  interestRate: '',
  monthlyPayment: '',
  nextPaymentDate: getTodayIso(),
  tenureMonths: '24',
  lender: '',
};

export function DebtsPage() {
  const { debts, addDebt, deleteDebt } = useFinance();

  const [form, setForm] = useState(BLANK_DEBT);
  const [errors, setErrors] = useState({});
  const [extraPayment, setExtraPayment] = useState(5000);
  const [strategy, setStrategy] = useState('avalanche');
  const [deleteId, setDeleteId] = useState(null);
  const nameRef = useRef(null);

  const avalancheSim = useMemo(
    () =>
      simulateDebtStrategy({
        debts,
        strategy: 'avalanche',
        extraMonthlyPayment: extraPayment,
      }),
    [debts, extraPayment]
  );

  const snowballSim = useMemo(
    () =>
      simulateDebtStrategy({
        debts,
        strategy: 'snowball',
        extraMonthlyPayment: extraPayment,
      }),
    [debts, extraPayment]
  );

  const baselineSim = useMemo(
    () =>
      simulateDebtStrategy({
        debts,
        strategy,
        extraMonthlyPayment: 0,
      }),
    [debts, strategy]
  );

  const activeSim = strategy === 'avalanche' ? avalancheSim : snowballSim;
  const interestSavedWithExtra = Math.max(
    baselineSim.totalInterestPaid - activeSim.totalInterestPaid,
    0
  );

  const combinedChartData = useMemo(() => {
    const maxLen = Math.max(avalancheSim.timeline.length, snowballSim.timeline.length);
    const points = [];
    for (let i = 0; i < maxLen; i += 1) {
      points.push({
        month: `M${i + 1}`,
        avalanche: avalancheSim.timeline[i]?.remainingBalance ?? 0,
        snowball: snowballSim.timeline[i]?.remainingBalance ?? 0,
      });
    }
    return points;
  }, [avalancheSim.timeline, snowballSim.timeline]);

  const totals = useMemo(() => {
    const totalOutstanding = debts.reduce(
      (s, d) => s + (Number(d.outstandingBalance) || 0),
      0
    );
    const totalMonthlyMin = debts.reduce(
      (s, d) => s + (Number(d.monthlyPayment) || 0),
      0
    );
    return { totalOutstanding, totalMonthlyMin };
  }, [debts]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      const nextErr = {};
      if (!form.name.trim()) nextErr.name = 'Debt name is required.';
      if (!form.outstandingBalance || Number(form.outstandingBalance) <= 0)
        nextErr.outstandingBalance = 'Enter outstanding balance.';
      if (Number(form.interestRate) < 0)
        nextErr.interestRate = 'Interest rate cannot be negative.';
      if (!form.monthlyPayment || Number(form.monthlyPayment) <= 0)
        nextErr.monthlyPayment = 'Enter minimum monthly payment.';

      if (Object.keys(nextErr).length > 0) {
        setErrors(nextErr);
        return;
      }

      await addDebt({
        name: form.name.trim(),
        originalAmount: Number(form.originalAmount) || Number(form.outstandingBalance),
        outstandingBalance: Number(form.outstandingBalance),
        interestRate: Number(form.interestRate) || 0,
        monthlyPayment: Number(form.monthlyPayment),
        nextPaymentDate: form.nextPaymentDate || getTodayIso(),
        tenureMonths: Number(form.tenureMonths) || 24,
        lender: form.lender.trim() || 'Bank / Lender',
      });
      setForm(BLANK_DEBT);
      setErrors({});
      nameRef.current?.focus();
    },
    [form, addDebt]
  );

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Outstanding Debt"
          value={formatINR(totals.totalOutstanding)}
          icon={CreditCard}
          tone="danger"
        />
        <StatCard
          label="Required Monthly EMIs"
          value={formatINR(totals.totalMonthlyMin)}
          subtext={`+${formatINR(extraPayment)} extra planned`}
        />
        <StatCard
          label="Estimated Debt-Free"
          value={activeSim.debtFreeDateLabel}
          subtext={`${activeSim.monthsToDebtFree} month(s) (${strategy})`}
          tone="primary"
        />
        <StatCard
          label="Interest Saved via Extra"
          value={formatINR(interestSavedWithExtra)}
          subtext="Compared to minimum-only payoff"
          tone="success"
        />
      </div>

      {/* Strategy Comparison */}
      <Card
        title="Debt Snowball vs Debt Avalanche Planner"
        subtitle="Assumes minimum payments on all debts, rolling freed EMIs + extra monthly payment into priority debt"
        action={
          <div className="flex rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] p-1 text-xs dark:border-[#233040] dark:bg-[#0B1117]">
            {[
              { id: 'avalanche', label: 'Avalanche (Highest APR)' },
              { id: 'snowball', label: 'Snowball (Lowest Balance)' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStrategy(opt.id)}
                className={`rounded-md px-3 py-1 font-medium ${
                  strategy === opt.id
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#667085]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4">
            <div>
              <div className="mb-1 flex justify-between text-xs font-medium">
                <label htmlFor="debt-extra">Additional Monthly Payment</label>
                <span className="tabular-nums text-[#0F766E]">
                  {formatINR(extraPayment)}/mo
                </span>
              </div>
              <input
                id="debt-extra"
                type="range"
                min="0"
                max="50000"
                step="500"
                value={extraPayment}
                onChange={(e) => setExtraPayment(Number(e.target.value))}
                className="w-full accent-[#0F766E]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-[#E4E7EC] p-3 dark:border-[#233040]">
                <span className="text-[#667085]">Avalanche Interest</span>
                <p className="mt-1 font-semibold tabular-nums">
                  {formatINR(avalancheSim.totalInterestPaid)}
                </p>
                <span className="text-[11px] text-[#667085]">
                  {avalancheSim.monthsToDebtFree} mo
                </span>
              </div>
              <div className="rounded-lg border border-[#E4E7EC] p-3 dark:border-[#233040]">
                <span className="text-[#667085]">Snowball Interest</span>
                <p className="mt-1 font-semibold tabular-nums">
                  {formatINR(snowballSim.totalInterestPaid)}
                </p>
                <span className="text-[11px] text-[#667085]">
                  {snowballSim.monthsToDebtFree} mo
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] p-3 text-xs dark:border-[#233040] dark:bg-[#0B1117]">
              <p className="font-medium">
                Priority Payoff Order ({strategy === 'avalanche' ? 'Highest Rate' : 'Smallest Balance'}):
              </p>
              <ol className="mt-1.5 list-inside list-decimal space-y-0.5 text-[#667085]">
                {activeSim.payoffOrder.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ol>
            </div>
          </div>

          <div className="h-64 w-full lg:col-span-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={combinedChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#667085' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#667085' }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(value) => formatINR(value)} />
                <Line
                  type="monotone"
                  dataKey="avalanche"
                  name="Avalanche Balance"
                  stroke="#0F766E"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="snowball"
                  name="Snowball Balance"
                  stroke="#D97706"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Add Loan / Debt" subtitle="Track loans, interest rates, and EMI schedules">
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="debt-name" className="mb-1 block text-xs font-medium">
                Debt Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                ref={nameRef}
                id="debt-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Home Loan or Personal Loan"
                className={inputClass}
              />
              {errors.name && <p className="mt-1 text-xs text-[#DC2626]">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="debt-orig" className="mb-1 block text-xs font-medium">
                  Original Amount (₹)
                </label>
                <input
                  id="debt-orig"
                  type="number"
                  min="0"
                  value={form.originalAmount}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, originalAmount: e.target.value }))
                  }
                  className={`${inputClass} tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="debt-bal" className="mb-1 block text-xs font-medium">
                  Outstanding Balance (₹) <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="debt-bal"
                  type="number"
                  min="1"
                  value={form.outstandingBalance}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, outstandingBalance: e.target.value }))
                  }
                  className={`${inputClass} tabular-nums`}
                />
                {errors.outstandingBalance && (
                  <p className="mt-1 text-xs text-[#DC2626]">{errors.outstandingBalance}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="debt-rate" className="mb-1 block text-xs font-medium">
                  Interest Rate (% p.a.)
                </label>
                <input
                  id="debt-rate"
                  type="number"
                  step="0.1"
                  min="0"
                  value={form.interestRate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, interestRate: e.target.value }))
                  }
                  className={`${inputClass} tabular-nums`}
                />
              </div>

              <div>
                <label htmlFor="debt-emi" className="mb-1 block text-xs font-medium">
                  Monthly Payment (₹) <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="debt-emi"
                  type="number"
                  min="1"
                  value={form.monthlyPayment}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, monthlyPayment: e.target.value }))
                  }
                  className={`${inputClass} tabular-nums`}
                />
                {errors.monthlyPayment && (
                  <p className="mt-1 text-xs text-[#DC2626]">{errors.monthlyPayment}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="debt-date" className="mb-1 block text-xs font-medium">
                  Next Due Date
                </label>
                <input
                  id="debt-date"
                  type="date"
                  value={form.nextPaymentDate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, nextPaymentDate: e.target.value }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="debt-tenure" className="mb-1 block text-xs font-medium">
                  Tenure (Months)
                </label>
                <input
                  id="debt-tenure"
                  type="number"
                  min="1"
                  value={form.tenureMonths}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, tenureMonths: e.target.value }))
                  }
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            </div>

            <Button type="submit" className="w-full">
              <Plus size={15} /> Add Debt Record
            </Button>
          </form>
        </Card>

        <div className="space-y-3 lg:col-span-2">
          {debts.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title="No active debts recorded"
              description="Add loans or credit balances to simulate Snowball and Avalanche payoff timelines."
            />
          ) : (
            debts.map((debt) => {
              const paidPct =
                debt.originalAmount > 0
                  ? Math.min(
                      ((debt.originalAmount - debt.outstandingBalance) /
                        debt.originalAmount) *
                        100,
                      100
                    )
                  : 0;
              return (
                <Card key={debt.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link
                        to={`/debts/${debt.id}`}
                        className="text-base font-semibold hover:text-[#0F766E] hover:underline"
                      >
                        {debt.name}
                      </Link>
                      <p className="text-xs text-[#667085]">
                        {debt.lender} · {debt.interestRate}% p.a. · Next due{' '}
                        {formatDate(debt.nextPaymentDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone="warning">{debt.interestRate}% APR</Badge>
                      <button
                        type="button"
                        onClick={() => setDeleteId(debt.id)}
                        className="rounded p-1.5 text-[#667085] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                        aria-label={`Delete ${debt.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="tabular-nums font-medium">
                        Outstanding: {formatINR(debt.outstandingBalance)}
                      </span>
                      <span className="tabular-nums text-[#667085]">
                        EMI: {formatINR(debt.monthlyPayment)}/mo · {Math.round(paidPct)}% paid
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#E4E7EC] dark:bg-[#233040]">
                      <div
                        className="h-full rounded-full bg-[#0F766E]"
                        style={{ width: `${paidPct}%` }}
                      />
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete debt record?"
        description="This removes the debt item from your Debt Manager and payoff forecast."
        confirmLabel="Delete Debt"
        onConfirm={async () => {
          await deleteDebt(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
