import { useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Repeat,
  Target,
  PiggyBank,
  Handshake,
  CalendarDays,
  SlidersHorizontal,
  Plus,
  Download,
  Printer,
  X,
  LogOut,
  Shield,
  Sun,
  Moon,
} from 'lucide-react';
import { useDisplayPreferences } from '../../context/DisplayPreferencesContext';
import type { CurrencyCode, NavTab } from '../../types/finance';
import { getLastNMonths } from '../../utils/formatters';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  selectedMonthKey: string;
  onSelectMonthKey: (key: string) => void;
  transactionCount: number;
  activeSubCount: number;
  savingsGoalCount: number;
  openDebtsCount: number;
  budgetAlertCount: number;
  hasExceededBudget: boolean;
  userEmail: string;
  userName: string;
  isAdmin: boolean;
  onSignOut: () => void;
  onNewTransaction: () => void;
  onExportCSV: () => void;
  onPrintReport: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
  { id: 'transactions', label: 'İşlemler', icon: ArrowLeftRight },
  { id: 'subscriptions', label: 'Abonelikler', icon: Repeat },
  { id: 'budgets', label: 'Bütçe Hedefleri', icon: Target },
  { id: 'savings', label: 'Tasarruf Hedefleri', icon: PiggyBank },
  { id: 'debts', label: 'Borç / Alacak', icon: Handshake },
  { id: 'calendar', label: 'Ödeme Takvimi', icon: CalendarDays },
  { id: 'simulator', label: 'Simülatör', icon: SlidersHorizontal },
];

