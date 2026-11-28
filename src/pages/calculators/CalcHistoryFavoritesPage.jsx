import { useMemo, useState } from 'react';
import { Copy, Edit3, ExternalLink, History, Search, Star, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { useFinance } from '../../hooks/useFinance';
import { CALCULATOR_REGISTRY, getCalculatorById } from '../../routes/calculatorRegistry';

export function CalcHistoryFavoritesPage({ mode = 'history' }) {
  const {
    calcHistory,
    calcFavorites,
    renameCalculation,
    saveCalculation,
    deleteCalculation,
    toggleCalcFavorite,
  } = useFinance();

  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [renameText, setRenameText] = useState('');
  const [compareIds, setCompareIds] = useState([]);

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return calcHistory.filter((item) => {
      if (typeFilter !== 'all' && item.calculatorId !== typeFilter) return false;
      if (!q) return true;
      return (
        (item.customName || '').toLowerCase().includes(q) ||
        (item.calculatorName || '').toLowerCase().includes(q)
      );
    });
  }, [calcHistory, search, typeFilter]);

  const comparedItems = useMemo(
    () => compareIds.map((id) => calcHistory.find((h) => h.id === id)).filter(Boolean),
    [compareIds, calcHistory]
  );

  const toggleCompare = (id) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev.slice(-1), id]
    );
  };

  if (mode === 'favorites') {
    const favItems = calcFavorites.map((id) => getCalculatorById(id)).filter(Boolean);
    return (
      <div className="space-y-6">
        {favItems.length === 0 ? (
          <EmptyState
            icon={Star}
            title="No favorite calculators pinned"
            description="Star any calculator from the Hub or inside a calculator toolbar to access it quickly here."
            actionLabel="Browse Calculator Hub"
            onAction={() => navigate('/calculators')}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {favItems.map((calc) => {
              const Icon = calc.icon;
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
                  className="group cursor-pointer rounded-xl border border-[#E4E7EC] bg-white p-5 transition-colors hover:border-[#0F766E] hover:bg-[#F9FAFB]/60 dark:border-[#233040] dark:bg-[#121A23] dark:hover:bg-[#17212C]/70"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F0FDFA] text-[#0F766E]">
                        <Icon size={17} />
                      </span>
                      <div>
                        <span className="text-sm font-semibold group-hover:text-[#0F766E]">
                          {calc.name}
                        </span>
                        <p className="text-xs text-[#667085]">{calc.category}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void toggleCalcFavorite(calc.id);
                      }}
                      className="rounded p-1.5 text-[#D97706] hover:bg-[#F2F4F7] dark:hover:bg-[#233040]"
                      aria-label={`Remove ${calc.name} from favorites`}
                    >
                      <Star size={15} className="fill-[#D97706]" />
                    </button>
                  </div>
                  <p className="mt-3 text-xs text-[#667085]">{calc.shortDesc}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] group-hover:underline">
                    Open Calculator <ExternalLink size={12} />
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E7EC] bg-white p-4 dark:border-[#233040] dark:bg-[#121A23]">
        <div className="relative flex-1 min-w-52">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved calculations..."
            className="h-9 w-full rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] pl-8 pr-3 text-xs dark:border-[#233040] dark:bg-[#0B1117]"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter history by calculator type"
          className="h-9 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs dark:border-[#233040] dark:bg-[#0B1117]"
        >
          <option value="all">All Calculators</option>
          {CALCULATOR_REGISTRY.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {comparedItems.length === 2 && (
        <Card title="Saved Scenario Comparison" subtitle="Side-by-side comparison of 2 selected calculations">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {comparedItems.map((item) => (
              <div key={item.id} className="rounded-lg border border-[#E4E7EC] p-3 text-xs dark:border-[#233040]">
                <p className="font-semibold">{item.customName || item.calculatorName}</p>
                <p className="text-[#667085]">{item.calculatorName}</p>
                <dl className="mt-2 space-y-1">
                  {Object.entries(item.results || {}).map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <dt className="text-[#667085] capitalize">{k}</dt>
                      <dd className="font-semibold tabular-nums">
                        {typeof v === 'number' ? v.toLocaleString('en-IN') : String(v)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </Card>
      )}

      {filteredHistory.length === 0 ? (
        <EmptyState
          icon={History}
          title="No saved calculations yet"
          description="Use the Save button inside any Spendwise calculator to build a persistent comparison log."
          actionLabel="Open Calculator Hub"
          onAction={() => navigate('/calculators')}
        />
      ) : (
        <div className="space-y-3">
          {filteredHistory.map((item) => {
            const calc = getCalculatorById(item.calculatorId);
            const isComparing = compareIds.includes(item.id);
            return (
              <Card key={item.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    {editingId === item.id ? (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          await renameCalculation(item.id, renameText.trim() || item.calculatorName);
                          setEditingId(null);
                        }}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={renameText}
                          onChange={(e) => setRenameText(e.target.value)}
                          className="h-8 rounded border border-[#E4E7EC] px-2 text-xs dark:border-[#233040] dark:bg-[#0B1117]"
                        />
                        <Button type="submit" size="sm">
                          Save
                        </Button>
                      </form>
                    ) : (
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold">
                          {item.customName || item.calculatorName}
                        </h3>
                        <Badge tone="neutral">{item.calculatorName}</Badge>
                      </div>
                    )}
                    <p className="mt-0.5 text-[11px] text-[#667085]">
                      Saved {new Date(item.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      variant={isComparing ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => toggleCompare(item.id)}
                    >
                      {isComparing ? 'Selected' : 'Compare'}
                    </Button>
                    {calc && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(calc.path)}
                      >
                        Reopen
                      </Button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setRenameText(item.customName || item.calculatorName);
                      }}
                      className="rounded p-1.5 text-[#667085] hover:bg-[#F2F4F7]"
                      aria-label="Rename calculation"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void saveCalculation({
                          calculatorId: item.calculatorId,
                          calculatorName: item.calculatorName,
                          customName: `${item.customName || item.calculatorName} (Copy)`,
                          inputs: item.inputs,
                          results: item.results,
                        })
                      }
                      className="rounded p-1.5 text-[#667085] hover:bg-[#F2F4F7]"
                      aria-label="Duplicate calculation"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteCalculation(item.id)}
                      className="rounded p-1.5 text-[#667085] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                      aria-label="Delete calculation"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-4 border-t border-[#E4E7EC] pt-3 text-xs dark:border-[#233040]">
                  {Object.entries(item.results || {}).map(([k, v]) => (
                    <div key={k}>
                      <span className="text-[#667085] capitalize">{k}: </span>
                      <strong className="tabular-nums">
                        {typeof v === 'number' ? v.toLocaleString('en-IN') : String(v)}
                      </strong>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
