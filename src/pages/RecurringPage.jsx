import { useCallback, useMemo, useRef, useState } from 'react';
import { Bell, CheckCircle2, Plus, Repeat, Trash2 } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { StatCard } from '../components/ui/StatCard';
import { useFinance } from '../hooks/useFinance';
import { PAYMENT_METHODS } from '../services/seedData';
import { getMonthlyRecurringMultiplier } from '../utils/financeEngine';
import { formatDate, formatINR, getTodayIso } from '../utils/formatters';

const BLANK_RECURRING = {
  name: '',
  type: 'expense',
  amount: '',
  category: 'Entertainment & Subscriptions',
  frequency: 'monthly',
  nextPaymentDate: getTodayIso(),
  paymentMethod: 'UPI',
  reminderEnabled: true,
};

export function RecurringPage() {
  const {
    recurring,
    categories,
    addRecurring,
    deleteRecurring,
    markRecurringPaid,
  } = useFinance();

  const [form, setForm] = useState(BLANK_RECURRING);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const nameRef = useRef(null);

  const availableCategories = useMemo(
    () =>
      categories.filter((c) =>
        form.type === 'income' ? c.type === 'income' : c.type === 'expense'
      ),
    [categories, form.type]
  );

  const summary = useMemo(() => {
    const monthlyExpenseCommitment = recurring
      .filter((r) => r.type !== 'income')
      .reduce(
        (sum, r) => sum + r.amount * getMonthlyRecurringMultiplier(r.frequency),
        0
      );
    const monthlyIncomeRecurring = recurring
      .filter((r) => r.type === 'income')
      .reduce(
        (sum, r) => sum + r.amount * getMonthlyRecurringMultiplier(r.frequency),
        0
      );
    const annualizedCost = monthlyExpenseCommitment * 12;
    const todayIso = getTodayIso();
    const upcomingSevenDays = getTodayIso(
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    );
    const dueSoon = recurring.filter(
      (r) => r.nextPaymentDate >= todayIso && r.nextPaymentDate <= upcomingSevenDays
    );
    return {
      monthlyCommitment: Math.round(monthlyExpenseCommitment),
      monthlyIncomeRecurring: Math.round(monthlyIncomeRecurring),
      annualizedCost: Math.round(annualizedCost),
      dueSoonCount: dueSoon.length,
    };
  }, [recurring]);

  const sortedRecurring = useMemo(
    () =>
      [...recurring].sort((a, b) =>
        a.nextPaymentDate.localeCompare(b.nextPaymentDate)
      ),
    [recurring]
  );

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      const nextErrors = {};
      if (!form.name.trim()) nextErrors.name = 'Subscription or bill name is required.';
      if (!form.amount || Number(form.amount) <= 0)
        nextErrors.amount = 'Enter a valid amount.';
      if (!form.nextPaymentDate) nextErrors.nextPaymentDate = 'Choose next billing date.';

      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        return;
      }

      await addRecurring({
        name: form.name.trim(),
        type: form.type,
        amount: Number(form.amount),
        category: form.category,
        frequency: form.frequency,
        nextPaymentDate: form.nextPaymentDate,
        paymentMethod: form.paymentMethod,
        reminderEnabled: form.reminderEnabled,
        lastPaidDate: '',
      });
      setForm(BLANK_RECURRING);
      setErrors({});
      nameRef.current?.focus();
    },
    [form, addRecurring]
  );

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Estimated Monthly Outflows"
          value={formatINR(summary.monthlyCommitment)}
          icon={Repeat}
          tone="primary"
        />
        <StatCard
          label="Recurring Monthly Inflows"
          value={formatINR(summary.monthlyIncomeRecurring)}
          subtext="Scheduled salary, retainers & dividends"
          tone="success"
        />
        <StatCard
          label="Annualized Outflows"
          value={formatINR(summary.annualizedCost)}
          subtext="Projected 12-month recurring bills"
        />
        <StatCard
          label="Due Within 7 Days"
          value={String(summary.dueSoonCount)}
          subtext="Active reminders enabled"
          tone={summary.dueSoonCount > 0 ? 'warning' : 'default'}
          icon={Bell}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          title="Add Recurring Item"
          subtitle="Track recurring bills, subscriptions, and regular income credits"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-[#1E293B] dark:bg-[#0B1120]">
              {[
                { id: 'expense', label: 'Recurring Expense' },
                { id: 'income', label: 'Recurring Income' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    const fallbackCat =
                      categories.find((c) => c.type === opt.id)?.name ||
                      (opt.id === 'income' ? 'Salary & Income' : 'Entertainment & Subscriptions');
                    setForm((p) => ({
                      ...p,
                      type: opt.id,
                      category: fallbackCat,
                      paymentMethod: opt.id === 'income' ? 'Bank Transfer' : 'UPI',
                    }));
                  }}
                  className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                    form.type === opt.id
                      ? 'bg-white text-[#059669] shadow-xs dark:bg-[#111827] dark:text-[#34D399]'
                      : 'text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="rec-name" className="mb-1 block text-xs font-medium">
                {form.type === 'income' ? 'Income Source Name' : 'Subscription / Bill Name'}{' '}
                <span className="text-[#DC2626]">*</span>
              </label>
              <input
                ref={nameRef}
                id="rec-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g., Netflix Ultra HD"
                className={inputClass}
              />
              {errors.name && <p className="mt-1 text-xs text-[#DC2626]">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="rec-amount" className="mb-1 block text-xs font-medium">
                  Amount (₹) <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="rec-amount"
                  type="number"
                  min="1"
                  value={form.amount}
                  onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                  placeholder="649"
                  className={`${inputClass} tabular-nums`}
                />
                {errors.amount && <p className="mt-1 text-xs text-[#DC2626]">{errors.amount}</p>}
              </div>

              <div>
                <label htmlFor="rec-freq" className="mb-1 block text-xs font-medium">
                  Billing Frequency
                </label>
                <select
                  id="rec-freq"
                  value={form.frequency}
                  onChange={(e) => setForm((p) => ({ ...p, frequency: e.target.value }))}
                  className={inputClass}
                >
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="rec-cat" className="mb-1 block text-xs font-medium">
                Category
              </label>
              <select
                id="rec-cat"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className={inputClass}
              >
                {availableCategories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="rec-date" className="mb-1 block text-xs font-medium">
                  Next Payment Date
                </label>
                <input
                  id="rec-date"
                  type="date"
                  value={form.nextPaymentDate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, nextPaymentDate: e.target.value }))
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="rec-method" className="mb-1 block text-xs font-medium">
                  Payment Method
                </label>
                <select
                  id="rec-method"
                  value={form.paymentMethod}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, paymentMethod: e.target.value }))
                  }
                  className={inputClass}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={form.reminderEnabled}
                onChange={(e) =>
                  setForm((p) => ({ ...p, reminderEnabled: e.target.checked }))
                }
                className="h-4 w-4 rounded border-[#E4E7EC]"
              />
              <span>Enable in-app renewal reminder</span>
            </label>

            <Button type="submit" className="w-full">
              <Plus size={15} />{' '}
              {form.type === 'income' ? 'Schedule Income' : 'Schedule Payment'}
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-2">
          <Card
            title={`Scheduled Renewals & Income (${sortedRecurring.length})`}
            subtitle="Marking an item records the matching ledger entry and advances the next due date"
          >
            {sortedRecurring.length === 0 ? (
              <EmptyState
                icon={Repeat}
                title="No recurring payments tracked"
                description="Add subscriptions, bills, or scheduled income to anticipate monthly cash flow."
              />
            ) : (
              <ul className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                {sortedRecurring.map((item) => {
                  const isIncome = item.type === 'income';
                  return (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-3.5"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold">{item.name}</p>
                          <Badge tone={isIncome ? 'success' : 'neutral'} className="capitalize">
                            {isIncome ? 'Income' : 'Expense'}
                          </Badge>
                          <Badge tone="neutral" className="capitalize">
                            {item.frequency}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                          {item.category} · {item.paymentMethod} · Next due{' '}
                          <strong>{formatDate(item.nextPaymentDate)}</strong>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`mr-2 text-sm font-semibold tabular-nums ${
                            isIncome ? 'text-[#059669] dark:text-[#34D399]' : ''
                          }`}
                        >
                          {isIncome ? '+' : ''}
                          {formatINR(item.amount)}
                        </span>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => void markRecurringPaid(item)}
                        >
                          <CheckCircle2 size={14} className="text-[#059669]" />
                          {isIncome ? 'Mark Received' : 'Mark Paid'}
                        </Button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(item.id)}
                          className="rounded-md p-1.5 text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Remove recurring payment?"
        description="Already recorded past transactions will remain in your ledger."
        confirmLabel="Remove"
        onConfirm={async () => {
          await deleteRecurring(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
