import { Link } from 'react-router-dom';
import { LegalDocumentLayout, LegalSection } from '../components/LegalDocumentLayout';

const SECTIONS = [
  { id: 'not-advice', title: 'Educational & Informational Purpose Only' },
  { id: 'forecasts-vs-actuals', title: 'Historical Actuals vs. Cash Flow Forecasts' },
  { id: 'calculator-assumptions', title: 'Calculator Formulas, Assumptions & Rounding' },
  { id: 'independent-verification', title: 'Independent Verification Before Commitments' },
];

export function FinancialDisclaimerPage() {
  return (
    <LegalDocumentLayout
      badge="Regulatory & Calculation Notice"
      title="Financial & Calculator Disclaimer"
      subtitle="Important disclosures regarding SpendWise's financial calculators, cash flow projections, smart insights, and budgeting metrics."
      effectiveDate="November 27, 2026"
      version="2.0"
      sections={SECTIONS}
    >
      <LegalSection id="not-advice" number="1" title="Educational & Informational Purpose Only">
        <p>
          SpendWise is a personal financial organization and mathematical modeling application.
          Nothing displayed on the Platform—including Smart Insights, Financial Health Scores,
          Debt Avalanche/Snowball comparisons, or Investment Return projections—constitutes
          personalized investment advice, tax advice, legal counsel, or a solicitation to buy or
          sell any financial security.
        </p>
        <p>
          SpendWise is not registered with the Securities and Exchange Board of India (SEBI), the
          Reserve Bank of India (RBI), or any other financial regulatory authority as an
          investment advisor, broker, or credit institution.
        </p>
      </LegalSection>

      <LegalSection id="forecasts-vs-actuals" number="2" title="Historical Actuals vs. Cash Flow Forecasts">
        <p>
          SpendWise clearly distinguishes between <strong>actual recorded ledger figures</strong>{' '}
          (such as past transactions, current account balances, and budget utilization) and{' '}
          <strong>forward-looking estimates</strong> (such as 30-day Cash Flow Forecasts,
          Safe-to-Spend daily allowances, and multi-year SIP/Retirement projections). Forecasts
          assume your recurring schedules and spending patterns remain consistent and do not
          account for unexpected emergencies or market volatility.
        </p>
      </LegalSection>

      <LegalSection id="calculator-assumptions" number="3" title="Calculator Formulas, Assumptions & Rounding">
        <p>
          Every calculator in the{' '}
          <Link to="/calculators" className="font-semibold text-[#059669] underline">
            Financial Calculator Center
          </Link>{' '}
          operates on standard mathematical formulas with explicit assumptions:
        </p>

        <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] dark:border-[#1E293B]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
              <tr>
                <th className="border-b border-[#E2E8F0] px-4 py-2.5 font-semibold dark:border-[#1E293B]">
                  Calculator Category
                </th>
                <th className="border-b border-[#E2E8F0] px-4 py-2.5 font-semibold dark:border-[#1E293B]">
                  Standard Assumptions &amp; Conventions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                  EMI, Prepayment &amp; Loan Affordability
                </td>
                <td className="px-4 py-2.5">
                  Reducing-balance monthly compounding (<code>r = annualRate / 12 / 100</code>).
                  Affordability uses Fixed Obligation to Income Ratio (FOIR) net of existing EMIs
                  and excludes lender processing fees, stamp duty, or insurance add-ons.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                  SIP &amp; Investment Return
                </td>
                <td className="px-4 py-2.5">
                  Annuity-due monthly compounding assuming constant periodic returns net of the
                  entered annual expense ratio. Real-world equity/mutual fund returns fluctuate and
                  are subject to capital gains taxation and exit loads.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                  FD, RD, Compound &amp; Simple Interest
                </td>
                <td className="px-4 py-2.5">
                  Quarterly compounding default for Fixed Deposits / Recurring Deposits unless
                  configured otherwise; pre-tax nominal maturity values before TDS.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                  GST, Discount &amp; Margin
                </td>
                <td className="px-4 py-2.5">
                  Rounded to 2 decimal places (paise) for display. Tax classifications and HSN/SAC
                  rates should be confirmed against current GST Council notifications.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </LegalSection>

      <LegalSection id="independent-verification" number="4" title="Independent Verification Before Commitments">
        <p>
          Before signing a loan agreement, prepaying a mortgage, filing tax returns, or allocating
          significant capital, always verify exact amortization schedules, tax implications, and
          regulatory disclosures with your bank, lender, or a certified financial planner /
          chartered accountant.
        </p>
      </LegalSection>
    </LegalDocumentLayout>
  );
}
