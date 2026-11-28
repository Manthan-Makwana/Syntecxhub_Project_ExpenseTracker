import { useMemo, useState } from 'react';
import { History, LayoutGrid, List, Search, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { CalculatorHubIllustration } from '../../components/illustrations/FinanceIllustrations';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { VisualHeroBanner } from '../../components/ui/VisualHeroBanner';
import { useDebounce } from '../../hooks/useDebounce';
import { useFinance } from '../../hooks/useFinance';
import {
  CALCULATOR_CATEGORIES,
  CALCULATOR_REGISTRY,
  getCalculatorById,
} from '../../routes/calculatorRegistry';

export function CalculatorHubPage() {
  const {
    calcFavorites,
    toggleCalcFavorite,
    calcHistory,
    debts,
    summaryTotals,
    recentPages,
  } = useFinance();

  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 120);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState('grid');

  const filteredCalculators = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return CALCULATOR_REGISTRY.filter((c) => {
      if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.shortDesc.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    });
  }, [debouncedSearch, selectedCategory]);

  const favoriteCalculators = useMemo(
    () => calcFavorites.map((id) => getCalculatorById(id)).filter(Boolean),
    [calcFavorites]
  );

  const recentlyUsedCalcs = useMemo(() => {
    const fromHistory = calcHistory
      .map((h) => getCalculatorById(h.calculatorId))
      .filter(Boolean);
    const fromRoutes = recentPages
      .map((path) => CALCULATOR_REGISTRY.find((c) => c.path === path))
      .filter(Boolean);
    const unique = new Map();
    [...fromRoutes, ...fromHistory].forEach((c) => {
      if (!unique.has(c.id)) unique.set(c.id, c);
    });
    return Array.from(unique.values()).slice(0, 4);
  }, [calcHistory, recentPages]);

  const recommendedCalculators = useMemo(() => {
    const recs = [];
    if (debts.length > 0) recs.push(getCalculatorById('debt-payoff'));
    if (summaryTotals.savingsRate < 25) recs.push(getCalculatorById('budget'));
    else recs.push(getCalculatorById('sip'));
    recs.push(getCalculatorById('emergency-fund'));
    recs.push(getCalculatorById('net-worth'));
    return recs.filter(Boolean).slice(0, 4);
  }, [debts.length, summaryTotals.savingsRate]);

  return (
    <div className="space-y-6">
      <VisualHeroBanner
        eyebrow="18+ Financial Modeling Tools"
        title="Precision Calculators for Loans, Wealth & Tax"
        description="Run EMI, loan affordability, prepayment savings, SIP, lumpsum, CAGR, GST, and retirement projections with transparent formulas and charts."
        illustration={<CalculatorHubIllustration />}
      />

      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E7EC] bg-white p-4 dark:border-[#233040] dark:bg-[#121A23]">
        <div className="relative flex-1 min-w-56">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search calculators (SIP, EMI, GST, Emergency Fund...)"
            aria-label="Search calculators"
            className="h-9 w-full rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] pl-9 pr-3 text-xs text-[#182230] focus:border-[#0F766E] focus:bg-white focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/calculators/favorites"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E4E7EC] px-3 text-xs font-medium hover:bg-[#F9FAFB] dark:border-[#233040]"
          >
            <Star size={14} className="text-[#D97706]" /> Favorites ({favoriteCalculators.length})
          </Link>
          <Link
            to="/calculators/history"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E4E7EC] px-3 text-xs font-medium hover:bg-[#F9FAFB] dark:border-[#233040]"
          >
            <History size={14} /> History ({calcHistory.length})
          </Link>

          <div className="inline-flex rounded-lg border border-[#E4E7EC] p-0.5 dark:border-[#233040]">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`rounded-md p-1.5 ${viewMode === 'grid' ? 'bg-[#0F766E] text-white' : 'text-[#667085]'}`}
            >
              <LayoutGrid size={14} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`rounded-md p-1.5 ${viewMode === 'list' ? 'bg-[#0F766E] text-white' : 'text-[#667085]'}`}
            >
              <List size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {CALCULATOR_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`h-8 rounded-lg px-3 text-xs font-medium transition-colors ${
              selectedCategory === cat
                ? 'bg-[#0F766E] text-white'
                : 'border border-[#E4E7EC] bg-white text-[#667085] hover:text-[#182230] dark:border-[#233040] dark:bg-[#121A23] dark:text-[#94A3B8]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Recommended & Recently Used */}
      {selectedCategory === 'All' && !debouncedSearch && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card
            title="Recommended for Your Finances"
            subtitle="Based on your current debt, savings rate, and account records"
          >
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {recommendedCalculators.map((calc) => {
                const Icon = calc.icon;
                return (
                  <Link
                    key={calc.id}
                    to={calc.path}
                    className="flex items-center gap-2.5 rounded-lg border border-[#E4E7EC] p-3 hover:border-[#0F766E] dark:border-[#233040]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0FDFA] text-[#0F766E] dark:bg-[#0F766E]/20">
                      <Icon size={16} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">{calc.name}</p>
                      <p className="truncate text-[11px] text-[#667085]">{calc.category}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </Card>

          <Card
            title="Favorites & Recently Used"
            subtitle="Quick launch pinned and recent financial calculators"
          >
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {(recentlyUsedCalcs.length > 0 ? recentlyUsedCalcs : favoriteCalculators.slice(0, 4)).map(
                (calc) => {
                  const Icon = calc.icon;
                  return (
                    <Link
                      key={calc.id}
                      to={calc.path}
                      className="flex items-center gap-2.5 rounded-lg border border-[#E4E7EC] p-3 hover:border-[#0F766E] dark:border-[#233040]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] text-[#0F766E] dark:border-[#233040] dark:bg-[#0B1117]">
                        <Icon size={16} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">{calc.name}</p>
                        <p className="truncate text-[11px] text-[#667085]">{calc.category}</p>
                      </div>
                    </Link>
                  );
                }
              )}
            </div>
          </Card>
        </div>
      )}

      {/* All Calculators Directory */}
      <div
        className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
            : 'space-y-3'
        }
      >
        {filteredCalculators.map((calc) => {
          const Icon = calc.icon;
          const isFav = calcFavorites.includes(calc.id);
          return (
            <div
              key={calc.id}
              role="link"
              tabIndex={0}
              onClick={() => navigate(calc.path)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(calc.path);
                }
              }}
              className={`group flex cursor-pointer justify-between rounded-xl border border-[#E4E7EC] bg-white p-4 transition-colors hover:border-[#0F766E] hover:bg-[#F9FAFB]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] dark:border-[#233040] dark:bg-[#121A23] dark:hover:bg-[#17212C]/70 ${
                viewMode === 'grid' ? 'flex-col gap-4' : 'items-center gap-4'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] text-[#0F766E] dark:border-[#233040] dark:bg-[#0B1117]">
                  <Icon size={17} />
                </span>
                <div className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-[#182230] group-hover:text-[#0F766E] dark:text-[#F1F5F9]">
                    {calc.name}
                  </span>
                  <p className="mt-1 text-xs text-[#667085] dark:text-[#94A3B8]">
                    {calc.shortDesc}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-2">
                <Badge tone="neutral">{calc.category}</Badge>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void toggleCalcFavorite(calc.id);
                    }}
                    className="rounded-md p-1.5 text-[#667085] hover:bg-[#F2F4F7] dark:hover:bg-[#233040]"
                    aria-label={isFav ? `Unfavorite ${calc.name}` : `Favorite ${calc.name}`}
                  >
                    <Star
                      size={15}
                      className={isFav ? 'fill-[#D97706] text-[#D97706]' : ''}
                    />
                  </button>
                  <span className="rounded-lg bg-[#F0FDFA] px-3 py-1.5 text-xs font-medium text-[#0F766E] group-hover:bg-[#CCFBF1] dark:bg-[#0F766E]/20 dark:text-[#5EEAD4]">
                    Open
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
