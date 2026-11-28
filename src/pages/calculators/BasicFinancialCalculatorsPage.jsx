import { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CalculatorShell, SliderField } from '../../components/calculators/CalculatorShell';
import { Card } from '../../components/ui/Card';
import { StatCard } from '../../components/ui/StatCard';
import {
  calculateDiscount,
  calculateGst,
  calculatePercentage,
  calculateProfitLoss,
} from '../../utils/calculatorEngine';
import { computeSplitShares } from '../../utils/splitEngine';
import { formatINR } from '../../utils/formatters';

export function BasicFinancialCalculatorsPage({ tool = 'percentage' }) {
  // Percentage state
  const [pctMode, setPctMode] = useState('valueOf');
  const [pctA, setPctA] = useState(18);
  const [pctB, setPctB] = useState(2500);

  // Discount state
  const [discPrice, setDiscPrice] = useState(4999);
  const [discPct, setDiscPct] = useState(20);

  // GST state
  const [gstAmount, setGstAmount] = useState(10000);
  const [gstRate, setGstRate] = useState(18);
  const [gstMode, setGstMode] = useState('exclusive');
  const [gstSupply, setGstSupply] = useState('intrastate');

  // Profit & Loss state
  const [costPrice, setCostPrice] = useState(1200);
  const [sellingPrice, setSellingPrice] = useState(1500);

  // Split Calculator state
  const [splitTotal, setSplitTotal] = useState(3600);
  const [splitType, setSplitType] = useState('equal');
  const [splitNames, setSplitNames] = useState('Aarav, Rohan, Meera');
  const [splitCustom, setSplitCustom] = useState({});

  const pctRes = useMemo(
    () => calculatePercentage({ mode: pctMode, a: pctA, b: pctB }),
    [pctMode, pctA, pctB]
  );

  const discRes = useMemo(
    () => calculateDiscount({ originalPrice: discPrice, discountPercent: discPct }),
    [discPrice, discPct]
  );

  const gstRes = useMemo(
    () =>
      calculateGst({
        amount: gstAmount,
        rate: gstRate,
        mode: gstMode,
        supplyType: gstSupply,
      }),
    [gstAmount, gstRate, gstMode, gstSupply]
  );

  const plRes = useMemo(
    () => calculateProfitLoss({ costPrice, sellingPrice }),
    [costPrice, sellingPrice]
  );

  const splitParticipants = useMemo(
    () =>
      splitNames
        .split(',')
        .map((n) => n.trim())
        .filter(Boolean),
    [splitNames]
  );

  const splitRes = useMemo(
    () =>
      computeSplitShares({
        amount: splitTotal,
        participants: splitParticipants,
        splitType,
        customValues: splitCustom,
      }),
    [splitTotal, splitParticipants, splitType, splitCustom]
  );

  const inputClass =
    'h-10 w-full rounded-lg border border-[#E4E7EC] bg-white px-3 text-sm tabular-nums text-[#182230] focus:border-[#0F766E] focus:outline-none dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#F1F5F9]';

  if (tool === 'percentage') {
    return (
      <CalculatorShell
        calculatorId="percentage"
        title="Percentage Calculator"
        description="Compute percentage values, increases, decreases, and differences"
        onReset={() => {
          setPctMode('valueOf');
          setPctA(18);
          setPctB(2500);
        }}
        inputsSnapshot={{ pctMode, pctA, pctB }}
        resultsSnapshot={{ result: Number(pctRes.result.toFixed(2)) }}
        copySummaryText={`${pctRes.primaryLabel}: ${pctRes.result.toFixed(2)}`}
        methodology="Percentage Difference uses symmetric average base |A - B| / ((|A| + |B|)/2). Increase/Decrease scales the first operand by (1 ± rate/100)."
        inputsPanel={
          <div className="space-y-4">
            <div>
              <label htmlFor="pct-mode" className="mb-1 block text-xs font-medium">
                Calculation Mode
              </label>
              <select
                id="pct-mode"
                value={pctMode}
                onChange={(e) => setPctMode(e.target.value)}
                className={inputClass}
              >
                <option value="valueOf">What is X% of Y?</option>
                <option value="increase">Increase X by Y%</option>
                <option value="decrease">Decrease X by Y%</option>
                <option value="difference">Percentage difference (X vs Y)</option>
              </select>
            </div>
            <div>
              <label htmlFor="pct-a" className="mb-1 block text-xs font-medium">
                {pctMode === 'valueOf' ? 'Percentage (X %)' : 'Base Value (X)'}
              </label>
              <input
                id="pct-a"
                type="number"
                value={pctA}
                onChange={(e) => setPctA(Number(e.target.value))}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="pct-b" className="mb-1 block text-xs font-medium">
                {pctMode === 'valueOf'
                  ? 'Total Value (Y)'
                  : pctMode === 'difference'
                    ? 'Comparison Value (Y)'
                    : 'Rate (Y %)'}
              </label>
              <input
                id="pct-b"
                type="number"
                value={pctB}
                onChange={(e) => setPctB(Number(e.target.value))}
                className={inputClass}
              />
            </div>
          </div>
        }
        resultsSummary={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCard
              label={pctRes.primaryLabel}
              value={
                pctMode === 'difference'
                  ? `${pctRes.result.toFixed(2)}%`
                  : pctRes.result.toLocaleString('en-IN', { maximumFractionDigits: 2 })
              }
              subtext={pctRes.detail}
              tone="primary"
            />
            <StatCard
              label="Change / Delta"
              value={
                pctMode === 'difference'
                  ? `${pctRes.delta >= 0 ? '+' : ''}${pctRes.delta.toFixed(2)}%`
                  : pctRes.delta.toLocaleString('en-IN', { maximumFractionDigits: 2 })
              }
              subtext="Absolute or directional shift"
            />
          </div>
        }
      />
    );
  }

  if (tool === 'discount') {
    return (
      <CalculatorShell
        calculatorId="discount"
        title="Discount Calculator"
        description="Calculate original price, markdown amount, and net payable price"
        onReset={() => {
          setDiscPrice(4999);
          setDiscPct(20);
        }}
        inputsSnapshot={{ originalPrice: discPrice, discountPercent: discPct }}
        resultsSnapshot={{
          finalPrice: Math.round(discRes.finalPrice),
          discountAmount: Math.round(discRes.discountAmount),
        }}
        copySummaryText={`Final Price: ${formatINR(discRes.finalPrice)} (Saved ${formatINR(discRes.discountAmount)})`}
        methodology="Discount Amount = Original Price × (Discount % / 100); Final Price = Original Price − Discount Amount."
        inputsPanel={
          <div className="space-y-4">
            <SliderField
              id="disc-price"
              label="Original Price"
              prefix="₹"
              min={0}
              max={100000}
              step={100}
              value={discPrice}
              onChange={setDiscPrice}
            />
            <SliderField
              id="disc-pct"
              label="Discount Rate"
              suffix="%"
              min={0}
              max={100}
              step={1}
              value={discPct}
              onChange={setDiscPct}
            />
          </div>
        }
        resultsSummary={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Final Price" value={formatINR(discRes.finalPrice)} tone="primary" />
            <StatCard label="You Save" value={formatINR(discRes.discountAmount)} tone="success" />
            <StatCard label="Original Price" value={formatINR(discRes.originalPrice)} />
          </div>
        }
      />
    );
  }

  if (tool === 'gst') {
    const gstChart = [
      { name: 'Taxable Value', value: Math.round(gstRes.taxableValue), color: '#0F766E' },
      { name: 'GST Amount', value: Math.round(gstRes.taxAmount), color: '#D97706' },
    ];
    return (
      <CalculatorShell
        calculatorId="gst"
        title="GST Calculator"
        description="Inclusive and exclusive GST calculations with editable rate presets"
        onReset={() => {
          setGstAmount(10000);
          setGstRate(18);
          setGstMode('exclusive');
          setGstSupply('intrastate');
        }}
        inputsSnapshot={{ gstAmount, gstRate, gstMode, gstSupply }}
        resultsSnapshot={{
          taxableValue: Math.round(gstRes.taxableValue),
          taxAmount: Math.round(gstRes.taxAmount),
          totalAmount: Math.round(gstRes.totalAmount),
        }}
        copySummaryText={`Taxable: ${formatINR(gstRes.taxableValue)}, GST (${gstRate}%): ${formatINR(gstRes.taxAmount)}, Total: ${formatINR(gstRes.totalAmount)}`}
        methodology="Presets (0%, 5%, 12%, 18%, 28%) are editable convenience shortcuts and do not represent statutory tax classification advice. Inclusive GST extracts base value via Amount / (1 + Rate/100)."
        inputsPanel={
          <div className="space-y-4">
            <div className="flex rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] p-1 text-xs dark:border-[#233040] dark:bg-[#0B1117]">
              {['exclusive', 'inclusive'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setGstMode(m)}
                  className={`flex-1 rounded-md py-1.5 font-medium capitalize ${
                    gstMode === m ? 'bg-[#0F766E] text-white' : 'text-[#667085]'
                  }`}
                >
                  GST {m}
                </button>
              ))}
            </div>

            <SliderField
              id="gst-amt"
              label={gstMode === 'inclusive' ? 'Gross Amount (Incl. GST)' : 'Base Taxable Amount'}
              prefix="₹"
              min={0}
              max={500000}
              step={100}
              value={gstAmount}
              onChange={setGstAmount}
            />

            <div>
              <span className="mb-1.5 block text-xs font-medium">
                Editable GST Rate Presets (not tax advice)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[0, 5, 12, 18, 28].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setGstRate(preset)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                      gstRate === preset
                        ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                        : 'border-[#E4E7EC] text-[#667085] dark:border-[#233040]'
                    }`}
                  >
                    {preset}%
                  </button>
                ))}
              </div>
            </div>

            <SliderField
              id="gst-rate"
              label="Custom GST Rate"
              suffix="%"
              min={0}
              max={40}
              step={0.5}
              value={gstRate}
              onChange={setGstRate}
            />

            <div>
              <label htmlFor="gst-supply" className="mb-1 block text-xs font-medium">
                Tax Breakdown Format
              </label>
              <select
                id="gst-supply"
                value={gstSupply}
                onChange={(e) => setGstSupply(e.target.value)}
                className={inputClass}
              >
                <option value="intrastate">Intra-state (CGST + SGST)</option>
                <option value="interstate">Inter-state (IGST)</option>
              </select>
            </div>
          </div>
        }
        resultsSummary={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Taxable Value" value={formatINR(gstRes.taxableValue)} />
            <StatCard label={`Total GST (${gstRate}%)`} value={formatINR(gstRes.taxAmount)} tone="warning" />
            <StatCard label="Total Amount" value={formatINR(gstRes.totalAmount)} tone="primary" />
          </div>
        }
        chartsPanel={
          <Card title="Tax Breakdown">
            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={gstChart} dataKey="value" nameKey="name" innerRadius={40} outerRadius={68}>
                      {gstChart.map((d) => (
                        <Cell key={d.name} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatINR(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <dl className="space-y-2 text-xs">
                {gstSupply === 'intrastate' ? (
                  <>
                    <div className="flex justify-between">
                      <dt className="text-[#667085]">CGST ({gstRate / 2}%)</dt>
                      <dd className="font-semibold tabular-nums">{formatINR(gstRes.cgst)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#667085]">SGST ({gstRate / 2}%)</dt>
                      <dd className="font-semibold tabular-nums">{formatINR(gstRes.sgst)}</dd>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between">
                    <dt className="text-[#667085]">IGST ({gstRate}%)</dt>
                    <dd className="font-semibold tabular-nums">{formatINR(gstRes.igst)}</dd>
                  </div>
                )}
              </dl>
            </div>
          </Card>
        }
      />
    );
  }

  if (tool === 'profit-loss') {
    return (
      <CalculatorShell
        calculatorId="profit-loss"
        title="Profit & Loss Calculator"
        description="Analyze cost vs selling price, clearly separating Profit Margin from Markup"
        onReset={() => {
          setCostPrice(1200);
          setSellingPrice(1500);
        }}
        inputsSnapshot={{ costPrice, sellingPrice }}
        resultsSnapshot={{
          netAmount: Math.round(plRes.amount),
          profitMarginPct: Number(plRes.profitMargin.toFixed(2)),
          markupPct: Number(plRes.markup.toFixed(2)),
        }}
        copySummaryText={`${plRes.isProfit ? 'Profit' : 'Loss'}: ${formatINR(plRes.amount)} | Margin: ${plRes.profitMargin.toFixed(2)}% | Markup: ${plRes.markup.toFixed(2)}%`}
        methodology="Profit Margin = (Selling Price − Cost Price) / Selling Price × 100. Markup = (Selling Price − Cost Price) / Cost Price × 100."
        inputsPanel={
          <div className="space-y-4">
            <SliderField
              id="pl-cp"
              label="Cost Price (CP)"
              prefix="₹"
              min={0}
              max={200000}
              step={50}
              value={costPrice}
              onChange={setCostPrice}
            />
            <SliderField
              id="pl-sp"
              label="Selling Price (SP)"
              prefix="₹"
              min={0}
              max={200000}
              step={50}
              value={sellingPrice}
              onChange={setSellingPrice}
            />
          </div>
        }
        resultsSummary={
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label={plRes.isProfit ? 'Net Profit' : 'Net Loss'}
              value={formatINR(plRes.amount)}
              tone={plRes.isProfit ? 'success' : 'danger'}
            />
            <StatCard
              label="Profit Margin (vs SP)"
              value={`${plRes.profitMargin.toFixed(2)}%`}
              subtext="Share of selling price"
              tone="primary"
            />
            <StatCard
              label="Markup (vs CP)"
              value={`${plRes.markup.toFixed(2)}%`}
              subtext="Percentage added over cost"
            />
          </div>
        }
      />
    );
  }

  // Expense Split Calculator
  return (
    <CalculatorShell
      calculatorId="split-calc"
      title="Expense Split Calculator"
      description="Calculate equal splits, percentages, custom amounts, or weighted shares"
      onReset={() => {
        setSplitTotal(3600);
        setSplitType('equal');
        setSplitNames('Aarav, Rohan, Meera');
        setSplitCustom({});
      }}
      inputsSnapshot={{ splitTotal, splitType, splitNames }}
      resultsSnapshot={splitRes.shares}
      copySummaryText={Object.entries(splitRes.shares)
        .map(([k, v]) => `${k}: ${formatINR(v)}`)
        .join(' | ')}
      methodology="Equal splits distribute any rounding paise cleanly across participants. Weighted shares allocate Total × (Member Shares / Sum of Shares)."
      inputsPanel={
        <div className="space-y-4">
          <SliderField
            id="sp-calc-total"
            label="Total Bill Amount"
            prefix="₹"
            min={0}
            max={100000}
            step={50}
            value={splitTotal}
            onChange={setSplitTotal}
          />
          <div>
            <label htmlFor="sp-calc-names" className="mb-1 block text-xs font-medium">
              Participants (comma separated)
            </label>
            <input
              id="sp-calc-names"
              type="text"
              value={splitNames}
              onChange={(e) => setSplitNames(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="sp-calc-type" className="mb-1 block text-xs font-medium">
              Split Mode
            </label>
            <select
              id="sp-calc-type"
              value={splitType}
              onChange={(e) => setSplitType(e.target.value)}
              className={inputClass}
            >
              <option value="equal">Equal Split</option>
              <option value="percentage">Percentage (%)</option>
              <option value="custom">Custom Amount (₹)</option>
              <option value="shares">Weighted Shares</option>
            </select>
          </div>

          {splitType !== 'equal' && (
            <div className="space-y-2 rounded-lg border border-[#E4E7EC] p-3 text-xs dark:border-[#233040]">
              {splitParticipants.map((p) => (
                <div key={p} className="flex items-center justify-between gap-2">
                  <span>{p}</span>
                  <input
                    type="number"
                    min="0"
                    value={splitCustom[p] ?? ''}
                    onChange={(e) =>
                      setSplitCustom((prev) => ({ ...prev, [p]: e.target.value }))
                    }
                    className="h-8 w-24 rounded border border-[#E4E7EC] px-2 text-right tabular-nums dark:border-[#233040] dark:bg-[#0B1117]"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      }
      resultsSummary={
        <Card title="Participant Share Breakdown">
          {splitRes.error ? (
            <p className="text-xs text-[#DC2626]">{splitRes.error}</p>
          ) : (
            <ul className="divide-y divide-[#E4E7EC] text-sm dark:divide-[#233040]">
              {Object.entries(splitRes.shares).map(([person, share]) => (
                <li key={person} className="flex items-center justify-between py-2.5">
                  <span className="font-medium">{person}</span>
                  <span className="font-semibold tabular-nums text-[#0F766E]">
                    {formatINR(share)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      }
    />
  );
}
