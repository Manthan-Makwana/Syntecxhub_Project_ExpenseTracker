import { ArrowLeft, Calendar, CheckCircle2, FileText, Printer, ShieldCheck } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';

export const LEGAL_PAGES = [
  {
    to: '/privacy-policy',
    label: 'Privacy Policy',
    shortDesc: 'Local-first data handling & DPDP Act 2023 rights',
  },
  {
    to: '/terms',
    label: 'Terms & Conditions',
    shortDesc: 'Platform usage, ledger integrity & liability terms',
  },
  {
    to: '/security',
    label: 'Security & Data Architecture',
    shortDesc: 'Zero-credential storage, paise math & safe parser',
  },
  {
    to: '/cookies',
    label: 'Cookie & Storage Policy',
    shortDesc: 'Browser storage keys & zero-ad-tracking pledge',
  },
  {
    to: '/disclaimer',
    label: 'Financial Disclaimer',
    shortDesc: 'Calculator assumptions, estimates & regulatory notice',
  },
];

export function LegalDocumentLayout({
  badge = 'Legal & Trust Center',
  title,
  subtitle,
  effectiveDate = 'November 27, 2026',
  version = '2.0',
  sections = [],
  children,
}) {
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-8">
      {/* Top Breadcrumb / Back & Print Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] transition-colors hover:text-[#059669] dark:text-[#94A3B8] dark:hover:text-[#34D399]"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Back to Financial Overview
        </Link>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => window.print()}
          className="print:hidden"
        >
          <Printer size={14} aria-hidden="true" />
          Print / Save PDF
        </Button>
      </div>

      {/* Document Hero Banner */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs dark:border-[#1E293B] dark:bg-[#111827] sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge tone="primary">
            <ShieldCheck size={12} aria-hidden="true" />
            {badge}
          </Badge>
          <span className="inline-flex items-center gap-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            <Calendar size={12} aria-hidden="true" />
            Effective: {effectiveDate}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            <FileText size={12} aria-hidden="true" />
            Document Version {version}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569] dark:text-[#94A3B8]">
          {subtitle}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-4 rounded-lg border border-[#D1FAE5] bg-[#ECFDF5] px-4 py-3 text-xs text-[#065F46] dark:border-[#059669]/30 dark:bg-[#059669]/10 dark:text-[#6EE7B7]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <CheckCircle2 size={14} aria-hidden="true" />
            100% Local-First Architecture
          </span>
          <span className="hidden text-[#059669]/40 sm:inline">•</span>
          <span>No bank credentials, card PINs, or CVVs are ever requested or transmitted.</span>
        </div>
      </section>

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sticky Table of Contents & Legal Suite Nav */}
        <aside className="space-y-4 lg:col-span-4 xl:col-span-3 print:hidden">
          <div className="sticky top-24 space-y-4">
            {sections.length > 0 && (
              <nav
                aria-label="Table of contents"
                className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs dark:border-[#1E293B] dark:bg-[#111827]"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                  On This Page
                </p>
                <ul className="mt-3 space-y-1.5">
                  {sections.map((sec, idx) => (
                    <li key={sec.id}>
                      <button
                        type="button"
                        onClick={() => scrollToSection(sec.id)}
                        className="flex w-full items-start gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#059669] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B] dark:hover:text-[#34D399]"
                      >
                        <span className="mt-0.5 text-[10px] font-semibold text-[#94A3B8]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{sec.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <nav
              aria-label="Legal and compliance documents"
              className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs dark:border-[#1E293B] dark:bg-[#111827]"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                Trust & Legal Suite
              </p>
              <ul className="mt-3 space-y-1">
                {LEGAL_PAGES.map((page) => (
                  <li key={page.to}>
                    <NavLink
                      to={page.to}
                      className={({ isActive }) =>
                        `block rounded-lg px-3 py-2 transition-colors ${
                          isActive
                            ? 'bg-[#ECFDF5] text-[#059669] dark:bg-[#059669]/20 dark:text-[#34D399]'
                            : 'text-[#475569] hover:bg-[#F8FAFC] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]'
                        }`
                      }
                    >
                      <div className="text-xs font-semibold">{page.label}</div>
                      <div className="mt-0.5 text-[11px] opacity-80">{page.shortDesc}</div>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>

        {/* Elaborate Document Body */}
        <article className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs dark:border-[#1E293B] dark:bg-[#111827] sm:p-8 lg:col-span-8 xl:col-span-9">
          <div className="space-y-8 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
            {children}
          </div>
        </article>
      </div>
    </div>
  );
}

export function LegalSection({ id, number, title, children }) {
  return (
    <section id={id} className="scroll-mt-24 border-b border-[#E2E8F0] pb-7 last:border-b-0 last:pb-0 dark:border-[#1E293B]">
      <h2 className="flex items-baseline gap-2.5 text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-[#ECFDF5] px-1.5 text-xs font-bold text-[#059669] dark:bg-[#059669]/20 dark:text-[#34D399]">
          {number}
        </span>
        <span>{title}</span>
      </h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}
