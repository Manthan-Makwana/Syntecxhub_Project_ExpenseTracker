import { useCallback, useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CalculatorShell, SliderField } from '../../components/calculators/CalculatorShell';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import { useFinance } from '../../hooks/useFinance';
import {
  calculateEmergencyFund,
  calculateFinancialFreedom,
  calculateOpportunityCost,
} from '../../utils/calculatorEngine';
import { simulateDebtStrategy } from '../../utils/debtEngine';
import { formatINR, getMonthKey } from '../../utils/formatters';

export function AdvancedPlanningCalculatorsPage({ tool = 'net-worth' }) {
  const {
    transactions,
    goals,
    debts,
    liquidCashTotal,
    creditCardLiabilityTotal,
    showToast,
  } = useFinance();

  // Budget 50/30/20
  const [monthlyIncome, setMonthlyIncome] = useState(95000);
  const [needsPct, setNeedsPct] = useState(50);
  const [wantsPct, setWantsPct] = useState(30);

  // Emergency Fund
  const [monthlyEssentials, setMonthlyEssentials] = useState(38000);
  const [coverageMonths, setCoverageMonths] = useState(6);
  const [efSaved, setEfSaved] = useState(195000);

  // Savings Goal Calc
  const [goalTarget, setGoalTarget] = useState(300000);
  const [goalSaved, setGoalSaved] = useState(90000);
  const [goalMonths, setGoalMonths] = useState(12);

  // Debt payoff
  const [debtExtra, setDebtExtra] = useState(5000);

  // Net Worth (avoiding duplicate counting via explicit import flag)
  const [importedAccountsIncluded, setImportedAccountsIncluded] = useState(true);
  const [nwAssets, setNwAssets] = useState({
    cashAndBank: 0,
    investments: 480000,
    property: 0,
    vehicles: 550000,
    otherAssets: 50000,
  });
  const [nwLiabilities, setNwLiabilities] = useState({
    loansAndCards: 0,
    otherDebt: 0,
  });

  // Financial Freedom
  const [ffMonthlyExp, setFfMonthlyExp] = useState(55000);
  const [ffSwr, setFfSwr] = useState(4);
  const [ffInf, setFfInf] = useState(6);
  const [ffYears, setFfYears] = useState(12);
  const [ffReturn, setFfReturn] = useState(11);
  const [ffCurrent, setFfCurrent] = useState(500000);

  // Opportunity Cost
  const [oppAmount, setOppAmount] = useState(65000);
  const [oppYears, setOppYears] = useState(10);
  const [oppPrimaryReturn, setOppPrimaryReturn] = useState(12);
  const [oppCompareReturn, setOppCompareReturn] = useState(7);

  // Imports from Spendwise live data
  const importMonthlyIncomeAndEssentials = useCallback(() => {
    const curMonth = new Date().toISOString().slice(0, 7);
    const monthTxns = transactions.filter((t) => getMonthKey(t.date) === curMonth);
    const inc = monthTxns
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const essentials = monthTxns
      .filter(
        (t) =>
          t.type === 'expense' &&
          ['Housing & Rent', 'Food & Groceries', 'Utilities & Bills', 'Health & Medical'].includes(
            t.category
          )
      )
      .reduce((s, t) => s + t.amount, 0);
    if (inc > 0) setMonthlyIncome(inc);
    if (essentials > 0) setMonthlyEssentials(essentials);
    showToast('Imported current month income & essential spending.');
  }, [transactions, showToast]);

  const importNetWorthAccounts = useCallback(() => {
    const debtTotal = debts.reduce((s, d) => s + (Number(d.outstandingBalance) || 0), 0);
    setNwAssets((p) => ({ ...p, cashAndBank: Math.round(liquidCashTotal) }));
    setNwLiabilities((p) => ({
      ...p,
      loansAndCards: Math.round(creditCardLiabilityTotal + debtTotal),
    }));
    setImportedAccountsIncluded(true);
    showToast('Imported Spendwise accounts, credit cards, and debts (no double-counting).');
  }, [liquidCashTotal, creditCardLiabilityTotal, debts, showToast]);

  if (tool === 'budget') {
    const savingsPct = Math.max(100 - needsPct - wantsPct, 0);
    const needsAmt = (monthlyIncome * needsPct) / 100;
    const wantsAmt = (monthlyIncome * wantsPct) / 100;
    const savingsAmt = (monthlyIncome * savingsPct) / 100;

    return (
      <CalculatorShell
        calculatorId="budget"
        title="50/30/20 Budget Planner"
        description="Allocate monthly take-home income across essentials, lifestyle, and savings"
        onReset={() => {
          setMonthlyIncome(95000);
          setNeedsPct(50);
          setWantsPct(30);
        }}
        inputsSnapshot={{ monthlyIncome, needsPct, wantsPct }}
        resultsSnapshot={{ needsAmt, wantsAmt, savingsAmt }}
        copySummaryText={`Needs: ${formatINR(needsAmt)} | Wants: ${formatINR(wantsAmt)} | Savings: ${formatINR(savingsAmt)}`}
        methodology="Allocates Monthly Income proportionally across Needs, Wants, and Savings (100% − Needs% − Wants%)."
        extraActions={
          <Button size="sm" variant="secondary" onClick={importMonthlyIncomeAndEssentials}>
            Import Ledger Income
          </Button>
        }
        inputsPanel={
          <div className="space-y-4">
            <SliderField id="bud-inc" label="Monthly Income" prefix="₹" min={5000} max={500000} step={2500} value={monthlyIncome} onChange={setMonthlyIncome} />
            <SliderField id="bud-needs" label="Needs Allocation" suffix="%" min={10} max={80} step={5} value={needsPct} onChange={setNeedsPct} />
            <SliderField id="bud-wants" label="Wants Allocation" suffix="%" min={0} max={Math.max(90 - needsPct, 0)} step={5} value={wantsPct} onChange={setWantsPct} />
          </div>
        }
        resultsSummary={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label={`Needs (${needsPct}%)`} value={formatINR(needsAmt)} />
            <StatCard label={`Wants (${wantsPct}%)`} value={formatINR(wantsAmt)} tone="warning" />
            <StatCard label={`Savings (${savingsPct}%)`} value={formatINR(savingsAmt)} tone="success" />
          </div>
        }
      />
    );
  }

  if (tool === 'emergency-fund') {
    const ef = calculateEmergencyFund({
      monthlyEssentials,
      coverageMonths,
      currentSavings: efSaved,
    });
    return (
      <CalculatorShell
        calculatorId="emergency-fund"
        title="Emergency Fund Calculator"
        description="Size your safety reserve from actual essential monthly expenses"
        onReset={() => {
          setMonthlyEssentials(38000);
          setCoverageMonths(6);
          setEfSaved(195000);
        }}
        inputsSnapshot={{ monthlyEssentials, coverageMonths, currentSavings: efSaved }}
        resultsSnapshot={{
          targetAmount: ef.targetAmount,
          remainingAmount: ef.remainingAmount,
          coverageAchievedMonths: Number(ef.coverageAchievedMonths.toFixed(1)),
        }}
        copySummaryText={`Emergency Target: ${formatINR(ef.targetAmount)} | Remaining: ${formatINR(ef.remainingAmount)}`}
        methodology="Recommended Emergency Fund = Monthly Essential Expenses × Desired Coverage Months (typically 3–12 months)."
        extraActions={
          <Button size="sm" variant="secondary" onClick={importMonthlyIncomeAndEssentials}>
            Import Essential Expenses
          </Button>
        }
        inputsPanel={
          <div className="space-y-4">
            <SliderField id="ef-ess" label="Monthly Essential Expenses" prefix="₹" min={5000} max={250000} step={1000} value={monthlyEssentials} onChange={setMonthlyEssentials} />
            <SliderField id="ef-mo" label="Coverage Period" suffix="mo" min={1} max={18} step={1} value={coverageMonths} onChange={setCoverageMonths} />
            <SliderField id="ef-sav" label="Current Emergency Savings" prefix="₹" min={0} max={2000000} step={5000} value={efSaved} onChange={setEfSaved} />
          </div>
        }
        resultsSummary={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Target Fund" value={formatINR(ef.targetAmount)} tone="primary" />
            <StatCard label="Remaining Gap" value={formatINR(ef.remainingAmount)} tone={ef.remainingAmount === 0 ? 'success' : 'warning'} />
            <StatCard label="Current Runway" value={`${ef.coverageAchievedMonths.toFixed(1)} mo`} subtext={`${Math.round(ef.progressPercent)}% funded`} />
          </div>
        }
      />
    );
  }

  if (tool === 'savings') {
    const remaining = Math.max(goalTarget - goalSaved, 0);
    const monthlyNeeded = Math.ceil(remaining / Math.max(goalMonths, 1));
    return (
      <CalculatorShell
        calculatorId="savings"
        title="Savings Goal Calculator"
        description="Determine monthly contribution required to reach a target milestone"
        onReset={() => {
          setGoalTarget(300000);
          setGoalSaved(90000);
          setGoalMonths(12);
        }}
        inputsSnapshot={{ goalTarget, goalSaved, goalMonths }}
        resultsSnapshot={{ remaining, monthlyNeeded }}
        copySummaryText={`Need ${formatINR(monthlyNeeded)}/mo for ${goalMonths} months to reach ${formatINR(goalTarget)}`}
        methodology="Monthly Savings Required = max(Target Amount − Current Saved, 0) / Months Remaining."
        extraActions={
          goals.length > 0 && (
            <select
              aria-label="Import from Savings Goals"
              defaultValue=""
              onChange={(e) => {
                const g = goals.find((item) => item.id === e.target.value);
                if (!g) return;
                setGoalTarget(g.targetAmount);
                setGoalSaved(g.savedAmount);
                showToast(`Imported goal "${g.name}".`);
              }}
              className="h-8 rounded-lg border border-[#E4E7EC] bg-white px-2 text-xs dark:border-[#233040] dark:bg-[#0B1117]"
            >
              <option value="" disabled>
                Import Goal...
              </option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          )
        }
        inputsPanel={
          <div className="space-y-4">
            <SliderField id="sg-target" label="Target Amount" prefix="₹" min={5000} max={5000000} step={5000} value={goalTarget} onChange={setGoalTarget} />
            <SliderField id="sg-saved" label="Already Saved" prefix="₹" min={0} max={goalTarget} step={5000} value={goalSaved} onChange={setGoalSaved} />
            <SliderField id="sg-months" label="Months to Goal" suffix="mo" min={1} max={120} step={1} value={goalMonths} onChange={setGoalMonths} />
          </div>
        }
        resultsSummary={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Monthly Contribution" value={formatINR(monthlyNeeded)} tone="primary" />
            <StatCard label="Remaining Gap" value={formatINR(remaining)} />
            <StatCard label="Progress" value={`${Math.round((goalSaved / Math.max(goalTarget, 1)) * 100)}%`} tone="success" />
          </div>
        }
      />
    );
  }

  if (tool === 'debt-payoff') {
    const avalanche = simulateDebtStrategy({ debts, strategy: 'avalanche', extraMonthlyPayment: debtExtra });
    const snowball = simulateDebtStrategy({ debts, strategy: 'snowball', extraMonthlyPayment: debtExtra });
    const saved = Math.max(snowball.totalInterestPaid - avalanche.totalInterestPaid, 0);

    return (
      <CalculatorShell
        calculatorId="debt-payoff"
        title="Debt Payoff Planner"
        description="Compare Snowball vs Avalanche using your Debt Manager records"
        onReset={() => setDebtExtra(5000)}
        inputsSnapshot={{ debtExtra, debtCount: debts.length }}
        resultsSnapshot={{
          avalancheMonths: avalanche.monthsToDebtFree,
          avalancheInterest: avalanche.totalInterestPaid,
          snowballMonths: snowball.monthsToDebtFree,
          snowballInterest: snowball.totalInterestPaid,
        }}
        copySummaryText={`Avalanche: ${avalanche.monthsToDebtFree} mo (${formatINR(avalanche.totalInterestPaid)} interest) vs Snowball: ${snowball.monthsToDebtFree} mo`}
        methodology="Imports active records from Debt Manager. Avalanche targets highest APR first; Snowball targets lowest balance first."
        inputsPanel={
          <div className="space-y-4">
            <SliderField id="dp-extra" label="Extra Monthly Repayment" prefix="₹" min={0} max={50000} step={500} value={debtExtra} onChange={setDebtExtra} />
            <p className="text-xs text-[#667085]">
              Analyzing {debts.length} active loan(s) from your Debt Manager.
            </p>
          </div>
        }
        resultsSummary={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Avalanche Debt-Free" value={avalanche.debtFreeDateLabel} subtext={`${avalanche.monthsToDebtFree} mo · ${formatINR(avalanche.totalInterestPaid)} int`} tone="primary" />
            <StatCard label="Snowball Debt-Free" value={snowball.debtFreeDateLabel} subtext={`${snowball.monthsToDebtFree} mo · ${formatINR(snowball.totalInterestPaid)} int`} />
            <StatCard label="Avalanche Advantage" value={formatINR(saved)} subtext="Interest saved vs Snowball" tone="success" />
          </div>
        }
      />
    );
  }

  if (tool === 'financial-freedom') {
    const ff = calculateFinancialFreedom({
      desiredMonthlyExpenses: ffMonthlyExp,
      withdrawalRate: ffSwr,
      inflationRate: ffInf,
      yearsToGoal: ffYears,
      expectedReturn: ffReturn,
      currentInvested: ffCurrent,
    });
    return (
      <CalculatorShell
        calculatorId="financial-freedom"
        title="Financial Freedom (FIRE) Calculator"
        description="Illustrative corpus estimation based on withdrawal rate and inflation"
        onReset={() => {
          setFfMonthlyExp(55000);
          setFfSwr(4);
          setFfInf(6);
          setFfYears(12);
          setFfReturn(11);
          setFfCurrent(500000);
        }}
        inputsSnapshot={{ ffMonthlyExp, ffSwr, ffInf, ffYears, ffReturn, ffCurrent }}
        resultsSnapshot={{
          targetCorpus: Math.round(ff.targetCorpus),
          requiredMonthlySip: Math.round(ff.requiredMonthlySip),
        }}
        copySummaryText={`FIRE Corpus: ${formatINR(ff.targetCorpus)} | Monthly SIP: ${formatINR(ff.requiredMonthlySip)}`}
        methodology="Illustrative projection only. Target Corpus = (Inflation-Adjusted Monthly Expense × 12) / Safe Withdrawal Rate."
        inputsPanel={
          <div className="space-y-3.5">
            <SliderField id="ff-exp" label="Desired Monthly Expenses (Today)" prefix="₹" min={10000} max={300000} step={2500} value={ffMonthlyExp} onChange={setFfMonthlyExp} />
            <SliderField id="ff-swr" label="Annual Withdrawal Rate" suffix="%" min={2} max={7} step={0.25} value={ffSwr} onChange={setFfSwr} />
            <SliderField id="ff-inf" label="Assumed Inflation" suffix="%" min={2} max={10} step={0.5} value={ffInf} onChange={setFfInf} />
            <SliderField id="ff-yrs" label="Years to Independence" suffix="yrs" min={1} max={35} step={1} value={ffYears} onChange={setFfYears} />
            <SliderField id="ff-ret" label="Expected Annual Return" suffix="%" min={4} max={18} step={0.5} value={ffReturn} onChange={setFfReturn} />
            <SliderField id="ff-cur" label="Current Invested Portfolio" prefix="₹" min={0} max={20000000} step={25000} value={ffCurrent} onChange={setFfCurrent} />
          </div>
        }
        resultsSummary={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Target Corpus" value={formatINR(ff.targetCorpus, true)} subtext={formatINR(ff.targetCorpus)} tone="primary" />
            <StatCard label="Required Monthly SIP" value={formatINR(ff.requiredMonthlySip)} tone="warning" />
            <StatCard label="Future Monthly Need" value={formatINR(ff.futureMonthlyExpense)} />
          </div>
        }
      />
    );
  }

  if (tool === 'opportunity-cost') {
    const opp = calculateOpportunityCost({
      purchaseAmount: oppAmount,
      years: oppYears,
      primaryReturn: oppPrimaryReturn,
      comparisonReturn: oppCompareReturn,
    });
    return (
      <CalculatorShell
        calculatorId="opportunity-cost"
        title="Opportunity Cost Calculator"
        description="Compare spending cash now versus investing it across two return assumptions"
        onReset={() => {
          setOppAmount(65000);
          setOppYears(10);
          setOppPrimaryReturn(12);
          setOppCompareReturn(7);
        }}
        inputsSnapshot={{ oppAmount, oppYears, oppPrimaryReturn, oppCompareReturn }}
        resultsSnapshot={{
          futureValuePrimary: Math.round(opp.futureValuePrimary),
          futureValueComparison: Math.round(opp.futureValueComparison),
        }}
        copySummaryText={`Spending ${formatINR(oppAmount)} could grow to ${formatINR(opp.futureValuePrimary)} at ${oppPrimaryReturn}% in ${oppYears} yrs.`}
        methodology="Hypothetical Future Value = Purchase Amount × (1 + Return Rate)^Years."
        inputsPanel={
          <div className="space-y-4">
            <SliderField id="opp-amt" label="Purchase Amount" prefix="₹" min={1000} max={2000000} step={1000} value={oppAmount} onChange={setOppAmount} />
            <SliderField id="opp-yrs" label="Horizon" suffix="yrs" min={1} max={30} step={1} value={oppYears} onChange={setOppYears} />
            <SliderField id="opp-r1" label="Primary Return Assumption" suffix="%" min={1} max={20} step={0.5} value={oppPrimaryReturn} onChange={setOppPrimaryReturn} />
            <SliderField id="opp-r2" label="Conservative Return Assumption" suffix="%" min={1} max={15} step={0.5} value={oppCompareReturn} onChange={setOppCompareReturn} />
          </div>
        }
        resultsSummary={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label={`Value @ ${oppPrimaryReturn}%`} value={formatINR(opp.futureValuePrimary)} tone="primary" />
            <StatCard label={`Value @ ${oppCompareReturn}%`} value={formatINR(opp.futureValueComparison)} />
            <StatCard label="Forgone Gain" value={formatINR(opp.forgoneGain)} tone="warning" />
          </div>
        }
        chartsPanel={
          <Card title="Compounded Opportunity Cost Trajectory">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={opp.chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#667085' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#667085' }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                  <Tooltip formatter={(v) => formatINR(v)} />
                  <Line type="monotone" dataKey="equityValue" name={`${oppPrimaryReturn}% Return`} stroke="#0F766E" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="conservativeValue" name={`${oppCompareReturn}% Return`} stroke="#D97706" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        }
      />
    );
  }

  // Net Worth Calculator (default)
  const effectiveCash = importedAccountsIncluded && nwAssets.cashAndBank === 0 ? liquidCashTotal : nwAssets.cashAndBank;
  const effectiveLoans =
    importedAccountsIncluded && nwLiabilities.loansAndCards === 0
      ? creditCardLiabilityTotal + debts.reduce((s, d) => s + (Number(d.outstandingBalance) || 0), 0)
      : nwLiabilities.loansAndCards;

  const totalAssets =
    effectiveCash +
    nwAssets.investments +
    nwAssets.property +
    nwAssets.vehicles +
    nwAssets.otherAssets;
  const totalLiabilities = effectiveLoans + nwLiabilities.otherDebt;
  const netWorth = totalAssets - totalLiabilities;

  return (
    <CalculatorShell
      calculatorId="net-worth"
      title="Net Worth Calculator"
      description="Total Assets minus Total Liabilities (imports Spendwise accounts & debts without double-counting)"
      onReset={() => {
        setNwAssets({ cashAndBank: 0, investments: 480000, property: 0, vehicles: 550000, otherAssets: 50000 });
        setNwLiabilities({ loansAndCards: 0, otherDebt: 0 });
        setImportedAccountsIncluded(true);
      }}
      inputsSnapshot={{ totalAssets, totalLiabilities }}
      resultsSnapshot={{ totalAssets, totalLiabilities, netWorth }}
      copySummaryText={`Net Worth: ${formatINR(netWorth)} (Assets ${formatINR(totalAssets)} − Liabilities ${formatINR(totalLiabilities)})`}
      methodology="Net Worth = Total Assets − Total Liabilities. When importing Spendwise balances, recorded cash/bank accounts replace manual cash entries to avoid double-counting."
      extraActions={
        <Button size="sm" variant="secondary" onClick={importNetWorthAccounts}>
          Sync Accounts &amp; Debts
        </Button>
      }
      inputsPanel={
        <div className="space-y-3 text-xs">
          <p className="font-semibold text-[#16A34A]">Assets (₹)</p>
          {[
            { key: 'cashAndBank', label: 'Cash & Bank Accounts', val: effectiveCash },
            { key: 'investments', label: 'Mutual Funds / Stocks / FD', val: nwAssets.investments },
            { key: 'property', label: 'Real Estate / Property', val: nwAssets.property },
            { key: 'vehicles', label: 'Vehicles', val: nwAssets.vehicles },
            { key: 'otherAssets', label: 'Gold / Other Assets', val: nwAssets.otherAssets },
          ].map((f) => (
            <div key={f.key} className="flex items-center justify-between gap-2">
              <label htmlFor={`nw-${f.key}`}>{f.label}</label>
              <input
                id={`nw-${f.key}`}
                type="number"
                min="0"
                value={Math.round(f.val)}
                onChange={(e) => {
                  if (f.key === 'cashAndBank') setImportedAccountsIncluded(false);
                  setNwAssets((p) => ({ ...p, [f.key]: Number(e.target.value) || 0 }));
                }}
                className="h-9 w-36 rounded-lg border border-[#E4E7EC] px-2.5 text-right tabular-nums dark:border-[#233040] dark:bg-[#0B1117]"
              />
            </div>
          ))}

          <p className="pt-2 font-semibold text-[#DC2626]">Liabilities (₹)</p>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="nw-loans">Loans &amp; Credit Card Balances</label>
            <input
              id="nw-loans"
              type="number"
              min="0"
              value={Math.round(effectiveLoans)}
              onChange={(e) => {
                setImportedAccountsIncluded(false);
                setNwLiabilities((p) => ({ ...p, loansAndCards: Number(e.target.value) || 0 }));
              }}
              className="h-9 w-36 rounded-lg border border-[#E4E7EC] px-2.5 text-right tabular-nums dark:border-[#233040] dark:bg-[#0B1117]"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="nw-otherdebt">Other Liabilities</label>
            <input
              id="nw-otherdebt"
              type="number"
              min="0"
              value={nwLiabilities.otherDebt}
              onChange={(e) =>
                setNwLiabilities((p) => ({ ...p, otherDebt: Number(e.target.value) || 0 }))
              }
              className="h-9 w-36 rounded-lg border border-[#E4E7EC] px-2.5 text-right tabular-nums dark:border-[#233040] dark:bg-[#0B1117]"
            />
          </div>
        </div>
      }
      resultsSummary={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Net Worth" value={formatINR(netWorth)} tone={netWorth >= 0 ? 'primary' : 'danger'} />
          <StatCard label="Total Assets" value={formatINR(totalAssets)} tone="success" />
          <StatCard label="Total Liabilities" value={formatINR(totalLiabilities)} tone="danger" />
        </div>
      }
    />
  );
}
