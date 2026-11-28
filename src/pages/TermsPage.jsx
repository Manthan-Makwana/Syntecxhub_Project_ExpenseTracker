import { Link } from 'react-router-dom';
import { LegalDocumentLayout, LegalSection } from '../components/LegalDocumentLayout';

const SECTIONS = [
  { id: 'acceptance', title: 'Acceptance of Terms & Eligibility' },
  { id: 'scope', title: 'Scope of Platform Services' },
  { id: 'user-accuracy', title: 'User Data Accuracy & Ledger Integrity' },
  { id: 'transfers-accounts', title: 'Accounts, Transfers & Overdraft Protections' },
  { id: 'calculators', title: 'Financial Calculators & Estimates' },
  { id: 'acceptable-use', title: 'Acceptable Use & Prohibited Conduct' },
  { id: 'intellectual-property', title: 'Intellectual Property & Licensing' },
  { id: 'availability-storage', title: 'Local Storage Risks & Offline Operation' },
  { id: 'liability', title: 'Disclaimer of Warranties & Limitation of Liability' },
  { id: 'governing-law', title: 'Governing Law, Severability & Updates' },
];

export function TermsPage() {
  return (
    <LegalDocumentLayout
      badge="Terms of Service"
      title="Terms & Conditions"
      subtitle="These Terms & Conditions govern your access to and use of the SpendWise personal finance platform, multi-account ledger, budgeting engine, and financial calculator suite. Please read them carefully before relying on outputs for financial decisions."
      effectiveDate="November 27, 2026"
      version="2.0"
      sections={SECTIONS}
    >
      <LegalSection id="acceptance" number="1" title="Acceptance of Terms & Eligibility">
        <p>
          By accessing, loading, or using <strong>SpendWise</strong> (&ldquo;the Platform&rdquo;),
          you agree to be bound by these Terms &amp; Conditions, our{' '}
          <Link to="/privacy-policy" className="font-semibold text-[#059669] underline">
            Privacy Policy
          </Link>
          , our{' '}
          <Link to="/cookies" className="font-semibold text-[#059669] underline">
            Cookie &amp; Storage Policy
          </Link>
          , and our{' '}
          <Link to="/disclaimer" className="font-semibold text-[#059669] underline">
            Financial Disclaimer
          </Link>
          . If you do not agree with any provision of these Terms, you must discontinue use of the
          Platform.
        </p>
        <p>
          You represent that you are at least 18 years of age or accessing the Platform under the
          supervision of a parent or legal guardian, and that you possess the legal capacity to
          enter into these Terms under applicable law.
        </p>
      </LegalSection>

      <LegalSection id="scope" number="2" title="Scope of Platform Services">
        <p>
          SpendWise provides a suite of client-side personal finance management tools, including:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Transaction &amp; Ledger Management:</strong> Recording income, expenses,
            refunds, receipt metadata, bulk operations, CSV/Excel exports, and undoable deletions.
          </li>
          <li>
            <strong>Multi-Account &amp; Wallet Tracking:</strong> Tracking liquid bank accounts,
            digital wallets, physical cash, and credit card liabilities, along with internal
            account-to-account transfers.
          </li>
          <li>
            <strong>Planning &amp; Analytics:</strong> Monthly category budgets, savings goals,
            recurring income and bill reminders, financial calendar, cash flow forecasting, debt
            avalanche/snowball comparisons, split-expense group ledgers, and rule-based insights.
          </li>
          <li>
            <strong>Financial Calculator Center:</strong> Standard, scientific, percentage, GST,
            discount, EMI, loan affordability, loan prepayment, SIP, lumpsum, compound/simple
            interest, FD, RD, inflation, CAGR, investment return, and retirement calculators.
          </li>
        </ul>
        <p>
          SpendWise is a <strong>self-managed financial tracking and modeling tool</strong>. It is
          not a bank, non-banking financial company (NBFC), payment aggregator, stockbroker, or
          SEBI-registered investment advisor, and does not execute real-money payment settlements.
        </p>
      </LegalSection>

      <LegalSection id="user-accuracy" number="3" title="User Data Accuracy & Ledger Integrity">
        <p>
          Every dashboard KPI, budget utilization bar, Safe-to-Spend allowance, and financial
          health score in SpendWise is derived strictly from the records you enter, import, or
          retain from the initial demonstration dataset.
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            You are solely responsible for verifying the accuracy, completeness, and currency
            values of transactions, opening balances, and CSV/JSON imports you record.
          </li>
          <li>
            SpendWise enforces validation guards against empty titles, non-positive amounts, and
            duplicate entries where applicable, but cannot verify real-world bank statements
            automatically.
          </li>
          <li>
            By default, SpendWise formats amounts in Indian Rupees (<code>₹</code> / INR) using the
            Indian numbering system (<code>en-IN</code>).
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="transfers-accounts" number="4" title="Accounts, Transfers & Overdraft Protections">
        <p>
          Internal transfers recorded between your own accounts (for example, transferring funds
          from a bank savings account to a digital wallet, or paying a credit card bill) are
          tracked separately from income and expense totals so your spending analytics are never
          artificially inflated.
        </p>
        <p>
          To preserve realistic accounting integrity, SpendWise enforces{' '}
          <strong>source-account balance limits</strong> on liquid accounts (such as Cash Wallets
          and Savings/Digital Wallets): transfers exceeding available funds in the source account
          are blocked unless funds are first recorded via earned income or an incoming transfer.
        </p>
      </LegalSection>

      <LegalSection id="calculators" number="5" title="Financial Calculators & Estimates">
        <p>
          All results produced by SpendWise&apos;s Financial Calculator Center and Cash Flow
          Forecast engine are <strong>illustrative mathematical estimates</strong> based on the
          inputs and assumptions you supply (such as interest rates, tenure, FOIR limits, expense
          ratios, and inflation assumptions).
        </p>
        <p>
          Actual bank loan eligibility, EMI schedules, mutual fund returns, GST liabilities, and
          tax obligations may vary due to lender-specific processing fees, compounding conventions,
          exit loads, or statutory changes. Always verify binding figures with your financial
          institution or qualified chartered accountant before executing commitments.
        </p>
      </LegalSection>

      <LegalSection id="acceptable-use" number="6" title="Acceptable Use & Prohibited Conduct">
        <p>You agree to use SpendWise solely for lawful personal or household financial planning. You must not:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            Attempt to reverse-engineer, disrupt, inject malicious scripts into, or bypass
            validation controls within the Platform.
          </li>
          <li>
            Use SpendWise to fabricate misleading financial statements, falsify expense reports for
            fraudulent reimbursement, or conduct unlawful money-laundering tracking.
          </li>
          <li>
            Misrepresent SpendWise calculator outputs as certified financial, audit, or regulatory
            filings.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="intellectual-property" number="7" title="Intellectual Property & Licensing">
        <p>
          All visual designs, the SpendWise brand name and wallet-growth logo, interface layouts,
          custom SVG illustrations, calculation engines, and source code architecture are the
          intellectual property of SpendWise and its contributors, protected by applicable copyright
          and trademark laws.
        </p>
        <p>
          You retain 100% ownership of all personal financial data, notes, and exported reports
          (CSV, Excel, JSON, PDF) that you create or store using the Platform.
        </p>
      </LegalSection>

      <LegalSection id="availability-storage" number="8" title="Local Storage Risks & Offline Operation">
        <p>
          Because SpendWise persists state in your browser&apos;s <code>localStorage</code>, the
          Platform can continue operating smoothly even during temporary internet interruptions.
          However, clearing browser cache/site data, using private/incognito windows, or hitting
          browser storage quotas may result in data loss.
        </p>
        <p>
          You acknowledge that maintaining periodic JSON backups via{' '}
          <Link to="/settings" className="font-semibold text-[#059669] underline">
            Settings → Data Management
          </Link>{' '}
          is your responsibility.
        </p>
      </LegalSection>

      <LegalSection id="liability" number="9" title="Disclaimer of Warranties & Limitation of Liability">
        <p>
          THE PLATFORM IS PROVIDED ON AN &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; BASIS
          WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING IMPLIED WARRANTIES OF
          MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.
        </p>
        <p>
          To the maximum extent permitted by applicable law, SpendWise and its developers shall not
          be liable for any indirect, incidental, special, consequential, or punitive damages, or
          any loss of profits, savings, data, or financial opportunity arising out of your use of,
          or inability to use, the Platform or reliance on any calculator estimate or insight.
        </p>
      </LegalSection>

      <LegalSection id="governing-law" number="10" title="Governing Law, Severability & Updates">
        <p>
          These Terms &amp; Conditions shall be governed by and construed in accordance with the
          laws of India, without regard to conflict-of-law principles. If any clause is held
          invalid or unenforceable by a court of competent jurisdiction, the remaining clauses
          shall remain in full force and effect.
        </p>
        <p>
          We reserve the right to update these Terms as new features are introduced. Continued use
          of SpendWise after the Effective Date constitutes acceptance of the revised Terms.
        </p>
      </LegalSection>
    </LegalDocumentLayout>
  );
}
