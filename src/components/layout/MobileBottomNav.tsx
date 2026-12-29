import { LayoutDashboard, ArrowLeftRight, Plus, Target, Grid2x2 } from 'lucide-react';
import type { NavTab } from '../../types/finance';

interface MobileBottomNavProps {
  activeTab: NavTab;
  budgetAlertCount: number;
  hasExceededBudget: boolean;
  onSelectTab: (tab: NavTab) => void;
  onNewTransaction: () => void;
  onOpenMore: () => void;
}

export function MobileBottomNav({
  activeTab,
  budgetAlertCount,
  hasExceededBudget,
  onSelectTab,
  onNewTransaction,
  onOpenMore,
}: MobileBottomNavProps) {
  const isMoreActive =
    activeTab === 'subscriptions' ||
    activeTab === 'savings' ||
    activeTab === 'debts' ||
    activeTab === 'calendar' ||
    activeTab === 'simulator';

  const navBtnCls = (active: boolean) =>
    `relative flex flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] font-semibold transition-colors ${
      active ? 'text-emerald-400' : 'text-slate-400 active:text-slate-200'
    }`;

  return (
    <nav
      aria-label="Mobil alt menü"
      className="no-print fixed inset-x-0 bottom-0 z-25 grid grid-cols-5 items-end border-t border-slate-800/90 bg-[#0b1222]/94 px-1 pt-1 pb-[max(0.45rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"
    >
      <button
        type="button"
        onClick={() => onSelectTab('overview')}
        aria-current={activeTab === 'overview' ? 'page' : undefined}
        className={navBtnCls(activeTab === 'overview')}
      >
        <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
        <span>Özet</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('transactions')}
        aria-current={activeTab === 'transactions' ? 'page' : undefined}
        className={navBtnCls(activeTab === 'transactions')}
      >
        <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
        <span>İşlemler</span>
      </button>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={onNewTransaction}
          aria-label="Yeni işlem ekle"
          className="-mt-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 shadow-lg shadow-emerald-950/80 ring-4 ring-[#090e1a] transition-transform active:scale-95"
        >
          <Plus className="h-6 w-6" strokeWidth={2.7} aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => onSelectTab('budgets')}
        aria-current={activeTab === 'budgets' ? 'page' : undefined}
        className={navBtnCls(activeTab === 'budgets')}
      >
        <span className="relative">
          <Target className="h-5 w-5" aria-hidden="true" />
          {budgetAlertCount > 0 && (
            <span
              className={`absolute -top-0.5 -right-1 h-2 w-2 rounded-full ring-2 ring-[#0b1222] ${
                hasExceededBudget ? 'bg-rose-400' : 'bg-amber-400'
              }`}
            />
          )}
        </span>
        <span>Bütçe</span>
      </button>

      <button
        type="button"
        onClick={onOpenMore}
        aria-label="Diğer sayfalar menüsü"
        className={navBtnCls(isMoreActive)}
      >
        <Grid2x2 className="h-5 w-5" aria-hidden="true" />
        <span>Diğer</span>
      </button>
    </nav>
  );
}
