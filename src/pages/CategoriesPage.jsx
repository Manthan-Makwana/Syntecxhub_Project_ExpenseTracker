import { useCallback, useMemo, useRef, useState } from 'react';
import { Edit3, FolderKanban, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useFinance } from '../hooks/useFinance';
import { formatINR } from '../utils/formatters';

const COLOR_PALETTE = [
  '#0F766E',
  '#16A34A',
  '#0284C7',
  '#4F46E5',
  '#D97706',
  '#DB2777',
  '#7C3AED',
  '#0891B2',
];

export function CategoriesPage() {
  const {
    categories,
    transactions,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useFinance();

  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [color, setColor] = useState('#0F766E');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const nameRef = useRef(null);

  const categoryTotals = useMemo(() => {
    const map = new Map();
    for (const t of transactions) {
      const current = map.get(t.category) || { total: 0, count: 0 };
      map.set(t.category, {
        total: current.total + t.amount,
        count: current.count + 1,
      });
    }
    return map;
  }, [transactions]);

  const handleEdit = useCallback((cat) => {
    setEditingId(cat.id);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color || '#0F766E');
    setDescription(cat.description || '');
    setError('');
    nameRef.current?.focus();
  }, []);

  const resetForm = useCallback(() => {
    setEditingId(null);
    setName('');
    setType('expense');
    setColor('#0F766E');
    setDescription('');
    setError('');
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!name.trim()) {
        setError('Category name is required.');
        nameRef.current?.focus();
        return;
      }

      const payload = {
        name: name.trim(),
        type,
        color,
        icon: 'Tag',
        description: description.trim(),
      };

      if (editingId) await updateCategory(editingId, payload);
      else await addCategory(payload);
      resetForm();
    },
    [name, type, color, description, editingId, updateCategory, addCategory, resetForm]
  );

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card
        title={editingId ? 'Edit Category' : 'Add Category'}
        subtitle="Organize income and expense classifications"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="cat-name" className="mb-1 block text-xs font-medium">
              Category Name <span className="text-[#DC2626]">*</span>
            </label>
            <input
              ref={nameRef}
              id="cat-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="e.g., Pet Care"
              className={inputClass}
            />
            {error && <p className="mt-1 text-xs text-[#DC2626]">{error}</p>}
          </div>

          <div>
            <label htmlFor="cat-type" className="mb-1 block text-xs font-medium">
              Type
            </label>
            <select
              id="cat-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className={inputClass}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium">Color Marker</span>
            <div className="flex flex-wrap gap-2">
              {COLOR_PALETTE.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  className={`h-7 w-7 rounded-full border-2 ${
                    color === swatch ? 'border-[#182230] dark:border-white' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: swatch }}
                  aria-label={`Select color ${swatch}`}
                />
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="cat-desc" className="mb-1 block text-xs font-medium">
              Description
            </label>
            <input
              id="cat-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary of transactions"
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-2">
            {editingId && (
              <Button variant="secondary" onClick={resetForm}>
                Cancel
              </Button>
            )}
            <Button type="submit">
              <Plus size={15} />
              {editingId ? 'Update Category' : 'Add Category'}
            </Button>
          </div>
        </form>
      </Card>

      <div className="lg:col-span-2">
        <Card
          title={`All Categories (${categories.length})`}
          subtitle="Click any category to filter matching ledger records"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {categories.map((cat) => {
              const stats = categoryTotals.get(cat.name) || { total: 0, count: 0 };
              return (
                <div
                  key={cat.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E4E7EC] p-4 dark:border-[#233040]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-white"
                        style={{ backgroundColor: cat.color || '#0F766E' }}
                      >
                        <FolderKanban size={15} />
                      </span>
                      <div>
                        <Link
                          to={`/transactions?category=${encodeURIComponent(cat.name)}`}
                          className="text-sm font-semibold hover:text-[#0F766E] hover:underline"
                        >
                          {cat.name}
                        </Link>
                        <p className="text-xs text-[#667085]">
                          {cat.description || 'Custom category'}
                        </p>
                      </div>
                    </div>
                    <Badge tone={cat.type === 'income' ? 'success' : 'neutral'}>
                      {cat.type}
                    </Badge>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#E4E7EC] pt-3 text-xs dark:border-[#233040]">
                    <span className="tabular-nums text-[#667085]">
                      <strong className="font-semibold text-[#182230] dark:text-[#F1F5F9]">
                        {formatINR(stats.total)}
                      </strong>{' '}
                      across {stats.count} txn(s)
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(cat)}
                        className="rounded p-1.5 text-[#667085] hover:bg-[#F2F4F7]"
                        aria-label={`Edit ${cat.name}`}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(cat.id)}
                        className="rounded p-1.5 text-[#667085] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete category?"
        description="Existing transactions keep their label, while new transactions won't list this category."
        confirmLabel="Delete"
        onConfirm={async () => {
          await deleteCategory(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
