import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Pencil,
  Check,
  X,
  OctagonAlert,
} from 'lucide-react';
import { useDisplayPreferences } from '../../context/DisplayPreferencesContext';
import type { BudgetStatusItem } from '../../hooks/useFinanceStore';
import type { ExpenseCategory } from '../../types/finance';

interface BudgetsViewProps {
  budgetStatuses: BudgetStatusItem[];
  totalBudgetLimit: number;
  totalBudgetSpent: number;
  exceededBudgetCount: number;
  warningBudgetCount: number;
  onUpdateLimit: (category: ExpenseCategory, limit: number) => void;
}

export function BudgetsView({
  budgetStatuses,
  totalBudgetLimit,
  totalBudgetSpent,
  exceededBudgetCount,
  warningBudgetCount,
  onUpdateLimit,
}: BudgetsViewProps) {
  const { formatMoney } = useDisplayPreferences();
  const [editingCategory, setEditingCategory] = useState<ExpenseCategory | null>(null);
  const [draftLimit, setDraftLimit] = useState('');

  const overallPct = totalBudgetLimit > 0 ? (totalBudgetSpent / totalBudgetLimit) * 100 : 0;
  const overallBarColor =
    overallPct >= 100 ? 'bg-rose-500' : overallPct >= 80 ? 'bg-amber-400' : 'bg-emerald-500';

  const startEdit = (item: BudgetStatusItem) => {
    setEditingCategory(item.category);
    setDraftLimit(String(item.limit));
  };

  const commitEdit = (category: ExpenseCategory) => {
    const val = Number(draftLimit.replace(',', '.'));
    if (Number.isFinite(val) && val > 0) {
      onUpdateLimit(category, Number(val.toFixed(2)));
    }
    setEditingCategory(null);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Overall Summary Card */}
      <section className="fin-card animate-reveal rounded-2xl p-3.5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Toplam Aylık Bütçe Durumu</h3>
            <p className="mt-1 text-xs text-slate-400">
              Tüm gider kategorileri için belirlenen limitlerin toplam kullanımı (%80 sarı, %100 kırmızı uyarı)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {exceededBudgetCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300">
                <OctagonAlert className="h-3.5 w-3.5" aria-hidden="true" />
                {exceededBudgetCount} limit aşıldı
              </span>
            )}
            {warningBudgetCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                {warningBudgetCount} uyarı (%80+)
              </span>
            )}
            {exceededBudgetCount === 0 && warningBudgetCount === 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Tüm kategoriler güvende
              </span>
            )}
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-mono text-2xl font-bold text-white tabular-nums">
              {formatMoney(totalBudgetSpent)}{' '}
              <span className="text-sm font-medium text-slate-400">
                / {formatMoney(totalBudgetLimit)}
              </span>
            </span>
            <span
              className={`font-mono text-sm font-bold tabular-nums ${
                overallPct >= 100
                  ? 'text-rose-400'
                  : overallPct >= 80
                    ? 'text-amber-400'
                    : 'text-emerald-400'
              }`}
            >
              %{overallPct.toFixed(1)} kullanıldı
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800/90">
            <div
              className={`h-full rounded-full transition-all duration-500 ${overallBarColor}`}
              style={{ width: `${Math.min(100, overallPct)}%` }}
            />
          </div>
        </div>
      </section>

      {/* Category Budget Cards */}
      <section className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
        {budgetStatuses.map((item, idx) => {
          const isEditing = editingCategory === item.category;
          const isExceeded = item.status === 'exceeded';
          const isWarning = item.status === 'warning';

          const borderAccent = isExceeded
            ? '!border-rose-500/40'
            : isWarning
              ? '!border-amber-500/35'
              : '';

          const barColor = isExceeded
            ? 'bg-gradient-to-r from-rose-500 to-rose-400'
            : isWarning
              ? 'bg-gradient-to-r from-amber-500 to-amber-300'
              : 'bg-gradient-to-r from-emerald-500 to-emerald-300';

          return (
            <article
              key={item.category}
              className={`fin-card fin-card-interactive animate-reveal flex flex-col justify-between rounded-2xl p-4 sm:p-5 ${borderAccent}`}
              style={{ animationDelay: `${idx * 45}ms` }}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <h3 className="text-base font-bold text-white">{item.category}</h3>
                  </div>

                  {isExceeded ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-bold text-rose-300">
                      <OctagonAlert className="h-3 w-3" aria-hidden="true" />
                      Limit Aşıldı
                    </span>
                  ) : isWarning ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      %80 Eşiği Aşıldı
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Güvende
                    </span>
                  )}
                </div>

                {/* Amounts */}
                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <div>
                    <span className="block text-[11px] text-slate-400">Bu ay harcanan</span>
                    <span className="font-mono text-xl font-bold text-white tabular-nums">
                      {formatMoney(item.spent)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[11px] text-slate-400">Aylık Limit</span>
                    {isEditing ? (
                      <div className="mt-0.5 flex items-center gap-1">
                        <input
                          type="number"
                          min="1"
                          step="1"
                          autoFocus
                          value={draftLimit}
                          onChange={(e) => setDraftLimit(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit(item.category);
                            if (e.key === 'Escape') setEditingCategory(null);
                          }}
                          aria-label={`${item.category} yeni limiti`}
                          className="w-24 rounded-lg border border-emerald-500/60 bg-slate-950 px-2 py-1 text-right font-mono text-sm text-white tabular-nums outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => commitEdit(item.category)}
                          aria-label="Limiti kaydet"
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategory(null)}
                          aria-label="Düzenlemeyi iptal et"
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <span className="font-mono text-sm font-semibold text-slate-300 tabular-nums">
                        {formatMoney(item.limit)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${Math.min(100, item.percentage)}%` }}
                    />
                    {/* 80% threshold marker */}
                    <span
                      className="pointer-events-none absolute top-0 bottom-0 left-[80%] w-px bg-slate-300/40"
                      title="%80 uyarı eşiği"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        isExceeded
                          ? 'text-rose-400'
                          : isWarning
                            ? 'text-amber-300'
                            : 'text-emerald-400'
                      }`}
                    >
                      %{Math.round(item.percentage)}
                    </span>
                    <span
                      className={`font-mono tabular-nums ${
                        isExceeded ? 'text-rose-300' : 'text-slate-400'
                      }`}
                    >
                      {isExceeded
                        ? `${formatMoney(Math.abs(item.remaining))} aşıldı`
                        : `${formatMoney(item.remaining)} kaldı`}
                    </span>
                  </div>
                </div>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700/70 bg-slate-900/60 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-200"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Limiti Düzenle
                </button>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
