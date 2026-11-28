import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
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
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { StatCard } from '../../components/ui/StatCard';
import { useFinance } from '../../hooks/useFinance';
import {
  calculateCagr,
  calculateInflation,
  calculateInvestmentReturn,
  calculateLumpsum,
  calculateRecurringDeposit,
  calculateRetirement,
  calculateSimpleInterest,
  calculateSip,
} from '../../utils/calculatorEngine';
import { formatINR } from '../../utils/formatters';

export function InvestmentCalculatorsPage({ tool = 'sip' }) {
  const { addGoal } = useFinance();

  // Shared & per-tool state
  const [monthlySip, setMonthlySip] = useState(15000);
  const [principal, setPrincipal] = useState(250000);
  const [annualRate, setAnnualRate] = useState(12);
  const [years, setYears] = useState(10);
  const [stepUp, setStepUp] = useState(10);
  const [inflationRate, setInflationRate] = useState(6);
  const [compoundingFreq, setCompoundingFreq] = useState(4);

  // CAGR
  const [cagrStart, setCagrStart] = useState(100000);
  const [cagrEnd, setCagrEnd] = useState(260000);

  // Retirement
  const [curAge, setCurAge] = useState(28);
  const [retAge, setRetAge] = useState(58);
  const [lifeExp, setLifeExp] = useState(85);
  const [monthlyRetExp, setMonthlyRetExp] = useState(50000);
  const [existingCorpus, setExistingCorpus] = useState(300000);
  const [expenseRatio, setExpenseRatio] = useState(0.5);

  const [confirmGoal, setConfirmGoal] = useState(false);

  useEffect(() => {
    if (tool === 'fd' || tool === 'rd') setAnnualRate(7.1);
    else if (tool === 'simple-interest') setAnnualRate(7.5);
    else if (tool === 'sip' || tool === 'lumpsum' || tool === 'compound-interest')
      setAnnualRate(12);
  }, [tool]);

  const sipRes = useMemo(
    () =>
      calculateSip({
        monthlyInvestment: monthlySip,
        expectedAnnualReturn: annualRate,
        years,
        stepUpPercent: tool === 'sip' ? stepUp : 0,
        inflationRate,
      }),
    [monthlySip, annualRate, years, tool, stepUp, inflationRate]
  );

  const lumpsumRes = useMemo(
    () =>
      calculateLumpsum({
        principal,
        annualRate,
        years,
        compoundingPerYear: tool === 'fd' ? 4 : tool === 'lumpsum' ? 1 : compoundingFreq,
        inflationRate,
      }),
    [principal, annualRate, years, tool, compoundingFreq, inflationRate]
  );

  const simpleRes = useMemo(
    () => calculateSimpleInterest({ principal, annualRate, years }),
    [principal, annualRate, years]
  );

  const rdRes = useMemo(
    () => calculateRecurringDeposit({ monthlyDeposit: monthlySip, annualRate, months: years * 12 }),
    [monthlySip, annualRate, years]
  );

  const invReturnRes = useMemo(
    () =>
      calculateInvestmentReturn({
        initialInvestment: principal,
        monthlyContribution: monthlySip,
        annualRate,
        years,
        inflationRate,
        expenseRatio,
      }),
    [principal, monthlySip, annualRate, years, inflationRate, expenseRatio]
  );

  const cagrRes = useMemo(
    () => calculateCagr({ initialValue: cagrStart, finalValue: cagrEnd, years }),
    [cagrStart, cagrEnd, years]
  );

  const infRes = useMemo(
    () => calculateInflation({ presentAmount: principal, annualInflation: inflationRate, years }),
    [principal, inflationRate, years]
  );

  const retRes = useMemo(
    () =>
      calculateRetirement({
        currentAge: curAge,
        retirementAge: retAge,
        lifeExpectancy: lifeExp,
        monthlyExpenseToday: monthlyRetExp,
        inflationRate,
        preRetirementReturn: annualRate,
        postRetirementReturn: 7,
        existingCorpus,
      }),
    [curAge, retAge, lifeExp, monthlyRetExp, inflationRate, annualRate, existingCorpus]
  );

  const handleSaveAsGoal = useCallback(async () => {
    const targetAmt =
      tool === 'sip'
        ? Math.round(sipRes.finalValue)
        : tool === 'rd'
          ? Math.round(rdRes.finalValue)
          : Math.round(lumpsumRes.finalValue);
    const targetDt = new Date(
      new Date().getFullYear() + years,
      new Date().getMonth(),
      1
    )
      .toISOString()
      .slice(0, 10);

    await addGoal({
      name: `${tool.toUpperCase()} Wealth Target`,
      targetAmount: Math.max(targetAmt, 10000),
      savedAmount: tool === 'lumpsum' || tool === 'fd' ? principal : 0,
      targetDate: targetDt,
      monthlyContribution: tool === 'sip' || tool === 'rd' ? monthlySip : 5000,
      category: 'Investment Goal',
    });
    setConfirmGoal(false);
  }, [tool, sipRes.finalValue, rdRes.finalValue, lumpsumRes.finalValue, years, addGoal, principal, monthlySip]);

  if (tool === 'cagr') {
    return (
      <CalculatorShell
        calculatorId="cagr"
        title="CAGR Calculator"
        description="Compute Compound Annual Growth Rate between starting and ending values"
        onReset={() => {
          setCagrStart(100000);
          setCagrEnd(260000);
          setYears(5);
        }}
        inputsSnapshot={{ initialValue: cagrStart, finalValue: cagrEnd, years }}
        resultsSnapshot={{
          cagrPercent: Number(cagrRes.cagr.toFixed(2)),
          absoluteReturn: Math.round(cagrRes.absoluteReturn),
        }}
        copySummaryText={`CAGR: ${cagrRes.cagr.toFixed(2)}% | Gain: ${formatINR(cagrRes.absoluteReturn)}`}
        methodology="CAGR = (Final Value / Initial Value)^(1 / Years) − 1. Represents smoothed hypothetical annualized growth, not guaranteed returns."
        inputsPanel={
          <div className="space-y-4">
            <SliderField id="cagr-start" label="Initial Value" prefix="₹" min={1000} max={5000000} step={5000} value={cagrStart} onChange={setCagrStart} />
            <SliderField id="cagr-end" label="Final Value" prefix="₹" min={1000} max={10000000} step={5000} value={cagrEnd} onChange={setCagrEnd} />
            <SliderField id="cagr-yrs" label="Duration" suffix="yrs" min={1} max={40} step={1} value={years} onChange={setYears} />
          </div>
        }
        resultsSummary={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="CAGR" value={`${cagrRes.cagr.toFixed(2)}%`} tone="primary" />
            <StatCard label="Absolute Gain" value={formatINR(cagrRes.absoluteReturn)} tone="success" />
            <StatCard label="Total Growth" value={`${cagrRes.absoluteReturnPct.toFixed(1)}%`} />
          </div>
        }
      />
    );
  }

  if (tool === 'inflation') {
    return (
      <CalculatorShell
        calculatorId="inflation"
        title="Inflation Calculator"
        description="Estimate future price escalation and today's purchasing power erosion"
        onReset={() => {
          setPrincipal(100000);
          setInflationRate(6);
          setYears(10);
        }}
        inputsSnapshot={{ presentAmount: principal, inflationRate, years }}
        resultsSnapshot={{
          futureCost: Math.round(infRes.futureCost),
          purchasingPowerToday: Math.round(infRes.purchasingPowerToday),
        }}
        copySummaryText={`Future Cost: ${formatINR(infRes.futureCost)} | Purchasing Power: ${formatINR(infRes.purchasingPowerToday)}`}
        methodology="Future Cost = Present Amount × (1 + Inflation)^Years. Purchasing Power = Present Amount / (1 + Inflation)^Years."
        inputsPanel={
          <div className="space-y-4">
            <SliderField id="inf-amt" label="Current Cost / Cash" prefix="₹" min={1000} max={5000000} step={1000} value={principal} onChange={setPrincipal} />
            <SliderField id="inf-rate" label="Expected Annual Inflation" suffix="%" min={1} max={15} step={0.5} value={inflationRate} onChange={setInflationRate} />
            <SliderField id="inf-yrs" label="Time Horizon" suffix="yrs" min={1} max={40} step={1} value={years} onChange={setYears} />
          </div>
        }
        resultsSummary={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label={`Cost After ${years} Yrs`} value={formatINR(infRes.futureCost)} tone="warning" />
            <StatCard label="Purchasing Power" value={formatINR(infRes.purchasingPowerToday)} tone="danger" />
            <StatCard label="Inflation Surge" value={formatINR(infRes.inflationLoss)} />
          </div>
        }
        chartsPanel={
          <Card title="Cost Escalation vs Purchasing Power">
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={infRes.yearlyBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#667085' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#667085' }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                  <Tooltip formatter={(v) => formatINR(v)} />
                  <Area type="monotone" dataKey="futureCost" name="Future Cost" stroke="#D97706" fill="#D97706" fillOpacity={0.12} />
                  <Area type="monotone" dataKey="purchasingPower" name="Purchasing Power" stroke="#DC2626" fill="#DC2626" fillOpacity={0.08} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        }
      />
    );
  }

  if (tool === 'retirement') {
    return (
      <CalculatorShell
        calculatorId="retirement"
        title="Retirement Planning Calculator"
        description="Illustrative retirement corpus estimation and required monthly SIP"
        onReset={() => {
          setCurAge(28);
          setRetAge(58);
          setLifeExp(85);
          setMonthlyRetExp(50000);
          setExistingCorpus(300000);
          setInflationRate(6);
          setAnnualRate(12);
        }}
        inputsSnapshot={{ curAge, retAge, lifeExp, monthlyRetExp, existingCorpus, inflationRate, annualRate }}
        resultsSnapshot={{
          requiredCorpus: Math.round(retRes.requiredCorpus),
          monthlySipNeeded: Math.round(retRes.monthlySipNeeded),
          monthlyExpenseAtRetirement: Math.round(retRes.monthlyExpenseAtRetirement),
        }}
        copySummaryText={`Required Corpus: ${formatINR(retRes.requiredCorpus)} | Monthly SIP Needed: ${formatINR(retRes.monthlySipNeeded)}`}
        methodology="Hypothetical projection only, not guaranteed returns. Uses inflation-adjusted expenses at retirement discounted over retirement lifespan at real post-retirement return."
        inputsPanel={
          <div className="space-y-3.5">
            <SliderField id="ret-age" label="Current Age" suffix="yrs" min={18} max={65} step={1} value={curAge} onChange={setCurAge} />
            <SliderField id="ret-rage" label="Retirement Age" suffix="yrs" min={curAge + 1} max={75} step={1} value={retAge} onChange={setRetAge} />
            <SliderField id="ret-life" label="Life Expectancy" suffix="yrs" min={retAge + 5} max={100} step={1} value={lifeExp} onChange={setLifeExp} />
            <SliderField id="ret-exp" label="Monthly Expenses Today" prefix="₹" min={5000} max={300000} step={2500} value={monthlyRetExp} onChange={setMonthlyRetExp} />
            <SliderField id="ret-exist" label="Existing Retirement Savings" prefix="₹" min={0} max={10000000} step={25000} value={existingCorpus} onChange={setExistingCorpus} />
            <SliderField id="ret-inf" label="Inflation Rate" suffix="%" min={2} max={12} step={0.5} value={inflationRate} onChange={setInflationRate} />
            <SliderField id="ret-pre" label="Expected Pre-Retirement Return" suffix="%" min={4} max={18} step={0.5} value={annualRate} onChange={setAnnualRate} />
          </div>
        }
        resultsSummary={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Target Corpus" value={formatINR(retRes.requiredCorpus, true)} subtext={formatINR(retRes.requiredCorpus)} tone="primary" />
            <StatCard label="Monthly SIP Needed" value={formatINR(retRes.monthlySipNeeded)} subtext={`For ${retRes.yearsToRetire} years`} tone="warning" />
            <StatCard label="Monthly Need at Retirement" value={formatINR(retRes.monthlyExpenseAtRetirement)} subtext="Inflation-adjusted" />
          </div>
        }
      />
    );
  }

  // SIP, Lumpsum, Compound Interest, Simple Interest, FD, RD unified view
  const metaMap = {
    sip: {
      title: 'SIP Investment Calculator',
      desc: 'Systematic monthly investing with optional annual step-up & inflation adjustment (hypothetical projections)',
      data: sipRes,
      isMonthly: true,
    },
    lumpsum: {
      title: 'Lumpsum Investment Calculator',
      desc: 'One-time investment compounding projection (hypothetical estimates, not guaranteed)',
      data: lumpsumRes,
      isMonthly: false,
    },
    'compound-interest': {
      title: 'Compound Interest Calculator',
      desc: 'Explore compounding frequencies (monthly, quarterly, half-yearly, annual)',
      data: lumpsumRes,
      isMonthly: false,
    },
    'simple-interest': {
      title: 'Simple Interest Calculator',
      desc: 'Linear interest growth without compounding on earned interest',
      data: {
        totalInvested: simpleRes.totalInvested,
        estReturns: simpleRes.interest,
        finalValue: simpleRes.finalValue,
        inflationAdjustedValue: simpleRes.finalValue,
        yearlyBreakdown: simpleRes.yearlyBreakdown,
      },
      isMonthly: false,
    },
    fd: {
      title: 'Fixed Deposit (FD) Calculator',
      desc: 'Quarterly-compounded term deposit maturity estimate',
      data: lumpsumRes,
      isMonthly: false,
    },
    rd: {
      title: 'Recurring Deposit (RD) Calculator',
      desc: 'Monthly bank deposit maturity estimate with quarterly compounding',
      data: { ...rdRes, inflationAdjustedValue: rdRes.finalValue },
      isMonthly: true,
    },
    'investment-return': {
      title: 'Investment Return Calculator',
      desc: 'Combined lump-sum & monthly contribution growth net of expense ratio & inflation',
      data: invReturnRes,
      isMonthly: true,
      hasInitialAndMonthly: true,
    },
  };

  const active = metaMap[tool] || metaMap.sip;
  const donut = [
    { name: 'Total Invested', value: Math.round(active.data.totalInvested), color: '#0F766E' },
    { name: 'Est. Growth', value: Math.round(active.data.estReturns), color: '#16A34A' },
  ];

  return (
    <>
      <CalculatorShell
        calculatorId={tool}
        title={active.title}
        description={active.desc}
        onReset={() => {
          setMonthlySip(15000);
          setPrincipal(250000);
          setAnnualRate(tool === 'fd' || tool === 'rd' ? 7.1 : 12);
          setYears(10);
          setStepUp(10);
          setInflationRate(6);
        }}
        inputsSnapshot={{
          amount: active.isMonthly ? monthlySip : principal,
          annualRate,
          years,
          stepUp: tool === 'sip' ? stepUp : 0,
          inflationRate,
        }}
        resultsSnapshot={{
          totalInvested: Math.round(active.data.totalInvested),
          estReturns: Math.round(active.data.estReturns),
          finalValue: Math.round(active.data.finalValue),
        }}
        copySummaryText={`${active.title} | Invested: ${formatINR(active.data.totalInvested)} | Final Value: ${formatINR(active.data.finalValue)}`}
        methodology="All investment returns are hypothetical estimates for planning purposes and not guaranteed returns. SIP assumes beginning-of-month contributions compounded monthly; FD & RD use quarterly compounding."
        extraActions={
          <Button size="sm" onClick={() => setConfirmGoal(true)}>
            Save as Goal
          </Button>
        }
        inputsPanel={
          <div className="space-y-4">
            {active.hasInitialAndMonthly ? (
              <>
                <SliderField
                  id="inv-principal"
                  label="Initial Lumpsum Investment"
                  prefix="₹"
                  min={0}
                  max={10000000}
                  step={5000}
                  value={principal}
                  onChange={setPrincipal}
                />
                <SliderField
                  id="inv-monthly"
                  label="Monthly Contribution"
                  prefix="₹"
                  min={0}
                  max={200000}
                  step={500}
                  value={monthlySip}
                  onChange={setMonthlySip}
                />
                <SliderField
                  id="inv-expense-ratio"
                  label="Annual Expense Ratio / Fee"
                  suffix="%"
                  min={0}
                  max={3}
                  step={0.1}
                  value={expenseRatio}
                  onChange={setExpenseRatio}
                />
              </>
            ) : active.isMonthly ? (
              <SliderField
                id="inv-monthly"
                label="Monthly Contribution"
                prefix="₹"
                min={500}
                max={200000}
                step={500}
                value={monthlySip}
                onChange={setMonthlySip}
              />
            ) : (
              <SliderField
                id="inv-principal"
                label="Initial Investment"
                prefix="₹"
                min={1000}
                max={10000000}
                step={5000}
                value={principal}
                onChange={setPrincipal}
              />
            )}

            <SliderField
              id="inv-rate"
              label="Expected Annual Return"
              suffix="%"
              min={1}
              max={25}
              step={0.1}
              value={annualRate}
              onChange={setAnnualRate}
            />

            <SliderField
              id="inv-years"
              label="Investment Duration"
              suffix="yrs"
              min={1}
              max={40}
              step={1}
              value={years}
              onChange={setYears}
            />

            {tool === 'sip' && (
              <SliderField
                id="inv-stepup"
                label="Annual Step-Up Contribution"
                suffix="%"
                min={0}
                max={30}
                step={1}
                value={stepUp}
                onChange={setStepUp}
              />
            )}

            {tool === 'compound-interest' && (
              <div>
                <label htmlFor="ci-freq" className="mb-1 block text-xs font-medium">
                  Compounding Frequency
                </label>
                <select
                  id="ci-freq"
                  value={compoundingFreq}
                  onChange={(e) => setCompoundingFreq(Number(e.target.value))}
                  className="h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm dark:border-[#233040] dark:bg-[#0B1117]"
                >
                  <option value={12}>Monthly (12/yr)</option>
                  <option value={4}>Quarterly (4/yr)</option>
                  <option value={2}>Half-Yearly (2/yr)</option>
                  <option value={1}>Yearly (1/yr)</option>
                </select>
              </div>
            )}

            {(tool === 'sip' || tool === 'lumpsum' || tool === 'compound-interest') && (
              <SliderField
                id="inv-inf"
                label="Assumed Inflation (Real Value)"
                suffix="%"
                min={0}
                max={12}
                step={0.5}
                value={inflationRate}
                onChange={setInflationRate}
              />
            )}
          </div>
        }
        resultsSummary={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Total Invested" value={formatINR(Math.round(active.data.totalInvested))} />
            <StatCard label="Estimated Growth" value={formatINR(Math.round(active.data.estReturns))} tone="success" />
            <StatCard
              label="Estimated Final Value"
              value={formatINR(Math.round(active.data.finalValue))}
              subtext={
                inflationRate > 0 && active.data.inflationAdjustedValue
                  ? `Real value: ${formatINR(Math.round(active.data.inflationAdjustedValue))}`
                  : 'Hypothetical projection'
              }
              tone="primary"
            />
          </div>
        }
        chartsPanel={
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card title="Contribution Split" className="md:col-span-1">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={donut} dataKey="value" nameKey="name" innerRadius={40} outerRadius={68}>
                      {donut.map((d) => (
                        <Cell key={d.name} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatINR(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card title="Year-by-Year Growth" className="md:col-span-2">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={active.data.yearlyBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
                    <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#667085' }} />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#667085' }}
                      tickFormatter={(v) => `₹${Math.round(v / 100000)}L`}
                    />
                    <Tooltip formatter={(v) => formatINR(v)} />
                    <Area
                      type="monotone"
                      dataKey="value"
                      name="Projected Value"
                      stroke="#16A34A"
                      fill="#16A34A"
                      fillOpacity={0.14}
                    />
                    <Area
                      type="monotone"
                      dataKey="invested"
                      name="Total Invested"
                      stroke="#0F766E"
                      fill="#0F766E"
                      fillOpacity={0.12}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        }
      />

      <ConfirmDialog
        open={confirmGoal}
        title="Save projection as a Savings Goal?"
        description={`Create a new Savings Goal targeting ${formatINR(active.data.finalValue)} over ${years} year(s)?`}
        confirmLabel="Create Goal"
        variant="primary"
        onConfirm={() => void handleSaveAsGoal()}
        onCancel={() => setConfirmGoal(false)}
      />
    </>
  );
}
