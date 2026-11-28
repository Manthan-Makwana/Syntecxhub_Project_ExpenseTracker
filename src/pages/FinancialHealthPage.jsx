import { FinancialHealthCard } from '../components/FinancialHealthCard';
import { SafeToSpendCard } from '../components/SafeToSpendCard';
import { useFinance } from '../hooks/useFinance';

export function FinancialHealthPage() {
  const { healthScore, safeToSpend } = useFinance();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <FinancialHealthCard healthScore={healthScore} />
      <SafeToSpendCard safeToSpend={safeToSpend} />
    </div>
  );
}
