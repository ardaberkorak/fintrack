import { useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Repeat,
  Target,
  Plus,
  Download,
  RotateCcw,
  Wallet,
  X,
} from 'lucide-react';
import type { NavTab } from '../../types/finance';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  transactionCount: number;
  activeSubCount: number;
  budgetAlertCount: number;
  hasExceededBudget: boolean;
  onNewTransaction: () => void;
  onExportCSV: () => void;
  onRequestReset: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
  { id: 'transactions', label: 'İşlemler', icon: ArrowLeftRight },
  { id: 'subscriptions', label: 'Abonelikler', icon: Repeat },
  { id: 'budgets', label: 'Bütçe Hedefleri', icon: Target },
];

function SidebarContent({
  activeTab,
  onSelectTab,
  transactionCount,
  activeSubCount,
  budgetAlertCount,
  hasExceededBudget,
  onNewTransaction,
  onExportCSV,
  onRequestReset,
  showCloseButton,
  onClose,
}: {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  transactionCount: number;
  activeSubCount: number;
  budgetAlertCount: number;
  hasExceededBudget: boolean;
  onNewTransaction: () => void;
  onExportCSV: () => void;
  onRequestReset: () => void;
  showCloseButton?: boolean;
  onClose?: () => void;
}) {
  return (
    <div className="flex h-full flex-col justify-between p-4">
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
            onRequestReset();
          }}
          className="flex w-full items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-amber-500/40 hover:bg-amber-500/10 hover:text-amber-200"
        >
          <RotateCcw className="h-4 w-4 text-amber-400" aria-hidden="true" />
          Örnek Verileri Yükle
        </button>
        <p className="px-2 pt-2 text-[11px] text-slate-500">
          Veriler tarayıcınızda güvenle saklanır (<code className="font-mono text-slate-400">localStorage</code>).
        </p>
      </div>
    </div>
  );
}

export function Sidebar({
  activeTab,
  onSelectTab,
  transactionCount,
  activeSubCount,
  budgetAlertCount,
  hasExceededBudget,
  onNewTransaction,
  onExportCSV,
  onRequestReset,
  mobileOpen,
  onMobileClose,
}: SidebarProps) {
  const drawerRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef(false);

  // Sync mobile drawer open/close with native scroll-snap <dialog>
  useEffect(() => {
    const dialog = drawerRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!dialog || !scroller || !sheet) return;

    const openDrawer = async () => {
      if (dialog.open) return;
      isClosingRef.current = false;
      dialog.showModal();

      if (!CSS.supports('scroll-initial-target', 'nearest')) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r))
        );
      }

      scroller.scrollTo({ left: 0, behavior: 'auto' });
    };

    const closeDrawer = () => {
      if (!dialog.open || isClosingRef.current) return;
      isClosingRef.current = true;
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
    };

    if (mobileOpen) {
      void openDrawer();
    } else {
      closeDrawer();
    }
  }, [mobileOpen]);

  // IntersectionObserver + scroll-driven backdrop fallback
  useEffect(() => {
    const dialog = drawerRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!dialog || !scroller || !sheet) return;

    const visibleThreshold = 1 / Math.max(window.innerWidth, 1);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold && dialog.open) {
          dialog.close();
          isClosingRef.current = false;
          onMobileClose();
        }
      },
      { root: dialog, threshold: [visibleThreshold, 1] }
    );
    observer.observe(sheet);

    const handleScroll = () => {
      const width = sheet.offsetWidth || 1;
      const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
      dialog.style.setProperty('--drawer-backdrop', String(ratio));
    };

    const needsScrollFallback = !CSS.supports('animation-timeline: scroll()');
    if (needsScrollFallback) {
      scroller.addEventListener('scroll', handleScroll, { passive: true });
    }

    const handleCancel = (e: Event) => {
      if (e.cancelable) {
        e.preventDefault();
        onMobileClose();
      }
    };

    const handleDialogClick = (e: MouseEvent) => {
      if (!sheet.contains(e.target as Node)) {
        onMobileClose();
      }
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('click', handleDialogClick);

    return () => {
      observer.disconnect();
      if (needsScrollFallback) {
        scroller.removeEventListener('scroll', handleScroll);
      }
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('click', handleDialogClick);
    };
  }, [onMobileClose]);

  const sharedProps = {
    activeTab,
    onSelectTab,
    transactionCount,
    activeSubCount,
    budgetAlertCount,
    hasExceededBudget,
    onNewTransaction,
    onExportCSV,
    onRequestReset,
  };

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[268px] shrink-0 border-r border-slate-800/80 bg-[#0d1424]/92 backdrop-blur-xl lg:block">
        <SidebarContent {...sharedProps} />
      </aside>

      {/* Mobile swipeable navigation drawer */}
      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        className="Drawer lg:hidden"
        aria-label="Gezinme menüsü"
      >
        <div ref={scrollerRef} className="Drawer-scroller">
          <div ref={sheetRef} className="Drawer-sheet">
            <SidebarContent
              {...sharedProps}
              showCloseButton
              onClose={onMobileClose}
            />
          </div>
        </div>
      </dialog>
    </>
  );
}
