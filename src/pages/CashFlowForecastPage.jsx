import { useMemo, useState } from 'react';
import { AlertTriangle, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { InsightsForecastIllustration } from '../components/illustrations/FinanceIllustrations';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { VisualHeroBanner } from '../components/ui/VisualHeroBanner';
import { useFinance } from '../hooks/useFinance';
import { computeCashFlowForecast } from '../utils/forecastEngine';
import { formatDate, formatINR } from '../utils/formatters';

export function CashFlowForecastPage() {
  const {
    liquidCashTotal,
    profile,
    recurring,
    debts,
    goals,
    futureExpenses,
    settings,
  } = useFinance();

  const [horizonDays, setHorizonDays] = useState(30);
  const [expectedMonthlyIncome, setExpectedMonthlyIncome] = useState(
    profile.monthlyIncomeTarget || 95000
  );

  const forecast = useMemo(
    () =>
      computeCashFlowForecast({
        horizonDays,
        startingLiquidCash: liquidCashTotal,
        expectedMonthlyIncome,
        recurring,
        debts,
        goals,
        futureExpenses,
        lowBalanceThreshold: settings.lowBalanceWarning || 15000,
      }),
    [
      horizonDays,
      liquidCashTotal,
      expectedMonthlyIncome,
      recurring,
      debts,
      goals,
      futureExpenses,
      settings.lowBalanceWarning,
    ]
  );

  return (
    <div className="space-y-6">
      <VisualHeroBanner
        eyebrow="30 / 60 / 90-Day Runway"
        title="Forward Cash Flow & Liquidity Forecast"
        description="Simulate upcoming recurring bills, debt EMIs, and expected salary inflows to spot low-balance dates before they happen."
        illustration={<InsightsForecastIllustration />}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E7EC] bg-white p-4 dark:border-[#233040] dark:bg-[#121A23]">
        <div className="flex items-center gap-2">
          {[30, 60, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setHorizonDays(d)}
              className={`h-8 rounded-lg px-3 text-xs font-medium ${
                horizonDays === d
                  ? 'bg-[#0F766E] text-white'
                  : 'text-[#667085] hover:bg-[#F2F4F7]'
              }`}
            >
              {d} Days
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs">
          <span className="text-[#667085]">Expected Monthly Income (₹):</span>
          <input
            type="number"
            min="0"
            value={expectedMonthlyIncome}
            onChange={(e) => setExpectedMonthlyIncome(Number(e.target.value) || 0)}
            className="h-8 w-32 rounded-lg border border-[#E4E7EC] bg-white px-2.5 text-xs tabular-nums dark:border-[#233040] dark:bg-[#0B1117]"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Starting Liquid Cash"
          value={formatINR(forecast.startingLiquidCash)}
          subtext="Recorded accounts (excl. credit cards)"
        />
        <StatCard
          label={`Projected ${horizonDays}d Balance`}
          value={formatINR(forecast.endingProjectedBalance)}
          subtext="Projected estimate"
          icon={TrendingUp}
          tone={forecast.endingProjectedBalance < 0 ? 'danger' : 'primary'}
        />
        <StatCard
          label="Projected Inflows"
          value={formatINR(forecast.totalProjectedInflows)}
          tone="success"
        />
        <StatCard
          label="Committed Outflows"
          value={formatINR(forecast.totalProjectedOutflows)}
          subtext={`Lowest balance: ${formatINR(forecast.lowestBalance)} on ${formatDate(forecast.lowestBalanceDate, 'short')}`}
          tone="warning"
        />
      </div>

      {forecast.lowBalanceDates.length > 0 && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#92400E] dark:border-[#D97706]/40 dark:bg-[#D97706]/10 dark:text-[#FBBF24]"
        >
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">
              Projected cash dips below your {formatINR(settings.lowBalanceWarning)} safety buffer
            </p>
            <p className="mt-0.5">
              First low-balance alert on {formatDate(forecast.lowBalanceDates[0].date)} (
              {formatINR(forecast.lowBalanceDates[0].projectedBalance)}).
            </p>
          </div>
        </div>
      )}

      <Card
        title={`${horizonDays}-Day Projected Cash Trajectory`}
        subtitle="Forward-looking projection combining expected income, recurring bills, debt EMIs, goal allocations, and planned purchases"
        action={<Badge tone="warning">Projected Forecast</Badge>}
      >
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecast.dailySeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#667085' }} />
              <YAxis
                tick={{ fontSize: 11, fill: '#667085' }}
                tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
              />
              <Tooltip formatter={(value) => formatINR(value)} />
              <ReferenceLine
                y={settings.lowBalanceWarning || 15000}
                stroke="#D97706"
                strokeDasharray="4 4"
              />
              <Area
                type="monotone"
                dataKey="projectedBalance"
                name="Projected Cash"
                stroke="#0F766E"
                fill="#0F766E"
                fillOpacity={0.12}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card
        title="Scheduled Future Commitments"
        subtitle="Distinct from recorded ledger transactions"
      >
        {forecast.allEvents.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#667085]">
            No scheduled events fall inside this forecast window.
          </p>
        ) : (
          <ul className="divide-y divide-[#E4E7EC] text-xs dark:divide-[#233040]">
            {forecast.allEvents.map((ev) => (
              <li key={ev.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="text-sm font-medium">{ev.title}</p>
                  <p className="text-[#667085]">
                    {ev.source} · {formatDate(ev.date)}
                  </p>
                </div>
                <span
                  className={`text-sm font-semibold tabular-nums ${
                    ev.type === 'inflow' ? 'text-[#16A34A]' : 'text-[#DC2626]'
                  }`}
                >
                  {ev.type === 'inflow' ? '+' : '−'}
                  {formatINR(ev.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
