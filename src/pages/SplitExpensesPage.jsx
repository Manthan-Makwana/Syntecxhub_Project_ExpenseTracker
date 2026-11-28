import { useCallback, useRef, useState } from 'react';
import { Plus, Trash2, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { useFinance } from '../hooks/useFinance';
import { computeGroupBalances } from '../utils/splitEngine';
import { formatINR } from '../utils/formatters';

export function SplitExpensesPage() {
  const { splitGroups, addSplitGroup, deleteSplitGroup } = useFinance();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Travel');
  const [participantsText, setParticipantsText] = useState('Aarav, Rohan, Meera');
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const nameRef = useRef(null);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      const participants = participantsText
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);

      if (!name.trim()) {
        setError('Group name is required.');
        nameRef.current?.focus();
        return;
      }
      if (participants.length < 2) {
        setError('Enter at least 2 participant names separated by commas.');
        return;
      }

      setError('');
      await addSplitGroup({
        name: name.trim(),
        category,
        participants: Array.from(new Set(participants)),
        expenses: [],
        settlements: [],
      });
      setName('');
      nameRef.current?.focus();
    },
    [name, category, participantsText, addSplitGroup]
  );

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#CCFBF1] bg-[#F0FDFA] p-4 text-xs text-[#182230] dark:border-[#0F766E]/40 dark:bg-[#0F766E]/15 dark:text-[#CBD5E1]">
        Shared group bills are isolated from your personal Spendwise expense totals to prevent double-counting.
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Create Split Group" subtitle="Trips, roommates, family, or shared events">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs text-[#DC2626]">
                {error}
              </p>
            )}

            <div>
              <label htmlFor="grp-name" className="mb-1 block text-xs font-medium">
                Group Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                ref={nameRef}
                id="grp-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Goa Reunion 2026"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="grp-cat" className="mb-1 block text-xs font-medium">
                Group Type
              </label>
              <select
                id="grp-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                <option value="Travel">Travel</option>
                <option value="Roommates">Roommates</option>
                <option value="Friends">Friends</option>
                <option value="Family">Family</option>
                <option value="College Trip">College Trip</option>
              </select>
            </div>

            <div>
              <label htmlFor="grp-members" className="mb-1 block text-xs font-medium">
                Participants (comma-separated)
              </label>
              <input
                id="grp-members"
                type="text"
                value={participantsText}
                onChange={(e) => setParticipantsText(e.target.value)}
                className={inputClass}
              />
            </div>

            <Button type="submit" className="w-full">
              <Plus size={15} /> Create Group
            </Button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          {splitGroups.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No split groups yet"
              description="Create a group to track shared expenses and calculate simplified settlements."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {splitGroups.map((group) => {
                const summary = computeGroupBalances(group);
                return (
                  <div
                    key={group.id}
                    role="link"
                    tabIndex={0}
                    onClick={() => navigate(`/split-expenses/${group.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate(`/split-expenses/${group.id}`);
                      }
                    }}
                    className="group cursor-pointer rounded-xl border border-[#E4E7EC] bg-white p-5 transition-colors hover:border-[#0F766E] hover:bg-[#F9FAFB]/60 dark:border-[#233040] dark:bg-[#121A23] dark:hover:bg-[#17212C]/70"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-base font-semibold group-hover:text-[#0F766E]">
                          {group.name}
                        </span>
                        <p className="text-xs text-[#667085]">
                          {group.participants.length} participants · {group.expenses.length} bill(s)
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Badge tone="neutral">{group.category}</Badge>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteId(group.id);
                          }}
                          className="rounded p-1 text-[#667085] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                          aria-label={`Delete ${group.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#E4E7EC] pt-3 text-xs dark:border-[#233040]">
                      <div>
                        <span className="text-[#667085]">Total Shared Spend</span>
                        <p className="font-semibold tabular-nums">
                          {formatINR(summary.totalGroupSpend)}
                        </p>
                      </div>
                      <span className="font-medium text-[#0F766E] group-hover:underline">
                        Open &amp; Settle →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete split group?"
        description="All shared bills and settlement records inside this group will be permanently removed."
        confirmLabel="Delete Group"
        onConfirm={async () => {
          await deleteSplitGroup(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
