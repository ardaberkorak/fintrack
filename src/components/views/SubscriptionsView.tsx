import { useMemo, useState } from 'react';
import {
  Plus,
  Repeat,
  CalendarClock,
  Wallet,
  Pencil,
  Trash2,
  Ban,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import { useDisplayPreferences } from '../../context/DisplayPreferencesContext';
import type { Subscription } from '../../types/finance';
import {
  formatCountdownLabel,
  getDaysUntilBillingDay,
  getMonthlyEquivalent,
} from '../../utils/formatters';

interface SubscriptionsViewProps {
  subscriptions: Subscription[];
  monthlySubscriptionCost: number;
  yearlySubscriptionCost: number;
  activeSubscriptionsCount: number;
  paidSubscriptionIdsThisMonth: Set<string>;
  nextSubscription: (Subscription & { daysRemaining: number; nextDateLabel: string }) | null;
  onAdd: () => void;
  onEdit: (sub: Subscription) => void;
  onToggleActive: (sub: Subscription) => void;
  onLogPayment: (sub: Subscription) => void;
  onDelete: (sub: Subscription) => void;
}

export function SubscriptionsView({
  subscriptions,
  monthlySubscriptionCost,
  yearlySubscriptionCost,
  activeSubscriptionsCount,
  paidSubscriptionIdsThisMonth,
  nextSubscription,
  onAdd,
  onEdit,
  onToggleActive,
  onLogPayment,
  onDelete,
}: SubscriptionsViewProps) {
  const { formatMoney } = useDisplayPreferences();
  const [filter, setFilter] = useState<'all' | 'active' | 'cancelled'>('all');

  const filteredSubscriptions = useMemo(() => {
    return subscriptions
      .filter((s) => {
        if (filter === 'active') return s.active;
        if (filter === 'cancelled') return !s.active;
        return true;
      })
      .map((s) => ({ ...s, ...getDaysUntilBillingDay(s.billingDay) }))
      .sort((a, b) => {
        if (a.active !== b.active) return a.active ? -1 : 1;
        return a.daysRemaining - b.daysRemaining;
      });
  }, [subscriptions, filter]);

  const cancelledCount = subscriptions.length - activeSubscriptionsCount;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top 3 KPI cards */}
      <section className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3">
        <article className="fin-card animate-reveal reveal-delay-1 relative overflow-hidden rounded-2xl p-3.5 sm:p-5">
          <div className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-sky-500/12 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Aylık Abonelik Maliyeti
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/25 bg-sky-500/12 text-sky-400">
              <Repeat className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-white tabular-nums">
            {formatMoney(monthlySubscriptionCost)}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Yıllık planlar aylık ortalamaya dahil edildi.
          </p>
        </article>

        <article className="fin-card animate-reveal reveal-delay-2 relative overflow-hidden rounded-2xl p-3.5 sm:p-5">
          <div className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-violet-500/12 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Yıllık Projeksiyon
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/25 bg-violet-500/12 text-violet-400">
              <Wallet className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-white tabular-nums">
            {formatMoney(yearlySubscriptionCost)}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {activeSubscriptionsCount} aktif abonelik için tahmini yıllık toplam.
          </p>
        </article>

        <article className="fin-card animate-reveal reveal-delay-3 relative col-span-2 overflow-hidden rounded-2xl p-3.5 sm:p-5 md:col-span-1">
          <div className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-emerald-500/12 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Sıradaki Yenileme
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/12 text-emerald-400">
              <CalendarClock className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          {nextSubscription ? (
            <>
              <p className="mt-3 truncate text-xl font-bold text-white">
                {nextSubscription.name}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                  {nextSubscription.nextDateLabel}
                </span>{' '}
                · {formatCountdownLabel(nextSubscription.daysRemaining)} (
                <span className="font-mono tabular-nums">
                  {formatMoney(nextSubscription.amount)}
                </span>
                )
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm text-slate-400">Aktif yenileme bulunmuyor.</p>
          )}
        </article>
      </section>

      {/* Filter bar + Add button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Abonelik filtresi"
          className="flex rounded-xl border border-slate-700/70 bg-slate-950/70 p-1"
        >
          {(
            [
              { id: 'all', label: `Tümü (${subscriptions.length})` },
              { id: 'active', label: `Aktif (${activeSubscriptionsCount})` },
              { id: 'cancelled', label: `İptal (${cancelledCount})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filter === item.id
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onAdd}
          className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-950/40 transition-all hover:bg-emerald-400 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
          Yeni Abonelik
        </button>
      </div>

      {/* Cards Grid */}
      {filteredSubscriptions.length === 0 ? (
        <div className="fin-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
          <Repeat className="mb-3 h-10 w-10 text-slate-600" aria-hidden="true" />
          <p className="text-sm font-semibold text-slate-200">
            Bu filtrede abonelik kaydı yok
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Düzenli dijital servislerinizi ekleyerek aylık maliyeti takip edin.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredSubscriptions.map((sub) => {
            const monthlyEq = getMonthlyEquivalent(sub.amount, sub.cycle);
            const isUrgent = sub.active && sub.daysRemaining <= 3;
            const alreadyPaid = paidSubscriptionIdsThisMonth.has(sub.id);

            return (
              <article
                key={sub.id}
                className={`fin-card fin-card-interactive animate-reveal flex flex-col justify-between rounded-2xl p-5 ${
                  !sub.active ? 'opacity-65' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-extrabold text-white shadow-lg"
                        style={{
                          background: `linear-gradient(135deg, ${sub.color}, ${sub.color}aa)`,
                        }}
                      >
                        {sub.name.slice(0, 1).toLocaleUpperCase('tr-TR')}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-white">{sub.name}</h3>
                        <p className="truncate text-xs text-slate-400">{sub.category}</p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        sub.active
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-slate-700/70 text-slate-300'
                      }`}
                    >
                      {sub.active ? 'Aktif' : 'İptal'}
                    </span>
                  </div>

                  <div className="mt-5 flex items-baseline justify-between gap-2">
                    <div>
                      <span className="font-mono text-2xl font-bold text-white tabular-nums">
                        {formatMoney(sub.amount)}
                      </span>
                      <span className="ml-1.5 text-xs text-slate-400">
                        / {sub.cycle === 'monthly' ? 'ay' : 'yıl'}
                      </span>
                    </div>
                    <span className="rounded-md border border-slate-700/70 bg-slate-900/70 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                      {sub.cycle === 'monthly' ? 'Aylık Plan' : 'Yıllık Plan'}
                    </span>
                  </div>

                  {sub.cycle === 'yearly' && (
                    <p className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                      Aylık karşılığı: {formatMoney(monthlyEq)}/ay
                    </p>
                  )}

                  <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/50 px-3 py-2 text-xs">
                    <span className="text-slate-400">
                      Yenileme: <strong className="text-slate-200">Her ayın {sub.billingDay}&apos;i</strong>
                    </span>
                    {sub.active ? (
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                          isUrgent
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-sky-500/15 text-sky-300'
                        }`}
                      >
                        {formatCountdownLabel(sub.daysRemaining)}
                      </span>
                    ) : (
                      <span className="text-slate-500">Durduruldu</span>
                    )}
                  </div>
                </div>

                {/* Card actions */}
                <div className="mt-4 space-y-2 border-t border-slate-800/70 pt-3.5">
                  {sub.active && (
                    <button
                      type="button"
                      onClick={() => onLogPayment(sub)}
                      className={`flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        alreadyPaid
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                          : 'border-sky-500/35 bg-sky-500/12 text-sky-200 hover:bg-sky-500/22'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {alreadyPaid ? 'Bu Ay İşlendi (Tekrar Ekle)' : 'Ödendi İşle (Gider Ekle)'}
                    </button>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleActive(sub)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        sub.active
                          ? 'border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                          : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                      }`}
                    >
                      {sub.active ? (
                        <>
                          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                          İptal Et
                        </>
                      ) : (
                        <>
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Yeniden Aktif Et
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onEdit(sub)}
                      aria-label={`${sub.name} aboneliğini düzenle`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-300 transition-colors hover:border-sky-500/40 hover:text-sky-300"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(sub)}
                      aria-label={`${sub.name} aboneliğini sil`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-300 transition-colors hover:border-rose-500/40 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
