import { Link } from 'react-router-dom';
import { LegalDocumentLayout, LegalSection } from '../components/LegalDocumentLayout';

const SECTIONS = [
  { id: 'zero-tracking', title: 'Zero Advertising & Tracking Cookies Pledge' },
  { id: 'storage-inventory', title: 'Exact Inventory of Browser Storage Keys' },
  { id: 'managing-storage', title: 'How to Inspect, Export, or Clear Local Storage' },
];

export function CookiePolicyPage() {
  return (
    <LegalDocumentLayout
      badge="Storage Transparency"
      title="Cookie & Local Storage Policy"
      subtitle="SpendWise uses zero third-party advertising cookies and zero cross-site tracking pixels. Instead, we rely strictly on first-party browser localStorage to persist your financial ledger and UI preferences on your own device."
      effectiveDate="November 27, 2026"
      version="2.0"
      sections={SECTIONS}
    >
      <LegalSection id="zero-tracking" number="1" title="Zero Advertising & Tracking Cookies Pledge">
        <p>
          SpendWise does <strong>not</strong> set marketing cookies, retargeting pixels, social
          media trackers, or third-party behavioral analytics cookies. We do not track your
          browsing history across other websites, and we do not participate in ad networks.
        </p>
      </LegalSection>

      <LegalSection id="storage-inventory" number="2" title="Exact Inventory of Browser Storage Keys">
        <p>
          The table below lists every persistent browser storage key managed by SpendWise on your
          device:
        </p>

        <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] dark:border-[#1E293B]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F8FAFC]">
              <tr>
                <th className="border-b border-[#E2E8F0] px-4 py-2.5 font-semibold dark:border-[#1E293B]">
                  Storage Key
                </th>
                <th className="border-b border-[#E2E8F0] px-4 py-2.5 font-semibold dark:border-[#1E293B]">
                  Mechanism
                </th>
                <th className="border-b border-[#E2E8F0] px-4 py-2.5 font-semibold dark:border-[#1E293B]">
                  Purpose &amp; Retention
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
              <tr>
                <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-[#059669]">
                  spendwise_db_v1
                </td>
                <td className="px-4 py-2.5">localStorage</td>
                <td className="px-4 py-2.5">
                  Stores your transactions, accounts, transfers, budgets, goals, recurring bills,
                  debts, split groups, calculator history, profile, and settings (including theme &amp;
                  Privacy Mode). Retained until you reset or clear browser storage.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-[#059669]">
                  spendwise_nav_prefs_v1
                </td>
                <td className="px-4 py-2.5">localStorage</td>
                <td className="px-4 py-2.5">
                  Stores your recently visited routes and pinned quick-access navigation favorites.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-[#059669]">
                  spendwise_dashboard_widgets_v1
                </td>
                <td className="px-4 py-2.5">localStorage</td>
                <td className="px-4 py-2.5">
                  Remembers which dashboard sections (KPI strip, Safe-to-Spend, Charts, Activity,
                  Planning) you have toggled visible or hidden.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-[#059669]">
                  spendwise_consent
                </td>
                <td className="px-4 py-2.5">First-Party Cookie (SameSite=Lax)</td>
                <td className="px-4 py-2.5">
                  Stores your Cookie &amp; Storage consent mode (essential, preferences, or all)
                  for 1 year so you are not repeatedly prompted.
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-[#059669]">
                  spendwise_consent_prefs_v1
                </td>
                <td className="px-4 py-2.5">localStorage</td>
                <td className="px-4 py-2.5">
                  Mirrors your granular consent toggles (workspace preferences and optional
                  diagnostics) with last-updated timestamp.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </LegalSection>

      <LegalSection id="managing-storage" number="3" title="How to Inspect, Export, or Clear Local Storage">
        <p>
          You have complete control over these keys at all times:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong>Export Before Clearing:</strong> Download a complete JSON snapshot in{' '}
            <Link to="/settings" className="font-semibold text-[#059669] underline">
              Settings → Data Management
            </Link>{' '}
            before wiping site data.
          </li>
          <li>
            <strong>In-App Reset:</strong> Use <em>Reset Demo Data</em> in Settings to restore the
            default sample workspace.
          </li>
          <li>
            <strong>Browser Controls:</strong> You can inspect or delete <code>localStorage</code>{' '}
            entries anytime via your browser&apos;s Developer Tools (Application → Local Storage) or
            Site Settings.
          </li>
        </ul>
      </LegalSection>
    </LegalDocumentLayout>
  );
}
