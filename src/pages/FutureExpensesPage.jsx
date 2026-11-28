import { useCallback, useMemo, useRef, useState } from 'react';
import { CalendarClock, Plus, Trash2 } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { useFinance } from '../hooks/useFinance';
import { formatDate, formatINR } from '../utils/formatters';

const FUTURE_CATEGORIES = [
  'Electronics',
  'Education',
  'Vehicles',
  'Holidays',
  'Weddings',
  'Property',
];

export function FutureExpensesPage() {
  const { futureExpenses, addFutureExpense, deleteFutureExpense } = useFinance();

  const [form, setForm] = useState({
    name: '',
    category: 'Electronics',
    estimatedCost: '',
    availableSavings: '0',
    targetDate: '2027-06-01',
    inflationRate: '6',
  });
  const [error, setError] = useState('');
  const nameRef = useRef(null);

  const enriched = useMemo(() => {
    const now = new Date();
    return futureExpenses.map((item) => {
      const [y, m, d] = (item.targetDate || '2027-06-01').split('-').map(Number);
      const target = new Date(y, m - 1, d);
      const monthsAway = Math.max(
        (target.getFullYear() - now.getFullYear()) * 12 +
          (target.getMonth() - now.getMonth()),
        1
      );
      const years = monthsAway / 12;
      const inf = (Number(item.inflationRate) || 0) / 100;
      const futureCost = Math.round((Number(item.estimatedCost) || 0) * Math.pow(1 + inf, years));
      const available = Number(item.availableSavings) || 0;
      const remaining = Math.max(futureCost - available, 0);
      const requiredMonthly = Math.ceil(remaining / monthsAway);
      return {
        ...item,
        monthsAway,
        futureCost,
        remaining,
        requiredMonthly,
      };
    });
  }, [futureExpenses]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!form.name.trim() || !form.estimatedCost || Number(form.estimatedCost) <= 0) {
        setError('Enter an expense name and positive estimated cost.');
        return;
      }
      setError('');
      await addFutureExpense({
        name: form.name.trim(),
        category: form.category,
        estimatedCost: Number(form.estimatedCost),
        availableSavings: Number(form.availableSavings) || 0,
        targetDate: form.targetDate,
        inflationRate: Number(form.inflationRate) || 0,
      });
      setForm((p) => ({ ...p, name: '', estimatedCost: '', availableSavings: '0' }));
      nameRef.current?.focus();
    },
    [form, addFutureExpense]
  );

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card
        title="Plan a Large Future Expense"
        subtitle="Estimate inflation-adjusted cost and monthly savings required"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs text-[#DC2626]">
              {error}
            </p>
          )}
          <div>
            <label htmlFor="fe-name" className="mb-1 block text-xs font-medium">
              Milestone / Expense Name
            </label>
            <input
              ref={nameRef}
              id="fe-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g., Family Wedding or EV Scooter"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="fe-cat" className="mb-1 block text-xs font-medium">
              Category
            </label>
            <select
              id="fe-cat"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className={inputClass}
            >
              {FUTURE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="fe-cost" className="mb-1 block text-xs font-medium">
                Today&apos;s Cost (₹)
              </label>
              <input
                id="fe-cost"
                type="number"
                min="1"
                value={form.estimatedCost}
                onChange={(e) =>
                  setForm((p) => ({ ...p, estimatedCost: e.target.value }))
                }
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="fe-saved" className="mb-1 block text-xs font-medium">
                Available Savings (₹)
              </label>
              <input
                id="fe-saved"
                type="number"
                min="0"
                value={form.availableSavings}
                onChange={(e) =>
                  setForm((p) => ({ ...p, availableSavings: e.target.value }))
                }
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="fe-date" className="mb-1 block text-xs font-medium">
                Target Date
              </label>
              <input
                id="fe-date"
                type="date"
                value={form.targetDate}
                onChange={(e) => setForm((p) => ({ ...p, targetDate: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="fe-inf" className="mb-1 block text-xs font-medium">
                Inflation (% p.a.)
              </label>
              <input
                id="fe-inf"
                type="number"
                min="0"
                step="0.5"
                value={form.inflationRate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, inflationRate: e.target.value }))
                }
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>

          <Button type="submit" className="w-full">
            <Plus size={15} /> Add Future Expense
          </Button>
        </form>
      </Card>

      <div className="space-y-4 lg:col-span-2">
        {enriched.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No planned future expenses"
            description="Plan upcoming milestones to include them in your Cash Flow Forecast."
          />
        ) : (
          enriched.map((item) => (
            <Card key={item.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold">{item.name}</h3>
                    <Badge tone="neutral">{item.category}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-[#667085]">
                    Target: {formatDate(item.targetDate)} ({item.monthsAway} months away ·{' '}
                    {item.inflationRate}% inflation)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteFutureExpense(item.id)}
                  className="rounded p-1.5 text-[#667085] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                  aria-label={`Delete ${item.name}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div>
                  <span className="text-[#667085]">Est. Future Cost</span>
                  <p className="font-semibold tabular-nums">{formatINR(item.futureCost)}</p>
                </div>
                <div>
                  <span className="text-[#667085]">Available Savings</span>
                  <p className="font-semibold tabular-nums text-[#16A34A]">
                    {formatINR(item.availableSavings)}
                  </p>
                </div>
                <div>
                  <span className="text-[#667085]">Remaining Need</span>
                  <p className="font-semibold tabular-nums">{formatINR(item.remaining)}</p>
                </div>
                <div>
                  <span className="text-[#667085]">Required Monthly</span>
                  <p className="font-semibold tabular-nums text-[#0F766E]">
                    {formatINR(item.requiredMonthly)}/mo
                  </p>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
