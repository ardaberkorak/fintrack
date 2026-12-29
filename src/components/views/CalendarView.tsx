import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Repeat,
  ArrowUpRight,
  ArrowDownRight,
  CalendarDays,
} from 'lucide-react';
import { useDisplayPreferences } from '../../context/DisplayPreferencesContext';
import type { Subscription, Transaction } from '../../types/finance';
import { CATEGORY_BG_CLASSES } from '../../types/finance';
import { formatDateTR, formatMonthYearTR, toISODate } from '../../utils/formatters';

interface CalendarViewProps {
  transactions: Transaction[];
  subscriptions: Subscription[];
  onAddTransactionOnDate: (isoDate: string) => void;
}

const WEEKDAYS_TR = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export function CalendarView({
  transactions,
  subscriptions,
  onAddTransactionOnDate,
}: CalendarViewProps) {
  const { formatMoney, formatCompactMoney } = useDisplayPreferences();
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedISO, setSelectedISO] = useState(() => toISODate(new Date()));

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // Monday = 0
  const todayISO = toISODate(new Date());

  const activeSubs = useMemo(
    () => subscriptions.filter((s) => s.active),
    [subscriptions]
  );

  const txByDate = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const tx of transactions) {
      const list = map.get(tx.date) ?? [];
      list.push(tx);
      map.set(tx.date, list);
    }
    return map;
  }, [transactions]);

  const subsByDay = useMemo(() => {
    const map = new Map<number, Subscription[]>();
    for (const sub of activeSubs) {
      const safeDay = Math.min(sub.billingDay, daysInMonth);
      const list = map.get(safeDay) ?? [];
      list.push(sub);
      map.set(safeDay, list);
    }
    return map;
  }, [activeSubs, daysInMonth]);

  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const selectedDayTransactions = txByDate.get(selectedISO) ?? [];
  const selectedMatchesViewMonth =
    Number(selectedISO.slice(0, 4)) === year && Number(selectedISO.slice(5, 7)) === month + 1;
  const selectedDayNum = Number(selectedISO.slice(8, 10));
  const selectedDaySubs = selectedMatchesViewMonth ? (subsByDay.get(selectedDayNum) ?? []) : [];

  const goMonth = (delta: number) => {
    const next = new Date(year, month + delta, 1);
    setViewMonth(next);
    setSelectedISO(toISODate(next));
  };

  const goToday = () => {
    const now = new Date();
    setViewMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedISO(toISODate(now));
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-12">
      {/* Calendar Grid */}
      <section className="fin-card animate-reveal rounded-2xl p-3 sm:p-6 xl:col-span-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold tracking-tight text-white">
              {formatMonthYearTR(viewMonth)}
            </h3>
            <p className="text-xs text-slate-400">
              Gelir, gider ve abonelik yenileme günlerini takvim üzerinde inceleyin.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goToday}
              className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
            >
              Bugün
            </button>
            <button
              type="button"
              onClick={() => goMonth(-1)}
              aria-label="Önceki ay"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => goMonth(1)}
              aria-label="Sonraki ay"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="mb-4 flex flex-wrap items-center gap-4 text-[11px] font-medium text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Gelir
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400" />
            Gider
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-sky-400" />
            Abonelik Yenileme
          </span>
        </div>

        {/* Weekday Headers */}
        <div className="mb-2 grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
          {WEEKDAYS_TR.map((wd) => (
            <div key={wd} className="py-1">
              {wd}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="min-h-[46px] rounded-xl sm:min-h-[82px]" />;
            }

            const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayTxs = txByDate.get(iso) ?? [];
            const daySubs = subsByDay.get(day) ?? [];
            const dayIncome = dayTxs
              .filter((t) => t.type === 'income')
              .reduce((sum, t) => sum + t.amount, 0);
            const dayExpense = dayTxs
              .filter((t) => t.type === 'expense')
              .reduce((sum, t) => sum + t.amount, 0);

            const isToday = iso === todayISO;
            const isSelected = iso === selectedISO;

            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelectedISO(iso)}
                className={`group flex min-h-[48px] flex-col items-start justify-between rounded-xl border p-1.5 text-left transition-all sm:min-h-[84px] sm:p-2 ${
                  isSelected
                    ? 'border-emerald-500/70 bg-emerald-500/12 ring-1 ring-emerald-500/40'
                    : isToday
                      ? 'border-sky-500/50 bg-sky-500/8'
                      : 'border-slate-800/80 bg-slate-950/45 hover:border-slate-700 hover:bg-slate-900/70'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span
                    className={`font-mono text-xs font-bold tabular-nums ${
                      isSelected
                        ? 'text-emerald-300'
                        : isToday
                          ? 'text-sky-300'
                          : 'text-slate-300'
                    }`}
                  >
                    {day}
                  </span>

                  <div className="flex items-center gap-0.5">
                    {dayIncome > 0 && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
                    {dayExpense > 0 && <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />}
                    {daySubs.length > 0 && <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />}
                  </div>
                </div>

                {/* Desktop previews */}
                <div className="mt-1 hidden w-full space-y-0.5 sm:block">
                  {dayIncome > 0 && (
                    <span className="block truncate rounded bg-emerald-500/15 px-1 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 tabular-nums">
                      +{formatCompactMoney(dayIncome)}
                    </span>
                  )}
                  {dayExpense > 0 && (
                    <span className="block truncate rounded bg-rose-500/15 px-1 py-0.5 font-mono text-[10px] font-semibold text-rose-300 tabular-nums">
                      -{formatCompactMoney(dayExpense)}
                    </span>
                  )}
                  {daySubs.length > 0 && (
                    <span className="block truncate rounded bg-sky-500/15 px-1 py-0.5 text-[10px] font-medium text-sky-300">
                      {daySubs.length} abonelik
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Day Panel */}
      <aside className="fin-card animate-reveal reveal-delay-2 flex flex-col justify-between rounded-2xl p-5 sm:p-6 xl:col-span-4">
        <div>
          <div className="flex items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/12 text-emerald-400">
                <CalendarDays className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">{formatDateTR(selectedISO)}</h4>
                <p className="text-xs text-slate-400">
                  {selectedDayTransactions.length} işlem · {selectedDaySubs.length} abonelik
                </p>
              </div>
            </div>
          </div>

          {/* Scheduled subscriptions */}
          {selectedDaySubs.length > 0 && (
            <div className="mt-4">
              <h5 className="mb-2 text-[11px] font-semibold tracking-wider text-sky-400 uppercase">
                Abonelik Yenilemeleri
              </h5>
              <ul className="space-y-2">
                {selectedDaySubs.map((sub) => (
                  <li
                    key={sub.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-sky-500/25 bg-sky-500/10 px-3 py-2.5 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Repeat className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-white">{sub.name}</span>
                        <span className="text-[11px] text-sky-200/75">
                          {sub.cycle === 'monthly' ? 'Aylık' : 'Yıllık'} yenileme
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 font-mono font-bold text-sky-200 tabular-nums">
                      {formatMoney(sub.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Day transactions */}
          <div className="mt-5">
            <h5 className="mb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Günlük İşlemler
            </h5>
            {selectedDayTransactions.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-800 px-4 py-6 text-center text-xs text-slate-500">
                Bu tarihte kayıtlı gelir veya gider bulunmuyor.
              </p>
            ) : (
              <ul className="space-y-2">
                {selectedDayTransactions.map((tx) => {
                  const isIncome = tx.type === 'income';
                  const badgeCls =
                    CATEGORY_BG_CLASSES[tx.category] ??
                    'bg-slate-500/15 text-slate-300 border-slate-500/25';
                  return (
                    <li
                      key={tx.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-950/55 px-3 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {isIncome ? (
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                        ) : (
                          <ArrowDownRight className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-100">{tx.title}</p>
                          <span className={`mt-0.5 inline-flex rounded border px-1.5 py-0.5 text-[10px] font-medium ${badgeCls}`}>
                            {tx.category}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 font-mono text-xs font-bold tabular-nums ${
                          isIncome ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatMoney(tx.amount)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onAddTransactionOnDate(selectedISO)}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
          Bu Güne İşlem Ekle
        </button>
      </aside>
    </div>
  );
}
