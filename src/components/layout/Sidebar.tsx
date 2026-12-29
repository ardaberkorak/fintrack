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
  RotateCcw,
  Wallet,
  X,
  LogOut,
  Shield,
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
  onRequestReset: () => void;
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
  onRequestReset,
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
  onRequestReset: () => void;
  showCloseButton?: boolean;
  onClose?: () => void;
}) {
  const { currency, setCurrency } = useDisplayPreferences();
  const monthOptions = getLastNMonths(6).reverse();

  return (
    <div className="flex h-full flex-col justify-between p-3.5 lg:p-4">
      <div>
        {/* Brand */}
        <div className="mb-6 flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-950/60">
              <Wallet className="h-5 w-5 text-slate-950" strokeWidth={2.4} aria-hidden="true" />
              <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-[#0d1424] bg-rose-400" />
            </div>
            <div>
              <span className="block text-lg font-extrabold tracking-tight text-white">
                Fin<span className="text-emerald-400">Track</span>
              </span>
              <span className="block text-[11px] font-medium text-slate-400">
                Kişisel Finans & Takip
              </span>
            </div>
          </div>
          {showCloseButton && (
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

        {/* Mobile-only compact Period & Currency strip */}
        {showCloseButton && (
          <div className="mb-4 rounded-xl border border-slate-800/90 bg-slate-950/60 p-2.5">
            <p className="mb-2 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
              Dönem & Para Birimi
            </p>
            <div className="flex items-center gap-2">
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
          </div>
        )}

        {/* Primary CTA */}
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

        {/* Navigation */}
        <nav aria-label="Ana menü" className="space-y-1.5">
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Menü
          </p>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectTab(id);
                  onClose?.();
                }}
                className={`group relative flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                  isActive
                    ? 'bg-emerald-500/12 text-emerald-300 ring-1 ring-emerald-500/25'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 h-5 w-1 rounded-r-full bg-emerald-400" />
                )}
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4.5 w-4.5 transition-colors ${
                      isActive ? 'text-emerald-400' : 'text-slate-500 group-hover:text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </span>

                {id === 'transactions' && (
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
                {id === 'subscriptions' && (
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
                {id === 'savings' && savingsGoalCount > 0 && (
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
                {id === 'debts' && openDebtsCount > 0 && (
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
                    className={`flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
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
      <div className="mt-8 space-y-2 border-t border-slate-800/80 pt-4">
        <p className="px-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
          Veri Yönetimi
        </p>
        <button
          type="button"
          onClick={() => {
            onClose?.();
            onExportCSV();
          }}
          className="flex w-full items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:bg-slate-800 hover:text-white"
        >
          <Download className="h-4 w-4 text-sky-400" aria-hidden="true" />
          CSV Dışa Aktar
        </button>
        <button
          type="button"
          onClick={() => {
            onClose?.();
            onPrintReport();
          }}
          className="flex w-full items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-200"
        >
          <Printer className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          Aylık PDF Raporu
        </button>
        <button
          type="button"
          onClick={() => {
            onClose?.();
            onRequestReset();
          }}
          className="flex w-full items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-amber-500/40 hover:bg-amber-500/10 hover:text-amber-200"
        >
          <RotateCcw className="h-4 w-4 text-amber-400" aria-hidden="true" />
          Örnek Verileri Yükle
        </button>

        {/* Signed-in User Card */}
        <div className="mt-3 rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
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
  onRequestReset,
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
    onRequestReset,
  };

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="no-print sticky top-0 hidden h-screen w-[268px] shrink-0 border-r border-slate-800/80 bg-[#0d1424]/92 backdrop-blur-xl lg:block">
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
