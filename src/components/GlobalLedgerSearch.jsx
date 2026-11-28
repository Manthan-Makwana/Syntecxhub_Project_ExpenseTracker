import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Clock,
  CreditCard,
  FolderKanban,
  Receipt,
  Search,
  Sparkles,
  Target,
  Wallet,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';
import { useFinance } from '../hooks/useFinance';
import { CALCULATOR_REGISTRY } from '../routes/calculatorRegistry';
import { SIDEBAR_SECTIONS } from '../routes/navigationConfig';
import { formatDate, formatINR } from '../utils/formatters';

const RECENT_SEARCH_KEY = 'spendwise_recent_searches_v1';

function readRecentSearches() {
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCH_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function HighlightMatch({ text, query }) {
  const q = query.trim();
  if (!q) return <span>{text}</span>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, idx)}
      <mark className="rounded bg-[#CCFBF1] px-0.5 text-[#0F766E] dark:bg-[#0F766E]/40 dark:text-[#5EEAD4]">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </span>
  );
}

export function GlobalLedgerSearch({ inputRef }) {
  const {
    transactions,
    categories,
    accountSummaries,
    goals,
    debts,
    settings,
  } = useFinance();

  const navigate = useNavigate();
  const containerRef = useRef(null);
  const internalRef = useRef(null);
  const resolvedRef = inputRef || internalRef;

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState(readRecentSearches);

  const debouncedQuery = useDebounce(query, 100);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(recentSearches));
    } catch {
      // ignore storage errors
    }
  }, [recentSearches]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const saveRecentSearch = useCallback((term) => {
    const cleaned = term.trim();
    if (!cleaned) return;
    setRecentSearches((prev) =>
      [cleaned, ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase())].slice(0, 5)
    );
  }, []);

  const smartQuickFilters = useMemo(
    () => [
      {
        id: 'qf-expenses',
        group: 'Smart Filters',
        title: 'All Expenses',
        subtitle: 'Filter ledger to expense entries',
        icon: Sparkles,
        onSelect: () => navigate('/transactions?type=expense'),
      },
      {
        id: 'qf-income',
        group: 'Smart Filters',
        title: 'All Income Credits',
        subtitle: 'Salary, freelance, and dividends',
        icon: Sparkles,
        onSelect: () => navigate('/transactions?type=income'),
      },
      {
        id: 'qf-upi',
        group: 'Smart Filters',
        title: 'UPI Payments',
        subtitle: 'Filter ledger by UPI payment method',
        icon: Sparkles,
        onSelect: () => navigate('/transactions?method=UPI'),
      },
      {
        id: 'qf-calc',
        group: 'Quick Jump',
        title: 'Calculator Hub',
        subtitle: 'EMI, SIP, GST, Net Worth & more',
        icon: Calculator,
        onSelect: () => navigate('/calculators'),
      },
    ],
    [navigate]
  );

  const suggestions = useMemo(() => {
    const raw = debouncedQuery.trim();
    const q = raw.toLowerCase();

    if (!q) {
      const recentItems = recentSearches.map((term) => ({
        id: `rec-${term}`,
        group: 'Recent Searches',
        title: term,
        subtitle: 'Re-run ledger search',
        icon: Clock,
        onSelect: () => {
          setQuery(term);
          navigate(`/transactions?q=${encodeURIComponent(term)}`);
          setIsOpen(false);
        },
      }));
      return [...recentItems, ...smartQuickFilters];
    }

    const numericCheck = q.replace(/^[><]=?/, '').trim();
    const numericVal = /^\d+(\.\d+)?$/.test(numericCheck) ? Number(numericCheck) : null;
    const isGreaterFilter = q.startsWith('>');

    // 1. Transactions
    const matchedTxns = transactions
      .filter((t) => {
        if (numericVal !== null) {
          if (isGreaterFilter) return t.amount >= numericVal;
          return (
            String(t.amount).includes(numericCheck) ||
            t.title.toLowerCase().includes(q)
          );
        }
        return (
          t.title.toLowerCase().includes(q) ||
          (t.merchant || '').toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.paymentMethod.toLowerCase().includes(q) ||
          (t.notes || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 5)
      .map((t) => ({
        id: `txn-${t.id}`,
        group: 'Transactions',
        title: t.title,
        subtitle: `${t.category} · ${t.paymentMethod} · ${formatDate(t.date, 'short')}`,
        amountText: `${t.type === 'income' ? '+' : '−'}${formatINR(t.amount)}`,
        amountTone: t.type === 'income' ? 'text-[#16A34A]' : 'text-[#182230] dark:text-[#F1F5F9]',
        icon: Receipt,
        onSelect: () => {
          saveRecentSearch(raw);
          navigate(`/transactions/${t.id}`);
          setIsOpen(false);
        },
      }));

    // 2. Categories
    const matchedCategories = categories
      .filter((c) => c.name.toLowerCase().includes(q))
      .slice(0, 3)
      .map((c) => ({
        id: `cat-${c.id}`,
        group: 'Categories',
        title: c.name,
        subtitle: `Filter ${c.type} transactions in ${c.name}`,
        icon: FolderKanban,
        onSelect: () => {
          saveRecentSearch(raw);
          navigate(`/transactions?category=${encodeURIComponent(c.name)}`);
          setIsOpen(false);
        },
      }));

    // 3. Accounts & Wallets
    const matchedAccounts = accountSummaries
      .filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          (a.institution || '').toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((a) => ({
        id: `acc-${a.id}`,
        group: 'Accounts',
        title: a.name,
        subtitle: a.institution,
        amountText: formatINR(a.currentBalance),
        amountTone: 'text-[#0F766E] dark:text-[#14B8A6]',
        icon: Wallet,
        onSelect: () => {
          navigate(`/accounts/${a.id}`);
          setIsOpen(false);
        },
      }));

    // 4. Calculators & Pages
    const matchedCalcs = CALCULATOR_REGISTRY.filter(
      (c) => c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)
    )
      .slice(0, 3)
      .map((c) => ({
        id: `calc-${c.id}`,
        group: 'Calculators',
        title: c.name,
        subtitle: c.category,
        icon: c.icon,
        onSelect: () => {
          navigate(c.path);
          setIsOpen(false);
        },
      }));

    const matchedPages = SIDEBAR_SECTIONS.flatMap((s) => s.items)
      .filter((p) => p.label.toLowerCase().includes(q))
      .slice(0, 3)
      .map((p) => ({
        id: `pg-${p.to}`,
        group: 'Pages',
        title: p.label,
        subtitle: p.to,
        icon: p.icon,
        onSelect: () => {
          navigate(p.to);
          setIsOpen(false);
        },
      }));

    // 5. Goals & Debts
    const matchedGoals = goals
      .filter((g) => g.name.toLowerCase().includes(q))
      .slice(0, 2)
      .map((g) => ({
        id: `goal-${g.id}`,
        group: 'Goals',
        title: g.name,
        subtitle: `${formatINR(g.savedAmount)} of ${formatINR(g.targetAmount)}`,
        icon: Target,
        onSelect: () => {
          navigate('/goals');
          setIsOpen(false);
        },
      }));

    const matchedDebts = debts
      .filter((d) => d.name.toLowerCase().includes(q))
      .slice(0, 2)
      .map((d) => ({
        id: `debt-${d.id}`,
        group: 'Debts',
        title: d.name,
        subtitle: `${d.interestRate}% p.a. · EMI ${formatINR(d.monthlyPayment)}`,
        amountText: formatINR(d.outstandingBalance),
        amountTone: 'text-[#DC2626]',
        icon: CreditCard,
        onSelect: () => {
          navigate(`/debts/${d.id}`);
          setIsOpen(false);
        },
      }));

    // Always offer direct ledger query search option
    const searchAllAction = {
      id: 'search-all-ledger',
      group: 'Action',
      title: `Search all transactions for "${raw}"`,
      subtitle: 'Open full filtered Transactions ledger',
      icon: ArrowRight,
      onSelect: () => {
        saveRecentSearch(raw);
        navigate(`/transactions?q=${encodeURIComponent(raw)}`);
        setIsOpen(false);
      },
    };

    return [
      ...matchedTxns,
      ...matchedCategories,
      ...matchedAccounts,
      ...matchedCalcs,
      ...matchedPages,
      ...matchedGoals,
      ...matchedDebts,
      searchAllAction,
    ];
  }, [
    debouncedQuery,
    recentSearches,
    smartQuickFilters,
    transactions,
    categories,
    accountSummaries,
    goals,
    debts,
    navigate,
    saveRecentSearch,
  ]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [debouncedQuery, isOpen]);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        suggestions[activeIndex].onSelect();
        return;
      }
      const trimmed = query.trim();
      if (trimmed) saveRecentSearch(trimmed);
      navigate(trimmed ? `/transactions?q=${encodeURIComponent(trimmed)}` : '/transactions');
      setIsOpen(false);
    },
    [activeIndex, suggestions, query, saveRecentSearch, navigate]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
        setActiveIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => Math.max(prev - 1, -1));
      } else if (e.key === 'Escape') {
        setIsOpen(false);
        resolvedRef.current?.blur();
      }
    },
    [suggestions.length, resolvedRef]
  );

  // Group suggestions cleanly while tracking global flat index for keyboard nav
  const groupedSuggestions = useMemo(() => {
    const groups = [];
    const map = new Map();
    suggestions.forEach((item, flatIdx) => {
      if (!map.has(item.group)) {
        const entry = { group: item.group, items: [] };
        map.set(item.group, entry);
        groups.push(entry);
      }
      map.get(item.group).items.push({ ...item, flatIdx });
    });
    return groups;
  }, [suggestions]);

  return (
    <div ref={containerRef} className="relative w-full md:w-72 lg:w-80">
      <form onSubmit={handleSubmit} role="search" aria-label="Smart ledger search">
        <Search
          size={14}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]"
        />
        <input
          ref={resolvedRef}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-label="Global transaction and financial search"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={`Search transactions, >${settings.largeExpenseThreshold || 5000}, UPI... (/)`}
          className="h-9 w-full rounded-lg border border-[#E4E7EC] bg-white pl-8 pr-8 text-xs text-[#182230] placeholder:text-[#98A2B3] transition-colors focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15 dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              resolvedRef.current?.focus();
            }}
            aria-label="Clear search query"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#667085] hover:bg-[#F2F4F7] hover:text-[#182230] dark:hover:bg-[#17212C]"
          >
            <X size={13} />
          </button>
        )}
      </form>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Search suggestions"
          className="absolute right-0 top-full z-50 mt-1.5 w-full min-w-[300px] overflow-hidden rounded-xl border border-[#E4E7EC] bg-white shadow-xl sm:w-[400px] dark:border-[#233040] dark:bg-[#121A23]"
        >
          <div className="max-h-96 overflow-y-auto p-2">
            {groupedSuggestions.map((grp) => (
              <div key={grp.group} className="mb-2 last:mb-0">
                <div className="flex items-center justify-between px-2.5 py-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#667085] dark:text-[#94A3B8]">
                    {grp.group}
                  </span>
                  {grp.group === 'Recent Searches' && (
                    <button
                      type="button"
                      onClick={() => setRecentSearches([])}
                      className="text-[10px] text-[#667085] hover:text-[#DC2626]"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <ul className="space-y-0.5">
                  {grp.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.flatIdx === activeIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(item.flatIdx)}
                          onClick={item.onSelect}
                          className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                            isActive
                              ? 'bg-[#F0FDFA] text-[#0F766E] dark:bg-[#0F766E]/25 dark:text-[#5EEAD4]'
                              : 'text-[#182230] hover:bg-[#F9FAFB] dark:text-[#F1F5F9] dark:hover:bg-[#17212C]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Icon
                              size={15}
                              className="shrink-0 text-[#667085] dark:text-[#94A3B8]"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                <HighlightMatch text={item.title} query={debouncedQuery} />
                              </p>
                              <p className="truncate text-[11px] text-[#667085] dark:text-[#94A3B8]">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>

                          {item.amountText && (
                            <span
                              className={`shrink-0 font-semibold tabular-nums ${item.amountTone}`}
                            >
                              {item.amountText}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-[#E4E7EC] bg-[#F9FAFB] px-3 py-1.5 text-[10px] text-[#667085] dark:border-[#233040] dark:bg-[#0B1117]">
            <span>Tip: Try &quot;UPI&quot;, &quot;&gt;5000&quot;, or &quot;SIP&quot;</span>
            <span>↑ ↓ Enter · Esc</span>
          </div>
        </div>
      )}
    </div>
  );
}
