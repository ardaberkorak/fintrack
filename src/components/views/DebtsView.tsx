import { useMemo, useState } from 'react';
import {
  Plus,
  Handshake,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  RotateCcw,
  Pencil,
  Trash2,
  Scale,
} from 'lucide-react';
import { useDisplayPreferences } from '../../context/DisplayPreferencesContext';
import type { DebtItem } from '../../types/finance';
import { formatDateTR } from '../../utils/formatters';

interface DebtsViewProps {
  debts: DebtItem[];
  totalOwedToMe: number;
  totalIOwe: number;
  onAdd: () => void;
  onEdit: (debt: DebtItem) => void;
  onSettle: (debt: DebtItem, alsoLogTransaction: boolean) => void;
  onReopen: (debt: DebtItem) => void;
  onDelete: (debt: DebtItem) => void;
}

export function DebtsView({
  debts,
  totalOwedToMe,
  totalIOwe,
  onAdd,
  onEdit,
  onSettle,
  onReopen,
  onDelete,
}: DebtsViewProps) {
  const { formatMoney } = useDisplayPreferences();
  const [filter, setFilter] = useState<'open' | 'owed_to_me' | 'i_owe' | 'settled'>('open');

  const net = totalOwedToMe - totalIOwe;

  const filtered = useMemo(() => {
    return debts.filter((d) => {
      if (filter === 'open') return !d.settled;
      if (filter === 'owed_to_me') return !d.settled && d.direction === 'owed_to_me';
      if (filter === 'i_owe') return !d.settled && d.direction === 'i_owe';
      return d.settled;
    });
  }, [debts, filter]);

  const counts = {
    open: debts.filter((d) => !d.settled).length,
    owed_to_me: debts.filter((d) => !d.settled && d.direction === 'owed_to_me').length,
    i_owe: debts.filter((d) => !d.settled && d.direction === 'i_owe').length,
    settled: debts.filter((d) => d.settled).length,
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* KPI Cards */}
      <section className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3">
        <article className="fin-card animate-reveal reveal-delay-1 relative overflow-hidden rounded-2xl p-3.5 sm:p-5">
          <div className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-emerald-500/12 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Toplam Alacağım
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/12 text-emerald-400">
              <ArrowDownLeft className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-emerald-300 tabular-nums">
            {formatMoney(totalOwedToMe)}
          </p>
          <p className="mt-2 text-xs text-slate-400">{counts.owed_to_me} açık alacak</p>
        </article>

        <article className="fin-card animate-reveal reveal-delay-2 relative overflow-hidden rounded-2xl p-3.5 sm:p-5">
          <div className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-rose-500/12 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Toplam Borcum
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/12 text-rose-400">
              <ArrowUpRight className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-rose-300 tabular-nums">
            {formatMoney(totalIOwe)}
          </p>
          <p className="mt-2 text-xs text-slate-400">{counts.i_owe} açık borç</p>
        </article>

        <article className="fin-card animate-reveal reveal-delay-3 relative col-span-2 overflow-hidden rounded-2xl p-3.5 sm:p-5 md:col-span-1">
          <div className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-sky-500/12 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Net Hesap Durumu
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/25 bg-sky-500/12 text-sky-400">
              <Scale className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          <p
            className={`mt-3 font-mono text-2xl font-bold tabular-nums ${
              net >= 0 ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {net >= 0 ? '+' : ''}
            {formatMoney(net)}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {net >= 0 ? 'Alacaklı konumdasın' : 'Ödeme bakiyen bulunuyor'}
          </p>
        </article>
      </section>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Borç ve alacak filtresi"
          className="flex flex-wrap rounded-xl border border-slate-700/70 bg-slate-950/70 p-1"
        >
          {(
            [
              { id: 'open', label: `Açık (${counts.open})` },
              { id: 'owed_to_me', label: `Alacak (${counts.owed_to_me})` },
              { id: 'i_owe', label: `Borç (${counts.i_owe})` },
              { id: 'settled', label: `Kapanan (${counts.settled})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onAdd}
          className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-950/40 transition-all hover:bg-emerald-400 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
          Yeni Kayıt
        </button>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="fin-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
          <Handshake className="mb-3 h-10 w-10 text-slate-600" aria-hidden="true" />
          <p className="text-sm font-semibold text-slate-200">Bu görünümde kayıt yok</p>
          <p className="mt-1 text-xs text-slate-400">
            Arkadaşlarınla bölüştüğün harcamaları buradan takip edebilirsin.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((debt) => {
            const isOwed = debt.direction === 'owed_to_me';
            const initials = debt.personName
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toLocaleUpperCase('tr-TR');

            return (
              <article
                key={debt.id}
                className={`fin-card fin-card-interactive animate-reveal flex flex-col justify-between rounded-2xl p-5 ${
                  debt.settled ? 'opacity-65' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
                          isOwed
                            ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/30'
                        }`}
                      >
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-white">
                          {debt.personName}
                        </h3>
                        <p className="truncate text-xs text-slate-400">{debt.description}</p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        debt.settled
                          ? 'bg-slate-700/70 text-slate-300'
                          : isOwed
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {debt.settled ? 'Kapandı' : isOwed ? 'Alacak' : 'Borç'}
                    </span>
                  </div>

                  <div className="mt-5 flex items-baseline justify-between gap-2">
                    <span
                      className={`font-mono text-2xl font-bold tabular-nums ${
                        isOwed ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {isOwed ? '+' : '-'}
                      {formatMoney(debt.amount)}
                    </span>
                    {debt.dueDate && (
                      <span className="text-[11px] text-slate-400">
                        Vade: <strong className="text-slate-200">{formatDateTR(debt.dueDate)}</strong>
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 space-y-2 border-t border-slate-800/70 pt-3.5">
                  {!debt.settled ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onSettle(debt, true)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {isOwed ? 'Tahsil Edildi (+Gelir İşle)' : 'Ödendi (+Gider İşle)'}
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSettle(debt, false)}
                          className="flex-1 rounded-lg border border-slate-700/70 bg-slate-900/70 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                        >
                          Sadece Kapat
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(debt)}
                          aria-label={`${debt.personName} kaydını düzenle`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-300 hover:border-sky-500/40 hover:text-sky-300"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(debt)}
                          aria-label={`${debt.personName} kaydını sil`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-300 hover:border-rose-500/40 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onReopen(debt)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Yeniden Aç
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(debt)}
                        aria-label={`${debt.personName} kaydını sil`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-300 hover:border-rose-500/40 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
