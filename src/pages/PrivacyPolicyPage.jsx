import { Link } from 'react-router-dom';
import { LegalDocumentLayout, LegalSection } from '../components/LegalDocumentLayout';

const SECTIONS = [
  { id: 'overview', title: 'Overview & Privacy Philosophy' },
  { id: 'data-inventory', title: 'Categories of Financial Data Processed' },
  { id: 'local-first', title: 'Local-First Storage & Zero-Server Pledge' },
  { id: 'privacy-controls', title: 'Privacy Mode & On-Screen Protection' },
  { id: 'data-rights', title: 'Your Rights Under DPDP Act 2023 & GDPR' },
  { id: 'portability-erasure', title: 'Data Export, Backup & Permanent Erasure' },
  { id: 'third-parties', title: 'Third-Party Services, Fonts & External Links' },
  { id: 'security-practices', title: 'Technical Safeguards & Data Minimization' },
  { id: 'children-updates', title: "Children's Privacy & Policy Amendments" },
  { id: 'grievance', title: 'Data Protection & Grievance Contact' },
];

export function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      badge="Privacy & Data Protection"
      title="Privacy Policy"
      subtitle="SpendWise Finance OS is engineered from the ground up on a local-first privacy architecture. Your personal financial ledger, account balances, budgets, and calculator projections remain on your device—never sold, monetized, or transmitted to advertising networks."
      effectiveDate="November 27, 2026"
      version="2.0"
      sections={SECTIONS}
    >
      <LegalSection id="overview" number="1" title="Overview & Privacy Philosophy">
        <p>
          This Privacy Policy explains how <strong>SpendWise</strong> (&ldquo;SpendWise&rdquo;,
          &ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;the Platform&rdquo;) handles information
          when you access or use the SpendWise web application, financial ledger, budgeting tools,
          account management workspace, and financial calculator suite.
        </p>
        <p>
          Unlike conventional cloud expense trackers that require bank-credential scraping, third-party
          account aggregators, or mandatory remote servers, SpendWise operates as a{' '}
          <strong>client-side, local-first personal finance operating system</strong>. By design,
          your financial records reside directly inside your browser&apos;s sandboxed storage on
          your own device.
        </p>
        <p>
          We align our privacy practices with the{' '}
          <strong>Digital Personal Data Protection Act, 2023 (DPDP Act, India)</strong>, the{' '}
          <strong>Information Technology (Reasonable Security Practices and Procedures) Rules, 2011</strong>,
          and core data-protection principles of the <strong>EU General Data Protection Regulation (GDPR)</strong>,
          including data minimization, purpose limitation, storage limitation, and full user control.
        </p>
      </LegalSection>

      <LegalSection id="data-inventory" number="2" title="Categories of Financial Data Processed">
        <p>
          All information processed within SpendWise is voluntarily entered, imported, or generated
          by you during your active session. We never collect biometric data, Aadhaar numbers, PAN
          details, net-banking passwords, UPI PINs, or credit/debit card CVV numbers.
        </p>

        <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] dark:border-[#1E293B]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
              <tr>
                <th className="border-b border-[#E2E8F0] px-4 py-2.5 font-semibold dark:border-[#1E293B]">
                  Data Category
                </th>
                <th className="border-b border-[#E2E8F0] px-4 py-2.5 font-semibold dark:border-[#1E293B]">
                  Examples of Stored Fields
                </th>
                <th className="border-b border-[#E2E8F0] px-4 py-2.5 font-semibold dark:border-[#1E293B]">
                  Purpose of Processing
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                  Ledger Transactions
                </td>
                <td className="px-4 py-2.5">
                  Title, merchant, amount (INR), type (income/expense), category, payment method, date, notes, receipt metadata.
                </td>
                <td className="px-4 py-2.5">
                  Computing balances, monthly cash flow, category breakdowns, smart insights, and CSV/Excel exports.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                  Accounts &amp; Transfers
                </td>
                <td className="px-4 py-2.5">
                  Account display names (e.g., Savings, Cash Wallet, Credit Card), opening balances, internal transfer records.
                </td>
                <td className="px-4 py-2.5">
                  Tracking liquid cash vs. credit liabilities and enforcing overdraft protection on internal transfers.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                  Budgets, Goals &amp; Recurring Bills
                </td>
                <td className="px-4 py-2.5">
                  Monthly category limits, savings goal targets, target dates, recurring income/bill schedules.
                </td>
                <td className="px-4 py-2.5">
                  Generating utilization alerts, Safe-to-Spend daily allowances, and calendar payment reminders.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                  Debts &amp; Split Groups
                </td>
                <td className="px-4 py-2.5">
                  Loan balances, interest rates, participant names in shared expense groups, settlement records.
                </td>
                <td className="px-4 py-2.5">
                  Calculating Avalanche vs. Snowball payoff schedules and simplifying group balances.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                  Profile &amp; Workspace Preferences
                </td>
                <td className="px-4 py-2.5">
                  Display name, optional email label, theme (light/dark), Privacy Mode toggle, widget layout, pinned routes.
                </td>
                <td className="px-4 py-2.5">
                  Personalizing the interface, remembering dashboard layout, and masking amounts on demand.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </LegalSection>

      <LegalSection id="local-first" number="3" title="Local-First Storage & Zero-Server Pledge">
        <p>
          SpendWise stores your entire financial database locally in your web browser using the{' '}
          <code>window.localStorage</code> API (primarily under <code>spendwise_db_v1</code> and
          interface preference keys). We do <strong>not</strong> operate a remote telemetry server,
          we do <strong>not</strong> upload your transactions to cloud databases, and we do{' '}
          <strong>not</strong> sell, rent, or share your financial behavior with credit bureaus,
          lenders, or advertisers.
        </p>
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs dark:border-[#1E293B] dark:bg-[#0B1120]">
          <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Practical Implication:</strong>{' '}
          Because your data never leaves your browser unless you explicitly export it, your
          financial records are not automatically synced across different browsers or physical
          devices. To move your data between devices, use the encrypted-friendly JSON Backup &amp;
          Restore workflow in{' '}
          <Link to="/settings" className="font-semibold text-[#059669] underline">
            Settings → Data Management
          </Link>
          .
        </div>
      </LegalSection>

      <LegalSection id="privacy-controls" number="4" title="Privacy Mode & On-Screen Protection">
        <p>
          When reviewing finances in public spaces, coworking offices, or during screen-sharing
          sessions, SpendWise provides a built-in <strong>Privacy Mode</strong> accessible from the
          top navigation bar (eye icon) and the Command Palette (<code>Ctrl + K</code>).
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            Enabling Privacy Mode masks all currency figures across KPI cards, Safe-to-Spend
            allowances, Smart Insights, transaction ledgers, account balances, budgets, and reports
            to <code>₹ •••••</code>.
          </li>
          <li>
            Your underlying ledger numbers remain intact and continue to update accurately in the
            background; disabling Privacy Mode immediately restores exact formatted values.
          </li>
          <li>
            Your Privacy Mode preference is persisted locally so reopening SpendWise respects your
            chosen visibility state.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="data-rights" number="5" title="Your Rights Under DPDP Act 2023 & GDPR">
        <p>
          Because you retain direct custody of your browser storage, you can exercise all primary
          data-protection rights instantaneously without waiting for manual support tickets:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Right to Access &amp; Inspection:</strong> View every transaction, account,
            budget, goal, and calculation history entry directly in the UI or via full JSON export.
          </li>
          <li>
            <strong>Right to Correction &amp; Rectification:</strong> Edit or update any transaction,
            account, category, budget, or profile detail at any time; Undo accidental transaction
            deletions via the instant toast action.
          </li>
          <li>
            <strong>Right to Data Portability:</strong> Export your ledger in standard{' '}
            <strong>CSV</strong>, <strong>Microsoft Excel (.xls)</strong>, or complete{' '}
            <strong>JSON Backup</strong> formats, or print/save formatted reports as PDF.
          </li>
          <li>
            <strong>Right to Erasure (&ldquo;Right to be Forgotten&rdquo;):</strong> Delete
            individual items, perform bulk deletions, or wipe your entire workspace state via{' '}
            <Link to="/settings" className="font-semibold text-[#059669] underline">
              Settings
            </Link>{' '}
            or your browser&apos;s site-data settings.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="portability-erasure" number="6" title="Data Export, Backup & Permanent Erasure">
        <p>
          Before clearing browser cache, switching browsers, or uninstalling your browser profile,
          we strongly recommend downloading a full JSON backup from{' '}
          <Link to="/settings" className="font-semibold text-[#059669] underline">
            Settings → Data Management
          </Link>
          . Clearing your browser&apos;s site data permanently removes local ledger entries and
          cannot be recovered by SpendWise because we hold no server-side copy.
        </p>
        <p>
          When importing CSV files or JSON backups, SpendWise validates record structure and
          prevents duplicate imports or negative/malformed currency entries from corrupting your
          balances.
        </p>
      </LegalSection>

      <LegalSection id="third-parties" number="7" title="Third-Party Services, Fonts & External Links">
        <p>
          SpendWise loads typography assets (such as <em>Plus Jakarta Sans</em> and <em>Inter</em>)
          and renders vector icons locally through bundled libraries (Lucide React) and charts
          (Recharts). SpendWise does <strong>not</strong> embed third-party behavioral analytics,
          advertising SDKs, session-replay recorders, or cross-site tracking pixels.
        </p>
        <p>
          For full transparency on browser storage keys used by the application, review our{' '}
          <Link to="/cookies" className="font-semibold text-[#059669] underline">
            Cookie &amp; Storage Policy
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection id="security-practices" number="8" title="Technical Safeguards & Data Minimization">
        <p>
          SpendWise incorporates engineering safeguards designed to protect calculation accuracy and
          prevent common web vulnerabilities:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>No Dynamic Code Evaluation:</strong> Our Standard and Scientific calculators use a
            custom, deterministic expression parser rather than JavaScript <code>eval()</code>.
          </li>
          <li>
            <strong>Integer Minor-Unit Accounting:</strong> Financial aggregations convert Rupee
            values into integer paise (<code>1 INR = 100 paise</code>) to prevent IEEE-754
            floating-point rounding drift.
          </li>
          <li>
            <strong>Shared Device Caution:</strong> If you use SpendWise on a shared or public
            computer, clear your site data after exporting your backup, as anyone with physical
            access to the same browser profile can view locally stored entries.
          </li>
        </ul>
        <p>
          Read more on our{' '}
          <Link to="/security" className="font-semibold text-[#059669] underline">
            Security &amp; Data Architecture
          </Link>{' '}
          page.
        </p>
      </LegalSection>

      <LegalSection id="children-updates" number="9" title="Children's Privacy & Policy Amendments">
        <p>
          SpendWise is intended for individuals aged 18 years and older (or minors using financial
          literacy calculators under parental or guardian supervision). We do not knowingly collect
          personal data from children.
        </p>
        <p>
          We may update this Privacy Policy from time to time when introducing new modules,
          regulatory alignment updates, or storage enhancements. Each revision updates the
          Effective Date and Document Version displayed at the top of this page.
        </p>
      </LegalSection>

      <LegalSection id="grievance" number="10" title="Data Protection & Grievance Contact">
        <p>
          If you have questions about this Privacy Policy, local data handling, or compliance with
          the DPDP Act 2023, you may contact the SpendWise Privacy &amp; Trust Desk:
        </p>
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs dark:border-[#1E293B] dark:bg-[#0B1120]">
          <p>
            <strong>Designation:</strong> Data Protection &amp; Grievance Officer — SpendWise Finance OS
          </p>
          <p className="mt-1">
            <strong>Support Channel:</strong>{' '}
            <Link to="/help" className="font-semibold text-[#059669] underline">
              Help &amp; Support Center
            </Link>{' '}
            • Email: <code>privacy@spendwise.local</code>
          </p>
          <p className="mt-1">
            <strong>Response Standard:</strong> Queries regarding privacy architecture or export
            mechanics are addressed within 7 business days.
          </p>
        </div>
      </LegalSection>
    </LegalDocumentLayout>
  );
}
