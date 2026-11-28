import { useCallback, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Repeat } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useFinance } from '../hooks/useFinance';
import { formatDate, formatINR, getTodayIso } from '../utils/formatters';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function CalendarPage() {
  const { transactions, recurring, settings } = useFinance();
  const navigate = useNavigate();

  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => getTodayIso());

  const year = cursor.getFullYear();
  const monthIndex = cursor.getMonth();
  const monthKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
  const monthTitle = new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric',
  }).format(cursor);

  const goPrevMonth = useCallback(() => {
    setCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }, []);

  const goNextMonth = useCallback(() => {
    setCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }, []);

  const dayMap = useMemo(() => {
    const map = new Map();
    for (const txn of transactions) {
      if (!txn.date.startsWith(monthKey)) continue;
      const entry = map.get(txn.date) || {
        income: 0,
        expense: 0,
        transactions: [],
      };
      if (txn.type === 'income') entry.income += txn.amount;
      else entry.expense += txn.amount;
      entry.transactions.push(txn);
      map.set(txn.date, entry);
    }
    return map;
  }, [transactions, monthKey]);

  const recurringByDate = useMemo(() => {
    const map = new Map();
    for (const r of recurring) {
      if (!r.nextPaymentDate.startsWith(monthKey)) continue;
      const list = map.get(r.nextPaymentDate) || [];
      list.push(r);
      map.set(r.nextPaymentDate, list);
    }
    return map;
  }, [recurring, monthKey]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, monthIndex, 1);
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const offset = (firstDay.getDay() + 6) % 7;
    const cells = [];

    for (let i = 0; i < offset; i++) {
      cells.push({ empty: true, key: `pad-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${monthKey}-${String(day).padStart(2, '0')}`;
      const stats = dayMap.get(iso) || { income: 0, expense: 0, transactions: [] };
      const dueRecurring = recurringByDate.get(iso) || [];
      cells.push({
        empty: false,
        key: iso,
        day,
        iso,
        ...stats,
        dueRecurring,
      });
    }
    return cells;
  }, [year, monthIndex, monthKey, dayMap, recurringByDate]);

  const monthHighlights = useMemo(() => {
    const dayCells = calendarCells.filter((c) => !c.empty);
    const zeroSpendDays = dayCells.filter((c) => c.expense === 0).length;
    const highThreshold = Number(settings.dailyAlertLimit) || 2500;
    const highSpendDays = dayCells.filter((c) => c.expense >= highThreshold).length;
    return { zeroSpendDays, highSpendDays, highThreshold };
  }, [calendarCells, settings.dailyAlertLimit]);

  const selectedDayData = useMemo(() => {
    const stats = dayMap.get(selectedDate) || {
      income: 0,
      expense: 0,
      transactions: [],
    };
    const dueRecurring = recurringByDate.get(selectedDate) || [];
    return { ...stats, dueRecurring };
  }, [dayMap, recurringByDate, selectedDate]);

  const getIntensityClass = (expense) => {
    if (expense <= 0) return 'bg-white dark:bg-[#121A23]';
    if (expense < 1000) return 'bg-[#F0FDFA] dark:bg-[#0F766E]/15';
    if (expense < 3000) return 'bg-[#CCFBF1]/70 dark:bg-[#0F766E]/30';
    return 'bg-[#FEF2F2] dark:bg-[#DC2626]/20';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={goPrevMonth} aria-label="Previous month">
            <ChevronLeft size={16} />
          </Button>
          <h2 className="min-w-36 text-center text-base font-semibold">{monthTitle}</h2>
          <Button variant="secondary" size="sm" onClick={goNextMonth} aria-label="Next month">
            <ChevronRight size={16} />
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge tone="success">
            {monthHighlights.zeroSpendDays} zero-spend day(s)
          </Badge>
          <Badge tone="danger">
            {monthHighlights.highSpendDays} high-spend day(s) (&ge;
            {formatINR(monthHighlights.highThreshold)})
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" bodyClassName="p-3 sm:p-5">
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-[#667085]">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1.5">
                {day}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell) => {
              if (cell.empty) {
                return <div key={cell.key} className="h-20 rounded-lg bg-transparent" />;
              }

              const isSelected = cell.iso === selectedDate;
              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setSelectedDate(cell.iso)}
                  className={`flex h-20 flex-col justify-between rounded-lg border p-1.5 text-left transition-colors ${getIntensityClass(
                    cell.expense
                  )} ${
                    isSelected
                      ? 'border-[#0F766E] ring-2 ring-[#0F766E]/25 dark:border-[#14B8A6]'
                      : 'border-[#E4E7EC] hover:border-[#98A2B3] dark:border-[#233040]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">{cell.day}</span>
                    {cell.dueRecurring.length > 0 && (
                      <Repeat size={11} className="text-[#D97706]" aria-label="Recurring bill due" />
                    )}
                  </div>
                  <div className="space-y-0.5 text-[10px] tabular-nums">
                    {cell.expense > 0 && (
                      <p className="truncate font-semibold text-[#DC2626]">
                        −{formatINR(cell.expense)}
                      </p>
                    )}
                    {cell.income > 0 && (
                      <p className="truncate font-semibold text-[#16A34A]">
                        +{formatINR(cell.income)}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <Card
          title={formatDate(selectedDate)}
          subtitle="Daily breakdown & scheduled renewals"
          action={
            <Button
              size="sm"
              onClick={() => navigate(`/transactions/new?date=${selectedDate}`)}
            >
              <Plus size={14} /> Add
            </Button>
          }
        >
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-[#E4E7EC] p-3 dark:border-[#233040]">
              <span className="text-[#667085]">Daily Income</span>
              <p className="mt-1 text-base font-semibold tabular-nums text-[#16A34A]">
                {formatINR(selectedDayData.income)}
              </p>
            </div>
            <div className="rounded-lg border border-[#E4E7EC] p-3 dark:border-[#233040]">
              <span className="text-[#667085]">Daily Expenses</span>
              <p className="mt-1 text-base font-semibold tabular-nums text-[#DC2626]">
                {formatINR(selectedDayData.expense)}
              </p>
            </div>
          </div>

          {selectedDayData.dueRecurring.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold text-[#D97706]">
                Upcoming Recurring Due
              </p>
              {selectedDayData.dueRecurring.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs text-[#92400E]"
                >
                  <span>{r.name}</span>
                  <span className="font-semibold tabular-nums">{formatINR(r.amount)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold text-[#667085]">
              Transactions ({selectedDayData.transactions.length})
            </p>
            {selectedDayData.transactions.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#E4E7EC] p-4 text-center text-xs text-[#667085] dark:border-[#233040]">
                Zero-spending day recorded.
              </p>
            ) : (
              <ul className="divide-y divide-[#E4E7EC] dark:divide-[#233040]">
                {selectedDayData.transactions.map((txn) => (
                  <li key={txn.id} className="py-2.5 text-xs">
                    <Link
                      to={`/transactions/${txn.id}`}
                      className="flex items-center justify-between gap-2 hover:text-[#0F766E]"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{txn.title}</p>
                        <p className="text-[#667085]">
                          {txn.category} · {txn.paymentMethod}
                        </p>
                      </div>
                      <span
                        className={`font-semibold tabular-nums ${
                          txn.type === 'income' ? 'text-[#16A34A]' : ''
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
          </div>
        </Card>
      </div>
    </div>
  );
}
