import { BookOpen, Command, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';

export function HelpPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Card
        title="Keyboard Shortcuts & Navigation"
        subtitle="Navigate Spendwise 2.0 rapidly without leaving the keyboard"
      >
        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg border border-[#E4E7EC] p-3 dark:border-[#233040]">
            <span className="flex items-center gap-2 font-medium">
              <Command size={14} className="text-[#0F766E]" /> Global Command Palette
            </span>
            <kbd className="rounded border border-[#E4E7EC] px-2 py-0.5 dark:border-[#233040]">
              Ctrl + K / Cmd + K
            </kbd>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[#E4E7EC] p-3 dark:border-[#233040]">
            <span className="font-medium">Focus Ledger Search</span>
            <kbd className="rounded border border-[#E4E7EC] px-2 py-0.5 dark:border-[#233040]">
              /
            </kbd>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[#E4E7EC] p-3 dark:border-[#233040]">
            <span className="font-medium">Close Modal / Palette</span>
            <kbd className="rounded border border-[#E4E7EC] px-2 py-0.5 dark:border-[#233040]">
              Esc
            </kbd>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[#E4E7EC] p-3 dark:border-[#233040]">
            <span className="font-medium">Evaluate Calculator Expression</span>
            <kbd className="rounded border border-[#E4E7EC] px-2 py-0.5 dark:border-[#233040]">
              Enter / =
            </kbd>
          </div>
        </div>
      </Card>

      <Card
        title="Financial Methodology Reference"
        subtitle="Transparent formulas used across calculators and analytics"
      >
        <ul className="space-y-3 text-xs text-[#344054] dark:text-[#CBD5E1]">
          <li className="flex items-start gap-2.5">
            <BookOpen size={15} className="mt-0.5 shrink-0 text-[#0F766E]" />
            <div>
              <strong>EMI Formula:</strong>{' '}
              <code>EMI = P × r × (1+r)^n / ((1+r)^n − 1)</code> where <code>r</code> is monthly
              interest rate and <code>n</code> is tenure in months (for 0% interest, <code>P / n</code>).
            </div>
          </li>
          <li className="flex items-start gap-2.5">
            <BookOpen size={15} className="mt-0.5 shrink-0 text-[#0F766E]" />
            <div>
              <strong>SIP Future Value:</strong> Compounded monthly as an annuity due (contributions
              made at the start of each month), with optional annual step-up compounding.
            </div>
          </li>
          <li className="flex items-start gap-2.5">
            <BookOpen size={15} className="mt-0.5 shrink-0 text-[#0F766E]" />
            <div>
              <strong>Profit Margin vs Markup:</strong> Profit Margin is <code>(SP − CP) / SP</code>,
              whereas Markup is <code>(SP − CP) / CP</code>.
            </div>
          </li>
          <li className="flex items-start gap-2.5">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#0F766E]" />
            <div>
              <strong>Local-First Security:</strong> All data is stored exclusively in your browser&apos;s
              LocalStorage. Spendwise never requests bank passwords or card PINs. Use{' '}
              <Link to="/settings" className="font-medium text-[#0F766E] underline">
                Settings → Data Management
              </Link>{' '}
              for JSON backups and CSV imports.
            </div>
          </li>
        </ul>
      </Card>

      <Card
        title="Legal, Privacy & Trust Center"
        subtitle="Review our local-first privacy commitments, terms of service, and calculation disclosures"
      >
        <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
          <Link
            to="/privacy-policy"
            className="rounded-lg border border-[#E4E7EC] p-3 transition-colors hover:border-[#059669] hover:bg-[#ECFDF5]/40 dark:border-[#233040] dark:hover:border-[#10B981]/50"
          >
            <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">Privacy Policy</div>
            <div className="mt-0.5 text-[#667085] dark:text-[#94A3B8]">
              DPDP Act 2023 &amp; local-first custody
            </div>
          </Link>
          <Link
            to="/terms"
            className="rounded-lg border border-[#E4E7EC] p-3 transition-colors hover:border-[#059669] hover:bg-[#ECFDF5]/40 dark:border-[#233040] dark:hover:border-[#10B981]/50"
          >
            <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">Terms &amp; Conditions</div>
            <div className="mt-0.5 text-[#667085] dark:text-[#94A3B8]">
              Platform usage &amp; liability terms
            </div>
          </Link>
          <Link
            to="/security"
            className="rounded-lg border border-[#E4E7EC] p-3 transition-colors hover:border-[#059669] hover:bg-[#ECFDF5]/40 dark:border-[#233040] dark:hover:border-[#10B981]/50"
          >
            <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">Security &amp; Architecture</div>
            <div className="mt-0.5 text-[#667085] dark:text-[#94A3B8]">
              Paise precision &amp; zero-eval parser
            </div>
          </Link>
          <Link
            to="/cookies"
            className="rounded-lg border border-[#E4E7EC] p-3 transition-colors hover:border-[#059669] hover:bg-[#ECFDF5]/40 dark:border-[#233040] dark:hover:border-[#10B981]/50"
          >
            <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">Cookie &amp; Storage Policy</div>
            <div className="mt-0.5 text-[#667085] dark:text-[#94A3B8]">
              LocalStorage inventory &amp; zero trackers
            </div>
          </Link>
          <Link
            to="/disclaimer"
            className="rounded-lg border border-[#E4E7EC] p-3 transition-colors hover:border-[#059669] hover:bg-[#ECFDF5]/40 dark:border-[#233040] dark:hover:border-[#10B981]/50"
          >
            <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">Financial Disclaimer</div>
            <div className="mt-0.5 text-[#667085] dark:text-[#94A3B8]">
              Calculator assumptions &amp; regulatory notice
            </div>
          </Link>
        </div>
      </Card>
    </div>
  );
}
