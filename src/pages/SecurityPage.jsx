import { Link } from 'react-router-dom';
import { LegalDocumentLayout, LegalSection } from '../components/LegalDocumentLayout';

const SECTIONS = [
  { id: 'architecture', title: 'Zero-Credential Local-First Architecture' },
  { id: 'paise-precision', title: 'Integer Paise Arithmetic & Ledger Accuracy' },
  { id: 'safe-parser', title: 'Deterministic Math Parser (Zero eval())' },
  { id: 'backup-recovery', title: 'Backup, Import Validation & Undo Protection' },
  { id: 'best-practices', title: 'User Security Best Practices & Reporting' },
];

export function SecurityPage() {
  return (
    <LegalDocumentLayout
      badge="Security & Engineering"
      title="Security & Data Architecture"
      subtitle="How SpendWise protects your personal financial records through client-side isolation, integer minor-unit arithmetic, deterministic expression parsing, and zero-credential design."
      effectiveDate="November 27, 2026"
      version="2.0"
      sections={SECTIONS}
    >
      <LegalSection id="architecture" number="1" title="Zero-Credential Local-First Architecture">
        <p>
          The highest-impact security control in personal finance software is{' '}
          <strong>eliminating unnecessary attack surfaces</strong>. SpendWise never asks for,
          stores, or transmits:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Internet banking usernames, passwords, or MPINs</li>
          <li>UPI PINs, debit/credit card numbers, expiry dates, or CVVs</li>
          <li>Government identity documents (Aadhaar, PAN, or Passport numbers)</li>
          <li>Remote OAuth bank-aggregator tokens</li>
        </ul>
        <p>
          All ledger state lives inside your browser&apos;s origin-isolated{' '}
          <code>localStorage</code> sandbox. Other websites cannot read SpendWise&apos;s storage
          under the browser Same-Origin Policy.
        </p>
      </LegalSection>

      <LegalSection id="paise-precision" number="2" title="Integer Paise Arithmetic & Ledger Accuracy">
        <p>
          Standard IEEE-754 floating-point math in JavaScript can introduce subtle drift (such as{' '}
          <code>0.1 + 0.2 === 0.30000000000000004</code>) when summing hundreds of transactions.
          SpendWise prevents this across core aggregation engines (<code>computeSummaryTotals</code>,{' '}
          <code>computeBudgetStatuses</code>, <code>computeSafeToSpend</code>, and account
          balances) by converting Rupee values into integer <strong>paise</strong> (<code>toPaise</code>
          / <code>fromPaise</code>) before summing and rounding back cleanly.
        </p>
      </LegalSection>

      <LegalSection id="safe-parser" number="3" title="Deterministic Math Parser (Zero eval())">
        <p>
          Our Standard and Scientific calculators evaluate mathematical expressions (trigonometry,
          logarithms, factorials, powers, and memory operations) using a{' '}
          <strong>custom tokenizer and recursive/shunting-yard evaluator</strong>. JavaScript{' '}
          <code>eval()</code> and <code>new Function()</code> are strictly prohibited in the
          codebase, eliminating expression-injection vectors.
        </p>
      </LegalSection>

      <LegalSection id="backup-recovery" number="4" title="Backup, Import Validation & Undo Protection">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Duplicate Prevention &amp; Schema Checks:</strong> CSV and JSON imports validate
            required fields, dates, and positive numeric amounts before committing to state.
          </li>
          <li>
            <strong>Undo Accidental Deletion:</strong> Single and bulk transaction deletions trigger
            an immediate Undo toast notification so accidental removals can be restored in one
            click.
          </li>
          <li>
            <strong>Portable Backups:</strong> Export full JSON snapshots anytime via{' '}
            <Link to="/settings" className="font-semibold text-[#059669] underline">
              Settings → Data Management
            </Link>
            .
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="best-practices" number="5" title="User Security Best Practices & Reporting">
        <p>
          To keep your local financial workspace safe: enable your operating system&apos;s
          device-level lock screen, avoid using SpendWise inside shared public browser profiles,
          and toggle <strong>Privacy Mode</strong> (eye icon in the top bar) whenever sharing your
          screen. To report a security concern, reach out via <code>security@spendwise.local</code>{' '}
          or our{' '}
          <Link to="/help" className="font-semibold text-[#059669] underline">
            Help &amp; Support Center
          </Link>
          .
        </p>
      </LegalSection>
    </LegalDocumentLayout>
  );
}
