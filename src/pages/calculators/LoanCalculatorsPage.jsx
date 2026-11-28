import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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
  calculateEmi,
  calculateLoanAffordability,
} from '../../utils/calculatorEngine';
import { formatINR } from '../../utils/formatters';

const LOAN_PRESETS = {
  emi: {
    id: 'emi',
    title: 'General EMI Calculator',
    desc: 'Compute monthly EMI, amortization schedule, and prepayment savings',
    amount: 500000,
    rate: 10.5,
    years: 5,
    downPayment: 0,
  },
  'home-loan': {
    id: 'home-loan',
    title: 'Home Loan EMI Calculator',
    desc: 'Long-tenure housing mortgage EMI, prepayment savings & amortization',
    amount: 5500000,
    rate: 8.6,
    years: 20,
    downPayment: 1000000,
  },
  'personal-loan': {
    id: 'personal-loan',
    title: 'Personal Loan EMI Calculator',
    desc: 'Unsecured loan EMI with processing fee transparency',
    amount: 300000,
    rate: 12.5,
    years: 3,
    downPayment: 0,
  },
  'car-loan': {
    id: 'car-loan',
    title: 'Vehicle Loan EMI Calculator',
    desc: 'Auto loan EMI with down payment and principal reduction chart',
    amount: 950000,
    rate: 9.1,
    years: 5,
    downPayment: 200000,
  },
  'education-loan': {
    id: 'education-loan',
    title: 'Education Loan EMI Calculator',
    desc: 'Student loan repayment breakdown and early-payoff simulation',
    amount: 1200000,
    rate: 9.5,
    years: 7,
    downPayment: 0,
    defaultPrepayment: 0,
  },
  'loan-prepayment': {
    id: 'loan-prepayment',
    title: 'Loan Prepayment Calculator',
    desc: 'See how extra monthly principal prepayments cut loan interest & close debt faster',
    amount: 3500000,
    rate: 8.75,
    years: 20,
    downPayment: 0,
    defaultPrepayment: 5000,
  },
};

export function LoanCalculatorsPage({ presetKey = 'emi' }) {
  if (presetKey === 'loan-comparison') {
    return <LoanComparisonView />;
  }
  if (presetKey === 'loan-affordability') {
    return <LoanAffordabilityView />;
  }
  return <SingleLoanView presetKey={presetKey} />;
}

