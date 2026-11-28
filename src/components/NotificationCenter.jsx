import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  CheckCircle2,
  CreditCard,
  Repeat,
  Settings,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useFinance } from '../hooks/useFinance';
import { formatDate, formatINR, getTodayIso } from '../utils/formatters';

const DISMISSED_NOTIFS_KEY = 'spendwise_dismissed_notifs_v1';

function readDismissed() {
  try {
    const raw = window.localStorage.getItem(DISMISSED_NOTIFS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getRelativeDueLabel(isoDate) {
  const todayIso = getTodayIso();
  const [ty, tm, td] = todayIso.split('-').map(Number);
  const [dy, dm, dd] = isoDate.split('-').map(Number);
  const diffDays = Math.round(
    (new Date(dy, dm - 1, dd) - new Date(ty, tm - 1, td)) / (1000 * 60 * 60 * 24)
  );
  if (diffDays <= 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  return `In ${diffDays} days`;
}

export function NotificationCenter() {
  const {
    upcomingReminders,
    debts,
    settings,
    markRecurringPaid,
  } = useFinance();

  const navigate = useNavigate();
  const containerRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'renewals' | 'budgets'
  const [dismissedIds, setDismissedIds] = useState(readDismissed);

  useEffect(() => {
    try {
      window.localStorage.setItem(DISMISSED_NOTIFS_KEY, JSON.stringify(dismissedIds));
    } catch {
      // ignore storage errors
    }
  }, [dismissedIds]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const allNotifications = useMemo(() => {
    if (settings.inAppReminders === false) return [];

    const todayIso = getTodayIso();
    const inSevenDays = getTodayIso(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));

    const renewalItems = (upcomingReminders.dueSoon || []).map((r) => ({
      id: `notif-rec-${r.id}-${r.nextPaymentDate}`,
      kind: 'renewals',
      title: r.name,
      subtitle: `${getRelativeDueLabel(r.nextPaymentDate)} · ${formatDate(r.nextPaymentDate, 'short')} · ${r.paymentMethod}`,
      amount: formatINR(r.amount),
      severity: 'info',
      to: '/recurring',
      rawRecurring: r,
    }));

    const debtDueItems = (debts || [])
      .filter(
        (d) =>
          Number(d.outstandingBalance) > 0 &&
          d.nextPaymentDate >= todayIso &&
          d.nextPaymentDate <= inSevenDays
      )
      .map((d) => ({
        id: `notif-debt-${d.id}-${d.nextPaymentDate}`,
        kind: 'renewals',
        title: `EMI Due: ${d.name}`,
        subtitle: `${getRelativeDueLabel(d.nextPaymentDate)} · ${formatDate(d.nextPaymentDate, 'short')}`,
        amount: formatINR(d.monthlyPayment),
        severity: 'warning',
        to: `/debts/${d.id}`,
      }));

    const budgetItems = (upcomingReminders.overBudgets || []).map((b) => ({
      id: `notif-bud-${b.id}-${Math.round(b.percentage)}`,
      kind: 'budgets',
      title:
        b.status === 'exceeded'
          ? `${b.name} budget exceeded`
          : `${b.name} at ${Math.round(b.percentage)}%`,
      subtitle:
        b.overage > 0
          ? `Over by ${formatINR(b.overage)} (${formatINR(b.spent)} / ${formatINR(b.amount)})`
          : `${formatINR(b.remaining)} left · ${b.daysRemaining}d remaining`,
      amount: `${Math.round(b.percentage)}%`,
      severity: b.status === 'exceeded' ? 'danger' : 'warning',
      to: '/budgets',
    }));

    return [...budgetItems, ...renewalItems, ...debtDueItems];
  }, [upcomingReminders, debts, settings.inAppReminders]);

  const activeNotifications = useMemo(
    () => allNotifications.filter((n) => !dismissedIds.includes(n.id)),
    [allNotifications, dismissedIds]
  );

  const visibleNotifications = useMemo(() => {
    if (activeTab === 'all') return activeNotifications;
    return activeNotifications.filter((n) => n.kind === activeTab);
  }, [activeNotifications, activeTab]);

  const counts = useMemo(
    () => ({
      all: activeNotifications.length,
      renewals: activeNotifications.filter((n) => n.kind === 'renewals').length,
      budgets: activeNotifications.filter((n) => n.kind === 'budgets').length,
    }),
    [activeNotifications]
  );

  const handleDismiss = useCallback((id) => {
    setDismissedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const handleMarkAllRead = useCallback(() => {
    setDismissedIds((prev) =>
      Array.from(new Set([...prev, ...allNotifications.map((n) => n.id)]))
    );
  }, [allNotifications]);

  const handleResetDismissed = useCallback(() => {
    setDismissedIds([]);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E7EC] bg-white text-[#667085] transition-colors hover:bg-[#F9FAFB] hover:text-[#182230] dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell size={16} />
        {counts.all > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-semibold text-white ring-2 ring-white dark:ring-[#121A23]">
            {counts.all}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notification center"
          className="absolute right-0 z-50 mt-2 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-[#E4E7EC] bg-white shadow-xl dark:border-[#233040] dark:bg-[#121A23]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#E4E7EC] px-4 py-3 dark:border-[#233040]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#182230] dark:text-[#F1F5F9]">
                Notifications
              </span>
              {counts.all > 0 && (
                <span className="rounded-full bg-[#F0FDFA] px-2 py-0.5 text-[10px] font-semibold text-[#0F766E] dark:bg-[#0F766E]/20 dark:text-[#5EEAD4]">
                  {counts.all} active
                </span>
              )}
            </div>

            {counts.all > 0 ? (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F766E] hover:underline dark:text-[#5EEAD4]"
              >
                <CheckCheck size={13} /> Clear all
              </button>
            ) : (
              allNotifications.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetDismissed}
                  className="text-[11px] font-medium text-[#667085] hover:text-[#182230]"
                >
                  Restore ({allNotifications.length})
                </button>
              )
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-1 border-b border-[#E4E7EC] bg-[#F9FAFB] px-3 py-1.5 dark:border-[#233040] dark:bg-[#0E151D]">
            {[
              { id: 'all', label: 'All', count: counts.all },
              { id: 'renewals', label: 'Due Bills', count: counts.renewals },
              { id: 'budgets', label: 'Budgets', count: counts.budgets },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white text-[#182230] shadow-xs dark:bg-[#121A23] dark:text-[#F1F5F9]'
                    : 'text-[#667085] hover:text-[#182230] dark:text-[#94A3B8]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-[10px] text-[#98A2B3]">{tab.count}</span>
              </button>
            ))}
          </div>

          {/* Feed */}
          <div className="thin-scrollbar max-h-80 overflow-y-auto">
            {visibleNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-4 py-9 text-center">
                <CheckCircle2 size={24} className="text-[#16A34A]" />
                <p className="mt-2 text-xs font-medium text-[#182230] dark:text-[#F1F5F9]">
                  You&apos;re all caught up
                </p>
                <p className="mt-0.5 text-[11px] text-[#667085]">
                  No unread bills or budget threshold alerts here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#E4E7EC] dark:divide-[#233040]">
                {visibleNotifications.map((item) => {
                  const iconStyle =
                    item.severity === 'danger'
                      ? 'bg-[#FEF2F2] text-[#DC2626] dark:bg-[#DC2626]/20'
                      : item.severity === 'warning'
                        ? 'bg-[#FFFBEB] text-[#D97706] dark:bg-[#D97706]/20'
                        : 'bg-[#F0FDFA] text-[#0F766E] dark:bg-[#0F766E]/20 dark:text-[#5EEAD4]';

                  const IconComp =
                    item.kind === 'budgets'
                      ? AlertTriangle
                      : item.id.startsWith('notif-debt')
                        ? CreditCard
                        : Repeat;

                  return (
                    <li
                      key={item.id}
                      onClick={() => {
                        setOpen(false);
                        navigate(item.to);
                      }}
                      className="group flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors hover:bg-[#F9FAFB] dark:hover:bg-[#17212C]/70"
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconStyle}`}
                      >
                        <IconComp size={15} aria-hidden="true" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate text-xs font-semibold text-[#182230] dark:text-[#F1F5F9]">
                            {item.title}
                          </p>
                          <span className="shrink-0 text-xs font-semibold tabular-nums text-[#182230] dark:text-[#F1F5F9]">
                            {item.amount}
                          </span>
                        </div>

                        <p className="mt-0.5 text-[11px] text-[#667085] dark:text-[#94A3B8]">
                          {item.subtitle}
                        </p>

                        {item.rawRecurring && (
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                void markRecurringPaid(item.rawRecurring);
                                handleDismiss(item.id);
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-[#CCFBF1] bg-[#F0FDFA] px-2 py-0.5 text-[11px] font-medium text-[#0F766E] hover:bg-[#CCFBF1] dark:border-[#0F766E]/40 dark:bg-[#0F766E]/20 dark:text-[#5EEAD4]"
                            >
                              <CheckCircle2 size={11} /> Mark Paid
                            </button>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDismiss(item.id);
                        }}
                        aria-label={`Dismiss ${item.title}`}
                        className="rounded p-1 text-[#98A2B3] opacity-70 hover:bg-[#F2F4F7] hover:text-[#182230] group-hover:opacity-100 dark:hover:bg-[#233040]"
                      >
                        <X size={13} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-[#E4E7EC] bg-[#F9FAFB] px-4 py-2.5 text-[11px] dark:border-[#233040] dark:bg-[#0E151D]">
            <div className="flex items-center gap-3">
              <Link
                to="/recurring"
                onClick={() => setOpen(false)}
                className="font-medium text-[#0F766E] hover:underline dark:text-[#5EEAD4]"
              >
                Recurring Bills
              </Link>
              <Link
                to="/budgets"
                onClick={() => setOpen(false)}
                className="font-medium text-[#667085] hover:text-[#182230] dark:text-[#94A3B8]"
              >
                Budgets
              </Link>
            </div>
            <Link
              to="/settings"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 text-[#667085] hover:text-[#182230] dark:text-[#94A3B8]"
            >
              <Settings size={12} /> Preferences
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
