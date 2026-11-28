import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Download,
  Edit3,
  FileSpreadsheet,
  Plus,
  Receipt,
  Search,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { EmptyTransactionsIllustration } from '../components/illustrations/FinanceIllustrations';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { useFinance } from '../hooks/useFinance';
import { PAYMENT_METHODS } from '../services/seedData';
import {
  exportTransactionsCsv,
  exportTransactionsExcel,
  formatDate,
  formatINR,
} from '../utils/formatters';

const PAGE_SIZE = 8;

export function TransactionsPage() {
  const {
    transactions,
    categories,
    addTransaction,
    deleteTransaction,
    bulkDeleteTransactions,
  } = useFinance();

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchRef = useRef(null);

  // URL-synced filters
  const query = searchParams.get('q') || '';
  const typeFilter = searchParams.get('type') || 'all';
  const categoryFilter = searchParams.get('category') || 'all';
  const methodFilter = searchParams.get('method') || 'all';
  const dateFrom = searchParams.get('from') || '';
  const dateTo = searchParams.get('to') || '';
  const sortBy = searchParams.get('sort') || 'date-desc';
  const pageParam = Math.max(1, Number(searchParams.get('page')) || 1);

  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [deleteTarget, setDeleteTarget] = useState(null); // string | 'bulk' | null
  const [isDeleting, setIsDeleting] = useState(false);

  const updateParam = useCallback(
    (key, value) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value || value === 'all' || (key === 'sort' && value === 'date-desc')) {
            next.delete(key);
          } else {
            next.set(key, String(value));
          }
          if (key !== 'page') next.delete('page');
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const clearAllFilters = useCallback(() => {
    setSearchParams({}, { replace: true });
    searchRef.current?.focus();
  }, [setSearchParams]);

  const filteredTransactions = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matched = transactions.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (methodFilter !== 'all' && t.paymentMethod !== methodFilter) return false;
      if (dateFrom && t.date < dateFrom) return false;
      if (dateTo && t.date > dateTo) return false;

      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        (t.merchant || '').toLowerCase().includes(q) ||
        (t.notes || '').toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });

    return [...matched].sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':
          return a.date.localeCompare(b.date);
        case 'amount-desc':
          return b.amount - a.amount;
        case 'amount-asc':
          return a.amount - b.amount;
        case 'date-desc':
        default:
          return b.date.localeCompare(a.date);
      }
    });
  }, [
    transactions,
    query,
    typeFilter,
    categoryFilter,
    methodFilter,
    dateFrom,
    dateTo,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / PAGE_SIZE));
  const currentPage = Math.min(pageParam, totalPages);

  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredTransactions.slice(start, start + PAGE_SIZE);
  }, [filteredTransactions, currentPage]);

  const allPageSelected =
    paginatedTransactions.length > 0 &&
    paginatedTransactions.every((t) => selectedIds.has(t.id));

  const toggleSelectAllPage = useCallback(() => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        paginatedTransactions.forEach((t) => next.delete(t.id));
      } else {
        paginatedTransactions.forEach((t) => next.add(t.id));
      }
      return next;
    });
  }, [allPageSelected, paginatedTransactions]);

  const toggleSelectOne = useCallback((id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleDuplicate = useCallback(
    async (txn) => {
      const { id: _ignore, ...rest } = txn;
      await addTransaction({
        ...rest,
        title: `${txn.title} (Copy)`,
      });
    },
    [addTransaction]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      if (deleteTarget === 'bulk') {
        const ids = Array.from(selectedIds);
        await bulkDeleteTransactions(ids);
        setSelectedIds(new Set());
      } else {
        await deleteTransaction(deleteTarget);
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(deleteTarget);
          return next;
        });
      }
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  }, [deleteTarget, selectedIds, bulkDeleteTransactions, deleteTransaction]);

  const hasActiveFilters =
    Boolean(query) ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    methodFilter !== 'all' ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  const inputClass =
    'h-9 rounded-lg border border-[#E4E7EC] bg-white px-3 text-xs text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-[#667085] dark:text-[#94A3B8]">
            {filteredTransactions.length} matching transaction(s)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {selectedIds.size > 0 && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => setDeleteTarget('bulk')}
            >
              <Trash2 size={14} />
              Delete Selected ({selectedIds.size})
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => exportTransactionsCsv(filteredTransactions)}
            disabled={filteredTransactions.length === 0}
          >
            <Download size={14} />
            Export CSV
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => exportTransactionsExcel(filteredTransactions)}
            disabled={filteredTransactions.length === 0}
          >
            <FileSpreadsheet size={14} />
            Export Excel
          </Button>
          <Button size="sm" onClick={() => navigate('/transactions/new')}>
            <Plus size={14} />
            Add Transaction
          </Button>
        </div>
      </div>

      {/* Filters Panel */}
      <Card bodyClassName="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]"
            />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => updateParam('q', e.target.value)}
              placeholder="Search title, merchant, notes..."
              aria-label="Filter transactions by search"
              className={`${inputClass} w-full pl-8`}
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => updateParam('type', e.target.value)}
            aria-label="Filter by transaction type"
            className={inputClass}
          >
            <option value="all">All Types</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => updateParam('category', e.target.value)}
            aria-label="Filter by category"
            className={inputClass}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={methodFilter}
            onChange={(e) => updateParam('method', e.target.value)}
            aria-label="Filter by payment method"
            className={inputClass}
          >
            <option value="all">All Methods</option>
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => updateParam('sort', e.target.value)}
            aria-label="Sort transactions"
            className={inputClass}
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E7EC] pt-3 dark:border-[#233040]">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="flex items-center gap-1.5 text-[#667085]">
              <span>From</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => updateParam('from', e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex items-center gap-1.5 text-[#667085]">
              <span>To</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => updateParam('to', e.target.value)}
                className={inputClass}
              />
            </label>
          </div>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearAllFilters}>
              Reset Filters
            </Button>
          )}
        </div>
      </Card>

      {/* Transactions Table (Desktop) & Cards (Mobile) */}
      {filteredTransactions.length === 0 ? (
        <EmptyState
          icon={Receipt}
          illustration={<EmptyTransactionsIllustration />}
          title={
            transactions.length === 0
              ? 'No transactions recorded yet'
              : 'No transactions match these filters'
          }
          description={
            transactions.length === 0
              ? 'Start by recording your first income or expense.'
              : 'Adjust your search query, category, or date range.'
          }
          actionLabel={transactions.length === 0 ? 'Add Transaction' : 'Reset Filters'}
          onAction={
            transactions.length === 0
              ? () => navigate('/transactions/new')
              : clearAllFilters
          }
        />
      ) : (
        <Card bodyClassName="p-0">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E4E7EC] bg-[#F9FAFB] text-xs font-medium text-[#667085] dark:border-[#233040] dark:bg-[#17212C] dark:text-[#94A3B8]">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allPageSelected}
                      onChange={toggleSelectAllPage}
                      aria-label="Select all on current page"
                      className="h-4 w-4 rounded border-[#E4E7EC]"
                    />
                  </th>
                  <th className="px-4 py-3">Transaction</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Payment Method</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC] dark:divide-[#233040]">
                {paginatedTransactions.map((txn) => (
                  <tr
                    key={txn.id}
                    className="hover:bg-[#F9FAFB] dark:hover:bg-[#17212C]/60"
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(txn.id)}
                        onChange={() => toggleSelectOne(txn.id)}
                        aria-label={`Select ${txn.title}`}
                        className="h-4 w-4 rounded border-[#E4E7EC]"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/transactions/${txn.id}`}
                        className="font-medium text-[#182230] hover:text-[#0F766E] hover:underline dark:text-[#F1F5F9] dark:hover:text-[#14B8A6]"
                      >
                        {txn.title}
                      </Link>
                      {txn.merchant && (
                        <p className="text-xs text-[#667085] dark:text-[#94A3B8]">
                          {txn.merchant}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#344054] dark:text-[#CBD5E1]">
                      {txn.category}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#667085] dark:text-[#94A3B8]">
                      {txn.paymentMethod}
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums text-[#667085] dark:text-[#94A3B8]">
                      {formatDate(txn.date)}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-semibold tabular-nums ${
                        txn.type === 'income'
                          ? 'text-[#16A34A]'
                          : 'text-[#182230] dark:text-[#F1F5F9]'
                      }`}
                    >
                      {txn.type === 'income' ? '+' : '−'}
                      {formatINR(txn.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={txn.type === 'income' ? 'success' : 'neutral'}>
                        {txn.type === 'income' ? 'Income' : 'Expense'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => navigate(`/transactions/${txn.id}/edit`)}
                          className="rounded-md p-1.5 text-[#667085] hover:bg-[#F2F4F7] hover:text-[#182230] dark:hover:bg-[#17212C]"
                          title="Edit"
                          aria-label={`Edit ${txn.title}`}
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDuplicate(txn)}
                          className="rounded-md p-1.5 text-[#667085] hover:bg-[#F2F4F7] hover:text-[#182230] dark:hover:bg-[#17212C]"
                          title="Duplicate"
                          aria-label={`Duplicate ${txn.title}`}
                        >
                          <Copy size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(txn.id)}
                          className="rounded-md p-1.5 text-[#667085] hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:hover:bg-[#DC2626]/20"
                          title="Delete"
                          aria-label={`Delete ${txn.title}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <ul className="divide-y divide-[#E4E7EC] md:hidden dark:divide-[#233040]">
            {paginatedTransactions.map((txn) => (
              <li key={txn.id} className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(txn.id)}
                      onChange={() => toggleSelectOne(txn.id)}
                      aria-label={`Select ${txn.title}`}
                      className="mt-1 h-4 w-4 rounded border-[#E4E7EC]"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/transactions/${txn.id}`}
                        className="block truncate text-sm font-semibold text-[#182230] dark:text-[#F1F5F9]"
                      >
                        {txn.title}
                      </Link>
                      <p className="text-xs text-[#667085]">
                        {txn.category} · {txn.paymentMethod}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-sm font-semibold tabular-nums ${
                      txn.type === 'income' ? 'text-[#16A34A]' : ''
                    }`}
                  >
                    {txn.type === 'income' ? '+' : '−'}
                    {formatINR(txn.amount)}
                  </span>
                </div>
                <div className="flex items-center justify-between pl-6 text-xs text-[#667085]">
                  <span>{formatDate(txn.date)}</span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/transactions/${txn.id}/edit`}
                      className="font-medium text-[#0F766E]"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleDuplicate(txn)}
                      className="font-medium"
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(txn.id)}
                      className="font-medium text-[#DC2626]"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#E4E7EC] px-4 py-3 text-xs dark:border-[#233040]">
              <span className="text-[#667085]">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => updateParam('page', currentPage - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => updateParam('page', currentPage + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={
          deleteTarget === 'bulk'
            ? `Delete ${selectedIds.size} selected transaction(s)?`
            : 'Delete transaction?'
        }
        description="This action permanently removes the selected record(s) from your ledger and recalculates budgets and insights."
        confirmLabel="Delete"
        isProcessing={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