function SingleLoanView({ presetKey }) {
  const { debts, showToast } = useFinance();
  const preset = LOAN_PRESETS[presetKey] || LOAN_PRESETS.emi;

  const [loanAmount, setLoanAmount] = useState(preset.amount);
  const [downPayment, setDownPayment] = useState(preset.downPayment);
  const [interestRate, setInterestRate] = useState(preset.rate);
  const [tenureYears, setTenureYears] = useState(preset.years);
  const [processingFeePct, setProcessingFeePct] = useState(0.5);
  const [monthlyPrepayment, setMonthlyPrepayment] = useState(
    preset.defaultPrepayment || 0
  );
  const [scheduleMode, setScheduleMode] = useState('yearly');

  useEffect(() => {
    setLoanAmount(preset.amount);
    setDownPayment(preset.downPayment);
    setInterestRate(preset.rate);
    setTenureYears(preset.years);
    setMonthlyPrepayment(preset.defaultPrepayment || 0);
  }, [preset]);

  const result = useMemo(
    () =>
      calculateEmi({
        loanAmount,
        downPayment,
        annualRate: interestRate,
        tenureMonths: tenureYears * 12,
        processingFeePercent: processingFeePct,
        monthlyPrepayment,
      }),
    [loanAmount, downPayment, interestRate, tenureYears, processingFeePct, monthlyPrepayment]
  );

  const donutData = useMemo(
    () => [
      { name: 'Principal', value: Math.round(result.principal), color: '#0F766E' },
      { name: 'Total Interest', value: Math.round(result.totalInterest), color: '#D97706' },
    ],
    [result.principal, result.totalInterest]
  );

  const balanceChartData = useMemo(
    () =>
      result.yearlySummary.map((y) => ({
        year: `Y${y.year}`,
        balance: Math.round(y.endingBalance),
        interestPaid: Math.round(y.interestPaid),
        principalPaid: Math.round(y.principalPaid),
      })),
    [result.yearlySummary]
  );

  const handleImportDebt = useCallback(
    (debtId) => {
      const debt = debts.find((d) => d.id === debtId);
      if (!debt) return;
      setLoanAmount(debt.outstandingBalance);
      setDownPayment(0);
      setInterestRate(debt.interestRate);
      setTenureYears(Math.max(Math.round((debt.tenureMonths || 24) / 12), 1));
      showToast(`Imported "${debt.name}" into loan calculator.`);
    },
    [debts, showToast]
  );

  const handleExportAmortizationCsv = useCallback(() => {
    const headers = ['Month,Year,EMI Paid,Principal Paid,Interest Paid,Remaining Balance'];
    const rows = result.schedule.map(
      (r) =>
        `${r.month},${r.year},${r.emiPaid.toFixed(2)},${r.principalPaid.toFixed(2)},${r.interestPaid.toFixed(2)},${r.remainingBalance.toFixed(2)}`
    );
    const blob = new Blob([[...headers, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spendwise-${preset.id}-amortization.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [result.schedule, preset.id]);

  return (
    <CalculatorShell
      calculatorId={preset.id}
      title={preset.title}
      description={preset.desc}
      onReset={() => {
        setLoanAmount(preset.amount);
        setDownPayment(preset.downPayment);
        setInterestRate(preset.rate);
        setTenureYears(preset.years);
        setProcessingFeePct(0.5);
        setMonthlyPrepayment(0);
      }}
      inputsSnapshot={{
        loanAmount,
        downPayment,
        interestRate,
        tenureYears,
        processingFeePct,
        monthlyPrepayment,
      }}
      resultsSnapshot={{
        monthlyEmi: Math.round(result.emi),
        principal: Math.round(result.principal),
        totalInterest: Math.round(result.totalInterest),
        totalRepayment: Math.round(result.totalRepayment),
        processingFee: Math.round(result.processingFee),
        interestSaved: Math.round(result.interestSaved),
      }}
      copySummaryText={`${preset.title} | EMI: ${formatINR(result.emi)} | Interest: ${formatINR(result.totalInterest)} | Total: ${formatINR(result.totalRepayment)}`}
      onExportCsv={handleExportAmortizationCsv}
      methodology="Standard reducing-balance EMI: P × r × (1+r)^n / ((1+r)^n − 1). Zero-interest loans compute Principal / Months directly. Processing fees are shown separately and excluded from interest."
      extraActions={
        debts.length > 0 && (
          <select
            aria-label="Import from Debt Manager"
            defaultValue=""
            onChange={(e) => handleImportDebt(e.target.value)}
            className="h-8 rounded-lg border border-[#E4E7EC] bg-white px-2 text-xs dark:border-[#233040] dark:bg-[#0B1117]"
          >
            <option value="" disabled>
              Import Debt...
            </option>
            {debts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({formatINR(d.outstandingBalance)})
              </option>
            ))}
          </select>
        )
      }
      inputsPanel={
        <div className="space-y-4">
          <SliderField
            id="loan-amt"
            label="Asset / Gross Loan Amount"
            prefix="₹"
            min={10000}
            max={20000000}
            step={10000}
            value={loanAmount}
            onChange={setLoanAmount}
          />
          <SliderField
            id="loan-dp"
            label="Down Payment (Optional)"
            prefix="₹"
            min={0}
            max={loanAmount}
            step={10000}
            value={downPayment}
            onChange={setDownPayment}
          />
          <SliderField
            id="loan-rate"
            label="Interest Rate (% p.a.)"
            suffix="%"
            min={0}
            max={24}
            step={0.1}
            value={interestRate}
            onChange={setInterestRate}
          />
          <SliderField
            id="loan-tenure"
            label="Tenure (Years)"
            suffix="yrs"
            min={1}
            max={30}
            step={1}
            value={tenureYears}
            onChange={setTenureYears}
          />
          <SliderField
            id="loan-fee"
            label="Processing Fee (% of Principal)"
            suffix="%"
            min={0}
            max={5}
            step={0.1}
            value={processingFeePct}
            onChange={setProcessingFeePct}
          />
          <SliderField
            id="loan-prepay"
            label="Optional Extra Monthly Prepayment"
            prefix="₹"
            min={0}
            max={100000}
            step={500}
            value={monthlyPrepayment}
            onChange={setMonthlyPrepayment}
          />
        </div>
      }
      resultsSummary={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Monthly EMI"
            value={formatINR(result.emi)}
            subtext={
              monthlyPrepayment > 0
                ? `+${formatINR(monthlyPrepayment)} extra/mo`
                : `${result.effectiveMonths} months`
            }
            tone="primary"
          />
          <StatCard
            label="Total Interest"
            value={formatINR(result.totalInterest)}
            subtext={
              result.interestSaved > 0
                ? `Saved ${formatINR(result.interestSaved)} (${result.monthsSaved} mo)`
                : `Processing fee: ${formatINR(result.processingFee)}`
            }
            tone="warning"
          />
          <StatCard
            label="Total Repayment"
            value={formatINR(result.totalRepayment)}
            subtext={`Principal: ${formatINR(result.principal)}`}
          />
        </div>
      }
      chartsPanel={
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card title="Principal vs Interest">
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donutData} dataKey="value" nameKey="name" innerRadius={44} outerRadius={72}>
                    {donutData.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatINR(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Loan Balance Reduction">
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={balanceChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#667085' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#667085' }}
                    tickFormatter={(v) => `₹${Math.round(v / 100000)}L`}
                  />
                  <Tooltip formatter={(v) => formatINR(v)} />
                  <Area
                    type="monotone"
                    dataKey="balance"
                    name="Remaining Principal"
                    stroke="#0F766E"
                    fill="#0F766E"
                    fillOpacity={0.14}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      }
      breakdownPanel={
        <Card
          title="Amortization Schedule"
          subtitle="Switch between yearly summary and monthly installments"
          action={
            <div className="flex gap-1">
              <Button
                variant={scheduleMode === 'yearly' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setScheduleMode('yearly')}
              >
                Yearly
              </Button>
              <Button
                variant={scheduleMode === 'monthly' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setScheduleMode('monthly')}
              >
                Monthly
              </Button>
            </div>
          }
        >
          <div className="max-h-72 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E4E7EC] text-[#667085] dark:border-[#233040]">
                <tr>
                  <th className="py-2">{scheduleMode === 'yearly' ? 'Year' : 'Month'}</th>
                  <th className="py-2 text-right">Principal</th>
                  <th className="py-2 text-right">Interest</th>
                  <th className="py-2 text-right">Total Paid</th>
                  <th className="py-2 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC] dark:divide-[#233040]">
                {(scheduleMode === 'yearly' ? result.yearlySummary : result.schedule.slice(0, 60)).map(
                  (row) => (
                    <tr key={scheduleMode === 'yearly' ? row.year : row.month}>
                      <td className="py-2">
                        {scheduleMode === 'yearly' ? `Year ${row.year}` : `Month ${row.month}`}
                      </td>
                      <td className="py-2 text-right tabular-nums">
                        {formatINR(row.principalPaid)}
                      </td>
                      <td className="py-2 text-right tabular-nums">
                        {formatINR(row.interestPaid)}
                      </td>
                      <td className="py-2 text-right tabular-nums">
                        {formatINR(scheduleMode === 'yearly' ? row.totalPaid : row.emiPaid)}
                      </td>
                      <td className="py-2 text-right font-medium tabular-nums">
                        {formatINR(scheduleMode === 'yearly' ? row.endingBalance : row.remainingBalance)}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </Card>
      }
    />
  );
}

function LoanComparisonView() {
  const [offers, setOffers] = useState([
    { name: 'Bank Offer A', amount: 4000000, rate: 8.5, years: 20, feePct: 0.5 },
    { name: 'Bank Offer B', amount: 4000000, rate: 8.85, years: 20, feePct: 0 },
    { name: 'Shorter Tenure C', amount: 4000000, rate: 8.6, years: 15, feePct: 0.5 },
  ]);

  const evaluated = useMemo(
    () =>
      offers.map((o) => {
        const res = calculateEmi({
          loanAmount: o.amount,
          annualRate: o.rate,
          tenureMonths: o.years * 12,
          processingFeePercent: o.feePct,
        });
        return { ...o, ...res, allInCost: res.totalRepayment + res.processingFee };
      }),
    [offers]
  );

  const updateOffer = (idx, field, val) => {
    setOffers((prev) =>
      prev.map((o, i) => (i === idx ? { ...o, [field]: val } : o))
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {evaluated.map((offer, idx) => (
          <Card key={idx} title={offer.name}>
            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-[#667085]">Loan Amount (₹)</label>
                <input
                  type="number"
                  value={offer.amount}
                  onChange={(e) => updateOffer(idx, 'amount', Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-[#E4E7EC] px-2.5 tabular-nums dark:border-[#233040] dark:bg-[#0B1117]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[#667085]">Rate %</label>
                  <input
                    type="number"
                    step="0.05"
                    value={offer.rate}
                    onChange={(e) => updateOffer(idx, 'rate', Number(e.target.value))}
                    className="h-9 w-full rounded-lg border border-[#E4E7EC] px-2 tabular-nums dark:border-[#233040] dark:bg-[#0B1117]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[#667085]">Years</label>
                  <input
                    type="number"
                    min="1"
                    value={offer.years}
                    onChange={(e) => updateOffer(idx, 'years', Number(e.target.value))}
                    className="h-9 w-full rounded-lg border border-[#E4E7EC] px-2 tabular-nums dark:border-[#233040] dark:bg-[#0B1117]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[#667085]">Fee %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={offer.feePct}
                    onChange={(e) => updateOffer(idx, 'feePct', Number(e.target.value))}
                    className="h-9 w-full rounded-lg border border-[#E4E7EC] px-2 tabular-nums dark:border-[#233040] dark:bg-[#0B1117]"
                  />
                </div>
              </div>

              <dl className="space-y-1.5 border-t border-[#E4E7EC] pt-3 dark:border-[#233040]">
                <div className="flex justify-between">
                  <dt className="text-[#667085]">Monthly EMI</dt>
                  <dd className="font-semibold tabular-nums text-[#0F766E]">
                    {formatINR(offer.emi)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#667085]">Total Interest</dt>
                  <dd className="font-medium tabular-nums">{formatINR(offer.totalInterest)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#667085]">Processing Fee (Separate)</dt>
                  <dd className="font-medium tabular-nums">{formatINR(offer.processingFee)}</dd>
                </div>
                <div className="flex justify-between border-t border-[#E4E7EC] pt-1.5 font-semibold dark:border-[#233040]">
                  <dt>All-In Cost</dt>
                  <dd className="tabular-nums">{formatINR(offer.allInCost)}</dd>
                </div>
              </dl>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function LoanAffordabilityView() {
  const { summaryTotals, debts, showToast } = useFinance();
  const [monthlyIncome, setMonthlyIncome] = useState(110000);
  const [existingEmis, setExistingEmis] = useState(12000);
  const [maxFoirPercent, setMaxFoirPercent] = useState(40);
  const [annualRate, setAnnualRate] = useState(8.75);
  const [tenureYears, setTenureYears] = useState(20);

  const result = useMemo(
    () =>
      calculateLoanAffordability({
        monthlyIncome,
        existingEmis,
        maxFoirPercent,
        annualRate,
        tenureYears,
      }),
    [monthlyIncome, existingEmis, maxFoirPercent, annualRate, tenureYears]
  );

  const handleImportActuals = useCallback(() => {
    const activeEmiSum = debts.reduce((s, d) => s + (Number(d.monthlyPayment) || 0), 0);
    if (summaryTotals.totalIncome > 0) {
      setMonthlyIncome(Math.round(summaryTotals.totalIncome / 3) || 100000);
    }
    setExistingEmis(Math.round(activeEmiSum));
    showToast('Imported active debt EMI obligations into affordability planner.');
  }, [debts, summaryTotals.totalIncome, showToast]);

  return (
    <CalculatorShell
      calculatorId="loan-affordability"
      title="Loan Affordability Calculator"
      description="Estimate prudent maximum borrowing capacity using FOIR income-to-EMI thresholds"
      onReset={() => {
        setMonthlyIncome(110000);
        setExistingEmis(12000);
        setMaxFoirPercent(40);
        setAnnualRate(8.75);
        setTenureYears(20);
      }}
      inputsSnapshot={{
        monthlyIncome,
        existingEmis,
        maxFoirPercent,
        annualRate,
        tenureYears,
      }}
      resultsSnapshot={{
        maxLoanAmount: Math.round(result.maxLoanAmount),
        maxAffordableEmi: Math.round(result.maxAffordableEmi),
      }}
      copySummaryText={`Max Eligible Loan: ${formatINR(result.maxLoanAmount)} | Max EMI: ${formatINR(result.maxAffordableEmi)}`}
      methodology="Estimates borrowing power via FOIR (Fixed Obligation to Income Ratio). Lender sanctions vary based on credit score, age, and property valuation."
      extraActions={
        <Button size="sm" variant="secondary" onClick={handleImportActuals}>
          Import Active EMIs
        </Button>
      }
      inputsPanel={
        <div className="space-y-4">
          <SliderField
            id="la-income"
            label="Net Monthly Income"
            prefix="₹"
            min={15000}
            max={1000000}
            step={5000}
            value={monthlyIncome}
            onChange={setMonthlyIncome}
          />
          <SliderField
            id="la-existing"
            label="Existing Monthly EMIs"
            prefix="₹"
            min={0}
            max={500000}
            step={1000}
            value={existingEmis}
            onChange={setExistingEmis}
          />
          <SliderField
            id="la-foir"
            label="Max Debt-to-Income Ratio (FOIR)"
            suffix="%"
            min={20}
            max={65}
            step={1}
            value={maxFoirPercent}
            onChange={setMaxFoirPercent}
          />
          <SliderField
            id="la-rate"
            label="Expected Interest Rate"
            suffix="%"
            min={5}
            max={20}
            step={0.1}
            value={annualRate}
            onChange={setAnnualRate}
          />
          <SliderField
            id="la-tenure"
            label="Desired Loan Tenure"
            suffix="yrs"
            min={1}
            max={30}
            step={1}
            value={tenureYears}
            onChange={setTenureYears}
          />
        </div>
      }
      resultsSummary={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Max Eligible Loan"
            value={formatINR(result.maxLoanAmount)}
            tone="primary"
            subtext={`Estimated at ${annualRate}% for ${tenureYears} yrs`}
          />
          <StatCard
            label="Affordable Monthly EMI"
            value={formatINR(result.maxAffordableEmi)}
            tone="success"
            subtext={`${result.actualFoirPercent.toFixed(0)}% total FOIR`}
          />
          <StatCard
            label="Remaining Monthly Cash"
            value={formatINR(result.disposableAfterEmis)}
            subtext="For living expenses & savings"
          />
        </div>
      }
      chartsPanel={
        <Card
          title="Eligibility Across Tenures"
          subtitle="Borrowing power at identical monthly EMI and interest rate"
        >
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={result.tenureScenarios}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="tenure" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `₹${Math.round(v / 100000)}L`}
                />
                <Tooltip formatter={(v) => formatINR(v)} />
                <Bar
                  dataKey="maxLoan"
                  name="Max Loan Principal"
                  fill="#059669"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      }
    />
  );
}
