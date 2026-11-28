import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CreditCard,
  Eye,
  EyeOff,
  FolderKanban,
  Moon,
  Plus,
  Search,
  Sun,
  Target,
  Wallet,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';
import { useFinance } from '../hooks/useFinance';
import { CALCULATOR_REGISTRY } from '../routes/calculatorRegistry';
import { SIDEBAR_SECTIONS } from '../routes/navigationConfig';
import { formatINR } from '../utils/formatters';

export function CommandPalette({ open, onClose }) {
  const {
    transactions,
    categories,
    goals,
    accountSummaries,
    settings,
    toggleTheme,
    togglePrivacyMode,
  } = useFinance();

  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const debouncedQuery = useDebounce(query, 120);
  const inputRef = useRef(null);
  const prevFocusRef = useRef(null);

  useEffect(() => {
    if (open) {
      prevFocusRef.current = document.activeElement;
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
      return () => {
        if (prevFocusRef.current instanceof HTMLElement) {
          prevFocusRef.current.focus();
        }
      };
    }
    return undefined;
  }, [open]);

  const allItems = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();

    const quickActions = [
      {
        id: 'qa-add-expense',
        group: 'Quick Actions',
        title: 'Add Expense',
        subtitle: 'Open structured transaction entry',
        icon: Plus,
        action: () => navigate('/transactions/new'),
      },
      {
        id: 'qa-add-income',
        group: 'Quick Actions',
        title: 'Add Income',
        subtitle: 'Record salary or freelance inflow',
        icon: Plus,
        action: () => navigate('/transactions/new'),
      },
      {
        id: 'qa-open-calc',
        group: 'Quick Actions',
        title: 'Open Calculator Hub',
        subtitle: 'Standard, Scientific, EMI, SIP & Planning tools',
        icon: Calculator,
        action: () => navigate('/calculators'),
      },
      {
        id: 'qa-create-budget',
        group: 'Quick Actions',
        title: 'Create Budget',
        subtitle: 'Set monthly category spending threshold',
        icon: CreditCard,
        action: () => navigate('/budgets'),
      },
      {
        id: 'qa-create-goal',
        group: 'Quick Actions',
        title: 'Create Savings Goal',
        subtitle: 'Track target amount and monthly allocation',
        icon: Target,
        action: () => navigate('/goals'),
      },
      {
        id: 'qa-theme',
        group: 'Quick Actions',
        title: `Switch to ${settings.theme === 'dark' ? 'Light' : 'Dark'} Theme`,
        subtitle: 'Toggle workspace appearance',
        icon: settings.theme === 'dark' ? Sun : Moon,
        action: () => void toggleTheme(),
      },
      {
        id: 'qa-privacy',
        group: 'Quick Actions',
        title: settings.privacyMode ? 'Disable Privacy Mode (Show Amounts)' : 'Enable Privacy Mode (Hide Amounts)',
        subtitle: 'Mask or reveal currency balances across SpendWise',
        icon: settings.privacyMode ? Eye : EyeOff,
        action: () => void togglePrivacyMode(),
      },
    ];

    const pageItems = SIDEBAR_SECTIONS.flatMap((sec) =>
      sec.items.map((item) => ({
        id: `page-${item.to}`,
        group: 'Pages',
        title: item.label,
        subtitle: `${sec.title} · ${item.to}`,
        icon: item.icon,
        action: () => navigate(item.to),
      }))
    );

    const calcItems = CALCULATOR_REGISTRY.map((c) => ({
      id: `calc-${c.id}`,
      group: 'Calculators',
      title: c.name,
      subtitle: `${c.category} — ${c.shortDesc}`,
      icon: c.icon,
      action: () => navigate(c.path),
    }));

    const accountItems = accountSummaries.map((a) => ({
      id: `acc-${a.id}`,
      group: 'Accounts',
      title: a.name,
      subtitle: `${a.institution} · ${formatINR(a.currentBalance)}`,
      icon: Wallet,
      action: () => navigate(`/accounts/${a.id}`),
    }));

    const goalItems = goals.map((g) => ({
      id: `goal-${g.id}`,
      group: 'Savings Goals',
      title: g.name,
      subtitle: `${formatINR(g.savedAmount)} of ${formatINR(g.targetAmount)}`,
      icon: Target,
      action: () => navigate('/goals'),
    }));

    const categoryItems = categories.map((c) => ({
      id: `cat-${c.id}`,
      group: 'Categories',
      title: c.name,
      subtitle: `Filter transactions in ${c.name}`,
      icon: FolderKanban,
      action: () => navigate(`/transactions?category=${encodeURIComponent(c.name)}`),
    }));

    const txnItems = transactions.slice(0, 40).map((t) => ({
      id: `txn-${t.id}`,
      group: 'Transactions',
      title: t.title,
      subtitle: `${t.category} · ${t.date} · ${formatINR(t.amount)}`,
      icon: ArrowRight,
      action: () => navigate(`/transactions/${t.id}`),
    }));

    const combined = [
      ...quickActions,
      ...pageItems,
      ...calcItems,
      ...accountItems,
      ...goalItems,
      ...categoryItems,
      ...txnItems,
    ];

    if (!q) {
      return [...quickActions, ...pageItems.slice(0, 6), ...calcItems.slice(0, 4)];
    }

    return combined
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 18);
  }, [
    debouncedQuery,
    settings.theme,
    toggleTheme,
    navigate,
    accountSummaries,
    goals,
    categories,
    transactions,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [debouncedQuery]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, Math.max(allItems.length - 1, 0)));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && allItems[activeIndex]) {
        e.preventDefault();
        allItems[activeIndex].action();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, allItems, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 p-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Global Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[#E4E7EC] bg-white shadow-xl dark:border-[#233040] dark:bg-[#121A23]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[#E4E7EC] px-4 py-3 dark:border-[#233040]">
          <Search size={17} className="shrink-0 text-[#667085]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, calculators, transactions, accounts, or actions..."
            className="w-full bg-transparent text-sm text-[#182230] placeholder:text-[#98A2B3] focus:outline-none dark:text-[#F1F5F9]"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[#667085] hover:bg-[#F2F4F7] dark:hover:bg-[#17212C]"
            aria-label="Close command palette"
          >
            <X size={16} />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {allItems.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#667085]">
              No matching pages, calculators, or financial records found.
            </p>
          ) : (
            <ul className="space-y-0.5">
              {allItems.map((item, idx) => {
                const Icon = item.icon;
                const isActive = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        item.action();
                        onClose();
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-xs transition-colors ${
                        isActive
                          ? 'bg-[#F0FDFA] text-[#0F766E] dark:bg-[#0F766E]/25 dark:text-[#5EEAD4]'
                          : 'text-[#182230] hover:bg-[#F9FAFB] dark:text-[#F1F5F9] dark:hover:bg-[#17212C]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Icon size={16} className="shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{item.title}</p>
                          <p className="truncate text-[11px] text-[#667085] dark:text-[#94A3B8]">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded border border-[#E4E7EC] px-1.5 py-0.5 text-[10px] text-[#667085] dark:border-[#233040] dark:text-[#94A3B8]">
                        {item.group}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#E4E7EC] bg-[#F9FAFB] px-4 py-2 text-[11px] text-[#667085] dark:border-[#233040] dark:bg-[#0B1117]">
          <span>Use ↑ ↓ to navigate, Enter to select</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