function SidebarContent({
  activeTab,
  onSelectTab,
  selectedMonthKey,
  onSelectMonthKey,
  transactionCount,
  activeSubCount,
  savingsGoalCount,
  openDebtsCount,
  budgetAlertCount,
  hasExceededBudget,
  userEmail,
  userName,
  isAdmin,
  onSignOut,
  onNewTransaction,
  onExportCSV,
  onPrintReport,
  showCloseButton,
  onClose,
}: {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  selectedMonthKey: string;
  onSelectMonthKey: (key: string) => void;
  transactionCount: number;
  activeSubCount: number;
  savingsGoalCount: number;
  openDebtsCount: number;
  budgetAlertCount: number;
  hasExceededBudget: boolean;
  userEmail: string;
  userName: string;
  isAdmin: boolean;
  onSignOut: () => void;
  onNewTransaction: () => void;
  onExportCSV: () => void;
  onPrintReport: () => void;
  showCloseButton?: boolean;
  onClose?: () => void;
}) {
  const { currency, setCurrency, theme, setTheme } = useDisplayPreferences();
  const monthOptions = getLastNMonths(6).reverse();

  const isMobile = Boolean(showCloseButton);

  return (
    <div
      className={`flex h-full flex-col justify-between ${
        isMobile ? 'p-3' : 'p-4'
      }`}
    >
      <div>
        {/* Brand */}
        <div
          className={`flex items-center justify-between ${
            isMobile ? 'mb-3 px-1 pt-0' : 'mb-6 px-2 pt-1'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <img
              src="./icon-192.png"
              alt="FinTrack logosu"
              className={`shrink-0 rounded-xl border border-emerald-500/25 object-cover shadow-lg shadow-emerald-950/60 ${
                isMobile ? 'h-8 w-8' : 'h-10 w-10'
              }`}
            />
            <div>
              <span
                className={`block font-extrabold tracking-tight text-white ${
                  isMobile ? 'text-base' : 'text-lg'
                }`}
              >
                Fin<span className="text-emerald-400">Track</span>
              </span>
              {!isMobile && (
                <span className="block text-[11px] font-medium text-slate-400">
                  Kişisel Finans & Takip
                </span>
              )}
            </div>
          </div>
          {isMobile && (
            <button
              type="button"
              autoFocus
              onClick={onClose}
              aria-label="Menüyü kapat"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/60 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Mobile-only compact 1-line Period & Currency strip + Theme switcher */}
        {isMobile && (
          <>
            <div className="mb-2 flex items-center gap-1.5 rounded-xl border border-slate-800/90 bg-slate-950/60 p-1.5">
              <select
                value={selectedMonthKey}
                onChange={(e) => onSelectMonthKey(e.target.value)}
                aria-label="Dönem ayı seç"
                className="min-w-0 flex-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-xs font-medium text-slate-200 focus:border-emerald-500 focus:outline-none"
              >
                {monthOptions.map((opt) => (
                  <option key={opt.key} value={opt.key} className="bg-slate-900">
                    {opt.label}
                  </option>
                ))}
              </select>
              <div className="flex shrink-0 rounded-lg border border-slate-800 bg-slate-900 p-0.5">
                {(
                  [
                    { code: 'TRY', sym: '₺' },
                    { code: 'USD', sym: '$' },
                    { code: 'EUR', sym: '€' },
                  ] as { code: CurrencyCode; sym: string }[]
                ).map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCurrency(c.code)}
                    className={`rounded-md px-2 py-1 font-mono text-xs font-bold ${
                      currency === c.code
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'text-slate-400'
                    }`}
                  >
                    {c.sym}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-slate-800/90 bg-slate-950/60 px-2.5 py-1.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                {theme === 'light' ? (
                  <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                )}
                Tema
              </span>
              <div
                role="group"
                aria-label="Tema seçici"
                className="flex shrink-0 rounded-lg border border-slate-800 bg-slate-900 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  aria-pressed={theme === 'light'}
                  className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    theme === 'light'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'text-slate-400'
                  }`}
                >
                  <Sun className="h-3 w-3" aria-hidden="true" />
                  Açık
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  aria-pressed={theme === 'dark'}
                  className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    theme === 'dark'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'text-slate-400'
                  }`}
                >
                  <Moon className="h-3 w-3" aria-hidden="true" />
                  Koyu
                </button>
              </div>
            </div>
          </>
        )}

        {/* Primary CTA (desktop sidebar only; mobile uses bottom bar + button) */}
        {!isMobile && (
          <button
            type="button"
            onClick={() => {
              onClose?.();
              onNewTransaction();
            }}
            className="mb-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-950/50 transition-all hover:bg-emerald-400 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
          >
            <Plus className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
            Yeni İşlem Ekle
          </button>
        )}

        {/* Navigation */}
        <nav aria-label="Ana menü" className={isMobile ? 'grid grid-cols-2 gap-1.5' : 'space-y-1.5'}>
          {!isMobile && (
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Menü
            </p>
          )}
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            const mobileLabel =
              id === 'budgets'
                ? 'Bütçe'
                : id === 'savings'
                  ? 'Kumbara'
                  : id === 'calendar'
                    ? 'Takvim'
                    : id === 'debts'
                      ? 'Borç / Alacak'
                      : label;

            return (
              <button
                key={id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectTab(id);
                  onClose?.();
                }}
                className={
                  isMobile
                    ? `flex items-center justify-between gap-1 rounded-xl border px-2.5 py-2.5 text-left text-[12px] font-semibold transition-all ${
                        isActive
                          ? 'border-emerald-500/35 bg-emerald-500/14 text-emerald-300'
                          : 'border-slate-800/80 bg-slate-950/45 text-slate-300 active:bg-slate-800'
                      }`
                    : `group relative flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                        isActive
                          ? 'bg-emerald-500/12 text-emerald-300 ring-1 ring-emerald-500/25'
                          : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                      }`
                }
              >
                {!isMobile && isActive && (
                  <span className="absolute left-0 h-5 w-1 rounded-r-full bg-emerald-400" />
                )}
                <span className="flex min-w-0 items-center gap-2">
                  <Icon
                    className={`shrink-0 transition-colors ${
                      isMobile ? 'h-4 w-4' : 'h-4.5 w-4.5'
                    } ${
                      isActive ? 'text-emerald-400' : 'text-slate-500 group-hover:text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{isMobile ? mobileLabel : label}</span>
                </span>

                {!isMobile && id === 'transactions' && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {transactionCount}
                  </span>
                )}
                {!isMobile && id === 'subscriptions' && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {activeSubCount}
                  </span>
                )}
                {!isMobile && id === 'savings' && savingsGoalCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {savingsGoalCount}
                  </span>
                )}
                {!isMobile && id === 'debts' && openDebtsCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {openDebtsCount}
                  </span>
                )}
                {id === 'budgets' && budgetAlertCount > 0 && (
                  <span
                    className={`flex shrink-0 items-center gap-1 rounded-full font-mono text-[10px] font-semibold tabular-nums ${
                      isMobile ? 'px-1.5 py-0.5' : 'px-2 py-0.5 text-[11px]'
                    } ${
                      hasExceededBudget
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                    title={
                      hasExceededBudget
                        ? 'Limiti aşan kategori var'
                        : '%80 eşiğini aşan kategori var'
                    }
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        hasExceededBudget ? 'bg-rose-400' : 'bg-amber-400'
                      }`}
                    />
                    {budgetAlertCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Data Actions */}
      <div
        className={`border-t border-slate-800/80 ${
          isMobile ? 'mt-3 space-y-2 pt-3' : 'mt-8 space-y-2 pt-4'
        }`}
      >
        {!isMobile && (
          <p className="px-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Veri Yönetimi
          </p>
        )}
        <div className={isMobile ? 'grid grid-cols-2 gap-1.5' : 'space-y-2'}>
          <button
            type="button"
            onClick={() => {
              onClose?.();
              onExportCSV();
            }}
            className={`flex w-full items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:bg-slate-800 hover:text-white ${
              isMobile ? 'justify-center px-2.5 py-2' : 'px-3 py-2'
            }`}
          >
            <Download className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>{isMobile ? 'CSV İndir' : 'CSV Dışa Aktar'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose?.();
              onPrintReport();
            }}
            className={`flex w-full items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 text-xs font-medium text-slate-300 transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-200 ${
              isMobile ? 'justify-center px-2.5 py-2' : 'px-3 py-2'
            }`}
          >
            <Printer className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>{isMobile ? 'PDF Rapor' : 'Aylık PDF Raporu'}</span>
          </button>
        </div>

        {/* Signed-in User Card */}
        <div
          className={`rounded-xl border border-slate-800/90 bg-slate-950/60 ${
            isMobile ? 'p-2.5' : 'mt-3 p-3'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-xs font-bold text-slate-100">{userName}</p>
                {isAdmin && (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    <Shield className="h-2.5 w-2.5" aria-hidden="true" />
                    Admin
                  </span>
                )}
              </div>
              <p className="truncate font-mono text-[11px] text-slate-400">{userEmail}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose?.();
                onSignOut();
              }}
              aria-label="Çıkış yap"
              title="Çıkış yap"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-900 text-slate-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({
  activeTab,
  onSelectTab,
  selectedMonthKey,
  onSelectMonthKey,
  transactionCount,
  activeSubCount,
  savingsGoalCount,
  openDebtsCount,
  budgetAlertCount,
  hasExceededBudget,
  userEmail,
  userName,
  isAdmin,
  onSignOut,
  onNewTransaction,
  onExportCSV,
  onPrintReport,
  mobileOpen,
  onMobileClose,
}: SidebarProps) {
  const drawerRef = useRef<HTMLDialogElement>(null);
  const onMobileCloseRef = useRef(onMobileClose);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    onMobileCloseRef.current = onMobileClose;
  }, [onMobileClose]);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;

    if (mobileOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileOpen]);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onMobileCloseRef.current();
    };

    const handleCancel = (e: Event) => {
      e.preventDefault();
      onMobileCloseRef.current();
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);

    // Fallback light-dismiss for browsers without <dialog closedby="any"> (e.g., iOS Safari)
    const supportsClosedBy = 'closedBy' in HTMLDialogElement.prototype;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutsideRef.current = isOutside(e);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutsideRef.current && isOutside(e)) {
        onMobileCloseRef.current();
      }
      pressedOutsideRef.current = false;
    };

    if (!supportsClosedBy) {
      dialog.addEventListener('pointerdown', handlePointerDown);
      dialog.addEventListener('pointerup', handlePointerUp);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      if (!supportsClosedBy) {
        dialog.removeEventListener('pointerdown', handlePointerDown);
        dialog.removeEventListener('pointerup', handlePointerUp);
      }
    };
  }, []);

  const sharedProps = {
    activeTab,
    onSelectTab,
    selectedMonthKey,
    onSelectMonthKey,
    transactionCount,
    activeSubCount,
    savingsGoalCount,
    openDebtsCount,
    budgetAlertCount,
    hasExceededBudget,
    userEmail,
    userName,
    isAdmin,
    onSignOut,
    onNewTransaction,
    onExportCSV,
    onPrintReport,
  };

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="no-print sticky top-0 hidden h-screen w-[268px] shrink-0 border-r border-slate-800/80 bg-[var(--bg-sidebar-glass)] backdrop-blur-xl lg:block">
        <SidebarContent {...sharedProps} />
      </aside>

      {/* Mobile navigation drawer */}
      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        {...({ closedby: 'any' } as Record<string, string>)}
        className="mobile-drawer no-print lg:hidden"
        aria-label="Gezinme menüsü"
      >
        <SidebarContent
          {...sharedProps}
          showCloseButton
          onClose={onMobileClose}
        />
      </dialog>
    </>
  );
}
