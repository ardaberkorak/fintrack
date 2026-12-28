import { Menu, Plus, CalendarDays } from 'lucide-react';
import type { NavTab } from '../../types/finance';
import { formatMonthYearTR } from '../../utils/formatters';

interface HeaderProps {
  activeTab: NavTab;
  mobileMenuOpen: boolean;
  onOpenMobileMenu: () => void;
  onNewTransaction: () => void;
}

const TAB_META: Record<NavTab, { title: string; subtitle: string }> = {
  overview: {
    title: 'Genel Bakış',
    subtitle: 'Finansal özet, aylık karşılaştırma ve harcama dağılımı',
  },
  transactions: {
    title: 'İşlemler',
    subtitle: 'Gelir ve gider kayıtlarınızı yönetin, arayın ve filtreleyin',
  },
  subscriptions: {
    title: 'Abonelikler',
    subtitle: 'Düzenli ödemelerinizi ve yenileme tarihlerini takip edin',
  },
  budgets: {
    title: 'Bütçe Hedefleri',
    subtitle: 'Kategori bazlı aylık harcama limitleri ve uyarı durumları',
  },
};

export function Header({
  activeTab,
  mobileMenuOpen,
  onOpenMobileMenu,
  onNewTransaction,
}: HeaderProps) {
  const meta = TAB_META[activeTab];
  const monthLabel = formatMonthYearTR(new Date());

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-800/70 bg-[#090e1a]/80 px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Menüyü aç"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 text-slate-300 transition-colors hover:border-slate-700 hover:text-white lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <h2 className="truncate text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            {meta.title}
          </h2>
          <p className="hidden truncate text-xs text-slate-400 sm:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
        <div className="hidden items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-300 sm:flex">
          <CalendarDays className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          <span>{monthLabel}</span>
        </div>

        <button
          type="button"
          onClick={onNewTransaction}
          className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-950/40 transition-all hover:bg-emerald-400 active:scale-[0.98] sm:hidden"
        >
          <Plus className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
          Ekle
        </button>
      </div>
    </header>
  );
}
