import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Command,
  Eye,
  EyeOff,
  Menu,
  Moon,
  Plus,
  RefreshCw,
  Star,
  Sun,
  User,
  WifiOff,
  X,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { SpendwiseBrand } from '../assets/brandLogo';
import { CommandPalette } from '../components/CommandPalette';
import { CookieConsentBanner } from '../components/CookieConsentBanner';
import { CreateLocalIdScreen } from '../components/CreateLocalIdScreen';
import { PresetAvatar } from '../components/illustrations/FinanceIllustrations';
import { GlobalLedgerSearch } from '../components/GlobalLedgerSearch';
import { NotificationCenter } from '../components/NotificationCenter';
import { Button } from '../components/ui/Button';
import { PageSkeleton } from '../components/ui/EmptyState';
import { ToastContainer } from '../components/ui/ToastContainer';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useFinance } from '../hooks/useFinance';
import {
  MOBILE_PRIMARY_NAV,
  resolveRouteMeta,
  SIDEBAR_SECTIONS,
} from '../routes/navigationConfig';

export function AppLayout() {
  const {
    profile,
    updateProfile,
    settings,
    isLoading,
    error,
    retryLoad,
    toggleTheme,
    togglePrivacyMode,
    recentPages,
    favoriteRoutes,
    recordPageVisit,
    toggleFavoriteRoute,
  } = useFinance();

  const location = useLocation();
  const navigate = useNavigate();

  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileExpandedGroups, setMobileExpandedGroups] = useState({
    workspace: true,
    planning: true,
    tools: true,
    analytics: true,
    preferences: false,
  });
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [cookiePrefsOpen, setCookiePrefsOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );

  const searchInputRef = useRef(null);
  const navBarRef = useRef(null);
  const profileContainerRef = useRef(null);

  const routeMeta = useMemo(() => resolveRouteMeta(location.pathname), [location.pathname]);
  useDocumentTitle(routeMeta.title);

  // Close menus and record route visit on navigation
  useEffect(() => {
    setOpenDropdownId(null);
    setMobileDrawerOpen(false);
    setProfileMenuOpen(false);
    recordPageVisit(location.pathname);
  }, [location.pathname, recordPageVisit]);

  // Global keyboard shortcuts & outside click close
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }

      const target = e.target;
      const isInput =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement;

      if (e.key === '/' && !isInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setOpenDropdownId(null);
        setProfileMenuOpen(false);
        setMobileDrawerOpen(false);
      }
    };

    const onClickOutside = (e) => {
      if (navBarRef.current && !navBarRef.current.contains(e.target)) {
        setOpenDropdownId(null);
      }
      if (profileContainerRef.current && !profileContainerRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const initials = useMemo(() => {
    const parts = (profile?.fullName || 'SW').trim().split(/\s+/);
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('');
  }, [profile?.fullName]);

  const isPublicLegalRoute = [
    '/privacy-policy',
    '/terms',
    '/security',
    '/cookies',
    '/disclaimer',
    '/help',
  ].includes(location.pathname);

  const needsLocalId = !isLoading && !error && !profile?.id && !isPublicLegalRoute;

  const allNavItemsMap = useMemo(() => {
    const map = new Map();
    SIDEBAR_SECTIONS.forEach((sec) => sec.items.forEach((item) => map.set(item.to, item)));
    return map;
  }, []);

  const isCurrentFavorite = favoriteRoutes.includes(location.pathname);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] transition-colors duration-200 dark:bg-[#0B1120] dark:text-[#F8FAFC]">
        {/* Upper Navigation Header with Per-Section Dropdowns */}
        <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]">
          {/* Row 1: Brand + Top Section Dropdown Menus + Utility Actions */}
          <div className="relative z-30 mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3 lg:gap-5">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="rounded-lg border border-[#E4E7EC] p-2 text-[#667085] lg:hidden dark:border-[#233040]"
              aria-label="Open navigation drawer"
            >
              <Menu size={18} />
            </button>

            <Link to="/dashboard" className="flex shrink-0 items-center">
              <SpendwiseBrand compact />
            </Link>

            {/* Desktop Top Navbar with Independent Dropdown Per Section */}
            <nav
              ref={navBarRef}
              aria-label="Primary section navigation"
              className="hidden items-center gap-1 lg:flex"
            >
              {SIDEBAR_SECTIONS.map((section) => {
                const isSectionActive =
                  routeMeta.sectionId === section.id ||
                  section.items.some((item) => location.pathname.startsWith(item.to));
                const isOpen = openDropdownId === section.id;

                return (
                  <div key={section.id} className="relative">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenDropdownId((prev) => (prev === section.id ? null : section.id))
                      }
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors ${
                        isSectionActive || isOpen
                          ? 'bg-[#D1FAE5]/70 text-[#059669] dark:bg-[#059669]/20 dark:text-[#34D399]'
                          : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]'
                      }`}
                    >
                      <span>{section.title}</span>
                      <ChevronDown
                        size={14}
                        className={`transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4, scale: 0.98 }}
                          transition={{ duration: 0.16 }}
                          role="menu"
                          aria-label={`${section.title} menu`}
                          className="absolute left-0 top-full z-50 mt-1.5 w-64 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg dark:border-[#1E293B] dark:bg-[#111827]"
                        >
                          <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                            {section.title}
                          </p>
                          <ul className="space-y-0.5">
                            {section.items.map((item) => {
                              const Icon = item.icon;
                              const isFav = favoriteRoutes.includes(item.to);
                              return (
                                <li key={item.to} className="flex items-center gap-1">
                                  <NavLink
                                    to={item.to}
                                    role="menuitem"
                                    onClick={() => setOpenDropdownId(null)}
                                    className={({ isActive }) =>
                                      `flex flex-1 items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                                        isActive
                                          ? 'bg-[#D1FAE5]/70 text-[#059669] dark:bg-[#059669]/20 dark:text-[#34D399]'
                                          : 'text-[#334155] hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]'
                                      }`
                                    }
                                  >
                                    <Icon size={15} className="shrink-0" aria-hidden="true" />
                                    <span className="truncate">{item.label}</span>
                                  </NavLink>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleFavoriteRoute(item.to);
                                    }}
                                    aria-label={
                                      isFav
                                        ? `Unpin ${item.label}`
                                        : `Pin ${item.label} to favorites`
                                    }
                                    className="rounded p-1.5 text-[#94A3B8] hover:bg-[#F1F5F9] hover:text-[#D97706] dark:hover:bg-[#1E293B]"
                                  >
                                    <Star
                                      size={12}
                                      className={isFav ? 'fill-[#D97706] text-[#D97706]' : ''}
                                    />
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hidden h-9 items-center gap-2 rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] px-2.5 text-xs text-[#667085] hover:border-[#98A2B3] hover:text-[#182230] sm:inline-flex dark:border-[#233040] dark:bg-[#0B1117] dark:text-[#94A3B8]"
              aria-label="Open command palette"
            >
              <Command size={13} />
              <span className="hidden xl:inline">Search / Command</span>
              <kbd className="rounded border border-[#E4E7EC] bg-white px-1.5 py-0.5 text-[10px] dark:border-[#233040] dark:bg-[#121A23]">
                Ctrl+K
              </kbd>
            </button>

            <Button
              size="sm"
              onClick={() => navigate('/transactions/new')}
              aria-label="Add Transaction"
              className="h-9"
            >
              <Plus size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Add Transaction</span>
            </Button>

            <button
              type="button"
              onClick={() => void togglePrivacyMode()}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                settings.privacyMode
                  ? 'border-[#059669] bg-[#D1FAE5]/70 text-[#059669] dark:border-[#10B981] dark:bg-[#059669]/20 dark:text-[#34D399]'
                  : 'border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F8FAFC] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#94A3B8]'
              }`}
              aria-label={
                settings.privacyMode ? 'Disable privacy mode' : 'Enable privacy mode'
              }
              aria-pressed={Boolean(settings.privacyMode)}
              title={settings.privacyMode ? 'Show amounts (Privacy Mode active)' : 'Hide amounts (Privacy Mode)'}
            >
              {settings.privacyMode ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>

            <button
              type="button"
              onClick={() => void toggleTheme()}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F8FAFC] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#94A3B8]"
              aria-label={
                settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              title="Toggle theme"
            >
              {settings.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Notifications */}
            <NotificationCenter />

            {/* User Profile Dropdown */}
            <div className="relative" ref={profileContainerRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex h-9 items-center gap-2 rounded-lg border border-[#E4E7EC] bg-white px-2 text-xs font-medium hover:bg-[#F9FAFB] dark:border-[#233040] dark:bg-[#0B1117] dark:hover:bg-[#17212C]"
                aria-label="User profile menu"
                aria-expanded={profileMenuOpen}
              >
                {profile?.avatarDataUrl ? (
                  <img
                    src={profile.avatarDataUrl}
                    alt={profile.fullName || 'User avatar'}
                    className="h-6 w-6 rounded-md object-cover"
                  />
                ) : (
                  <PresetAvatar
                    presetId={profile?.avatarPreset || 'initials'}
                    initials={initials}
                    sizeClass="h-6 w-6 text-[11px]"
                  />
                )}
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-[#E4E7EC] bg-white p-2 shadow-xl dark:border-[#233040] dark:bg-[#121A23]">
                  <div className="border-b border-[#E4E7EC] px-2.5 py-2 dark:border-[#233040]">
                    <p className="truncate text-xs font-semibold">
                      {profile?.fullName || 'No Local ID Yet'}
                    </p>
                    <p className="truncate text-[11px] text-[#667085]">
                      {profile?.email || 'Create an ID to get started'}
                    </p>
                  </div>
                  <div className="mt-1 space-y-0.5 text-xs">
                    <Link
                      to="/profile"
                      className="flex items-center gap-2 rounded-lg px-2.5 py-2 hover:bg-[#F2F4F7] dark:hover:bg-[#17212C]"
                    >
                      <User size={14} /> Profile
                    </Link>
                    <Link
                      to="/accounts"
                      className="block rounded-lg px-2.5 py-2 hover:bg-[#F2F4F7] dark:hover:bg-[#17212C]"
                    >
                      Accounts &amp; Wallets
                    </Link>
                    <Link
                      to="/settings"
                      className="block rounded-lg px-2.5 py-2 hover:bg-[#F2F4F7] dark:hover:bg-[#17212C]"
                    >
                      Settings &amp; Backups
                    </Link>
                    <Link
                      to="/help"
                      className="block rounded-lg px-2.5 py-2 hover:bg-[#F2F4F7] dark:hover:bg-[#17212C]"
                    >
                      Help &amp; Formulas
                    </Link>
                    {profile?.id && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          void updateProfile(null);
                        }}
                        className="mt-1 w-full rounded-lg border-t border-[#E4E7EC] px-2.5 py-2 text-left font-medium text-[#DC2626] hover:bg-[#FEF2F2] dark:border-[#233040] dark:hover:bg-[#DC2626]/15"
                      >
                        Switch / Sign Out Local ID
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Row 2: Context Bar (Dynamic Page Title, Breadcrumbs, Favorites & Quick Ledger Search) */}
        <div className="relative z-20 border-t border-[#E4E7EC] bg-[#F9FAFB] dark:border-[#233040] dark:bg-[#0E151D]">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <div className="min-w-0">
                <nav
                  aria-label="Breadcrumb"
                  className="hidden items-center gap-1 text-[11px] text-[#667085] sm:flex dark:text-[#94A3B8]"
                >
                  {routeMeta.breadcrumbs.map((crumb, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1">
                      {idx > 0 && <ChevronRight size={11} aria-hidden="true" />}
                      {crumb.to ? (
                        <Link
                          to={crumb.to}
                          className="hover:text-[#0F766E] dark:hover:text-[#14B8A6]"
                        >
                          {crumb.label}
                        </Link>
                      ) : (
                        <span className="font-medium text-[#182230] dark:text-[#F1F5F9]">
                          {crumb.label}
                        </span>
                      )}
                    </span>
                  ))}
                </nav>
                <div className="flex items-center gap-1.5">
                  <h1 className="truncate text-sm font-semibold text-[#182230] sm:text-base dark:text-[#F1F5F9]">
                    {routeMeta.title}
                  </h1>
                  {allNavItemsMap.has(location.pathname) && (
                    <button
                      type="button"
                      onClick={() => toggleFavoriteRoute(location.pathname)}
                      className="rounded p-1 text-[#667085] hover:text-[#D97706]"
                      aria-label={
                        isCurrentFavorite
                          ? 'Remove page from favorites'
                          : 'Pin page to favorites'
                      }
                      title="Pin page to favorites"
                    >
                      <Star
                        size={13}
                        className={isCurrentFavorite ? 'fill-[#D97706] text-[#D97706]' : ''}
                      />
                    </button>
                  )}
                </div>
              </div>

              {/* Pinned Favorite Shortcuts */}
              {favoriteRoutes.length > 0 && (
                <div className="hidden items-center gap-1.5 border-l border-[#E4E7EC] pl-3 md:flex dark:border-[#233040]">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#667085]">
                    Pinned:
                  </span>
                  {favoriteRoutes.slice(0, 4).map((path) => {
                    const info = allNavItemsMap.get(path);
                    if (!info) return null;
                    return (
                      <NavLink
                        key={path}
                        to={path}
                        className={({ isActive }) =>
                          `rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                            isActive
                              ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E] dark:bg-[#0F766E]/20 dark:text-[#5EEAD4]'
                              : 'border-[#E4E7EC] bg-white text-[#475467] hover:border-[#0F766E] dark:border-[#233040] dark:bg-[#121A23] dark:text-[#CBD5E1]'
                          }`
                        }
                      >
                        {info.label}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>

            <GlobalLedgerSearch inputRef={searchInputRef} />
          </div>
        </div>
      </header>

      {/* Mobile Drawer (for < lg screens) */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-[#E4E7EC] bg-white dark:border-[#233040] dark:bg-[#121A23]">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#E4E7EC] px-4 dark:border-[#233040]">
              <Link to="/dashboard" className="flex items-center">
                <SpendwiseBrand />
              </Link>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="rounded-lg p-1.5 text-[#667085]"
                aria-label="Close navigation menu"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
              {SIDEBAR_SECTIONS.map((section) => {
                const isOpen = Boolean(mobileExpandedGroups[section.id]);
                return (
                  <div key={section.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setMobileExpandedGroups((prev) => ({
                          ...prev,
                          [section.id]: !prev[section.id],
                        }))
                      }
                      className="mb-1 flex w-full items-center justify-between rounded-md px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#667085]"
                    >
                      <span>{section.title}</span>
                      <ChevronDown
                        size={13}
                        className={`transition-transform ${isOpen ? '' : '-rotate-90'}`}
                      />
                    </button>
                    {isOpen && (
                      <ul className="space-y-0.5">
                        {section.items.map((item) => {
                          const Icon = item.icon;
                          return (
                            <li key={item.to}>
                              <NavLink
                                to={item.to}
                                className={({ isActive }) =>
                                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                                    isActive
                                      ? 'bg-[#F0FDFA] text-[#0F766E] dark:bg-[#0F766E]/20 dark:text-[#5EEAD4]'
                                      : 'text-[#475467] hover:bg-[#F2F4F7] dark:text-[#94A3B8] dark:hover:bg-[#17212C]'
                                  }`
                                }
                              >
                                <Icon size={17} aria-hidden="true" />
                                <span>{item.label}</span>
                              </NavLink>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}

              {recentPages.length > 1 && (
                <div className="border-t border-[#E4E7EC] pt-3 dark:border-[#233040]">
                  <p className="mb-1 flex items-center gap-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-[#667085]">
                    <Clock size={11} /> Recent
                  </p>
                  <ul className="space-y-0.5">
                    {recentPages.slice(0, 4).map((path) => (
                      <li key={path}>
                        <Link
                          to={path}
                          className="block truncate rounded-md px-2.5 py-1 text-xs text-[#667085]"
                        >
                          {resolveRouteMeta(path).title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </nav>

            <div className="border-t border-[#E4E7EC] p-3 dark:border-[#233040]">
              <Link to="/profile" className="flex items-center gap-2.5 rounded-lg p-1.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0F766E] text-xs font-semibold text-white">
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{profile.fullName}</p>
                  <p className="truncate text-[11px] text-[#667085]">{profile.role}</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Offline Status Banner */}
      <AnimatePresence>
        {isOffline && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            role="status"
            className="border-b border-[#FDE68A] bg-[#FFFBEB] px-4 py-2 text-center text-xs font-medium text-[#92400E] dark:border-[#D97706]/30 dark:bg-[#D97706]/15 dark:text-[#FBBF24]"
          >
            <span className="inline-flex items-center gap-2">
              <WifiOff size={14} aria-hidden="true" />
              Offline Mode — SpendWise continues working locally; changes remain saved on this device.
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Width Workspace Main Content */}
      <main className="mx-auto w-full max-w-[1440px] px-4 py-6 pb-24 sm:px-6 md:pb-8">
        {isLoading ? (
          <PageSkeleton />
        ) : error ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-8 text-center dark:border-[#DC2626]/40 dark:bg-[#DC2626]/10"
          >
            <AlertCircle size={28} className="text-[#DC2626]" />
            <h2 className="mt-3 text-base font-semibold">Unable to load financial data</h2>
            <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">{error}</p>
            <Button className="mt-4" onClick={retryLoad}>
              <RefreshCw size={15} />
              Retry Sync
            </Button>
          </div>
        ) : needsLocalId ? (
          <CreateLocalIdScreen />
        ) : (
          <Suspense fallback={<PageSkeleton />}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </Suspense>
        )}
      </main>

      <footer className="mx-auto max-w-[1440px] border-t border-[#E2E8F0] px-4 py-5 pb-24 text-xs text-[#64748B] sm:px-6 md:pb-6 dark:border-[#1E293B] dark:text-[#94A3B8] print:hidden">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              SpendWise Finance OS
            </span>
            <span>•</span>
            <span>Local-First Personal Finance &amp; Planning</span>
          </div>
          <nav aria-label="Legal and support links" className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <Link to="/privacy-policy" className="transition-colors hover:text-[#059669] dark:hover:text-[#34D399]">
              Privacy Policy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-[#059669] dark:hover:text-[#34D399]">
              Terms &amp; Conditions
            </Link>
            <Link to="/security" className="transition-colors hover:text-[#059669] dark:hover:text-[#34D399]">
              Security
            </Link>
            <Link to="/cookies" className="transition-colors hover:text-[#059669] dark:hover:text-[#34D399]">
              Cookie Policy
            </Link>
            <button
              type="button"
              onClick={() => setCookiePrefsOpen(true)}
              className="transition-colors hover:text-[#059669] dark:hover:text-[#34D399]"
            >
              Cookie Preferences
            </button>
            <Link to="/disclaimer" className="transition-colors hover:text-[#059669] dark:hover:text-[#34D399]">
              Financial Disclaimer
            </Link>
            <Link to="/help" className="transition-colors hover:text-[#059669] dark:hover:text-[#34D399]">
              Help
            </Link>
          </nav>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[#E4E7EC] bg-white md:hidden dark:border-[#233040] dark:bg-[#121A23]"
      >
        {MOBILE_PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-2 text-[11px] font-medium ${
                  isActive
                    ? 'text-[#0F766E] dark:text-[#14B8A6]'
                    : 'text-[#667085] dark:text-[#94A3B8]'
                }`
              }
            >
              <Icon size={18} aria-hidden="true" />
              <span className="mt-0.5">{item.label}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="flex flex-col items-center justify-center py-2 text-[11px] font-medium text-[#667085] dark:text-[#94A3B8]"
        >
          <Menu size={18} aria-hidden="true" />
          <span className="mt-0.5">More</span>
        </button>
      </nav>

      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
      <CookieConsentBanner
        forceOpen={cookiePrefsOpen}
        onCloseForceOpen={() => setCookiePrefsOpen(false)}
      />
      <ToastContainer />
      </div>
    </MotionConfig>
  );
}
