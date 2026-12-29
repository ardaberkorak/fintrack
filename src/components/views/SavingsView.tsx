import { useState } from 'react';
import {
  Plus,
  PiggyBank,
  Target,
  CheckCircle2,
  TrendingUp,
  Pencil,
  Trash2,
  Laptop,
  Shield,
  Plane,
  GraduationCap,
  Bike,
  Sparkles,
  CalendarDays,
} from 'lucide-react';
import { useDisplayPreferences } from '../../context/DisplayPreferencesContext';
import type { SavingsGoal, SavingsGoalIcon } from '../../types/finance';
import { formatDateTR } from '../../utils/formatters';

interface SavingsViewProps {
  goals: SavingsGoal[];
  totalSaved: number;
  totalTarget: number;
  completedCount: number;
  onAdd: () => void;
  onEdit: (goal: SavingsGoal) => void;
  onContribute: (goal: SavingsGoal, amount: number) => void;
  onDelete: (goal: SavingsGoal) => void;
}

const GOAL_ICONS: Record<SavingsGoalIcon, typeof Sparkles> = {
  laptop: Laptop,
  shield: Shield,
  plane: Plane,
  graduation: GraduationCap,
  bike: Bike,
  sparkles: Sparkles,
};

function getDeadlineMeta(deadline?: string) {
  if (!deadline) return null;
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = deadline.split('-').map(Number);
  if (!y || !m || !d) return null;
  const target = new Date(y, m - 1, d);
  const diffDays = Math.ceil((target.getTime() - startToday.getTime()) / (1000 * 60 * 60 * 24));
  const monthsRemaining = Math.max(1, Math.ceil(diffDays / 30));
  return { diffDays, monthsRemaining };
}

export function SavingsView({
  goals,
  totalSaved,
  totalTarget,
  completedCount,
  onAdd,
  onEdit,
  onContribute,
  onDelete,
}: SavingsViewProps) {
  const { formatMoney } = useDisplayPreferences();
  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>({});

  const overallPct = totalTarget > 0 ? Math.min(100, (totalSaved / totalTarget) * 100) : 0;

  const handleCustomAdd = (goal: SavingsGoal) => {
    const raw = (customAmounts[goal.id] ?? '').replace(',', '.');
    const amount = Number(raw);
    if (!Number.isFinite(amount) || amount <= 0) return;
    onContribute(goal, amount);
    setCustomAmounts((prev) => ({ ...prev, [goal.id]: '' }));
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* KPI Cards */}
      <section className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">
        <article className="fin-card animate-reveal reveal-delay-1 relative overflow-hidden rounded-2xl p-3.5 sm:p-5">
          <div className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-emerald-500/12 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Toplam Birikim
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/12 text-emerald-400">
              <PiggyBank className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-emerald-300 tabular-nums">
            {formatMoney(totalSaved)}
          </p>
          <p className="mt-2 text-xs text-slate-400">{goals.length} aktif kumbara</p>
        </article>

        <article className="fin-card animate-reveal reveal-delay-2 relative overflow-hidden rounded-2xl p-3.5 sm:p-5">
          <div className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-sky-500/12 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Toplam Hedef
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/25 bg-sky-500/12 text-sky-400">
              <Target className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-white tabular-nums">
            {formatMoney(totalTarget)}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Kalan: <span className="font-mono text-slate-300 tabular-nums">{formatMoney(Math.max(0, totalTarget - totalSaved))}</span>
          </p>
        </article>

        <article className="fin-card animate-reveal reveal-delay-3 relative overflow-hidden rounded-2xl p-3.5 sm:p-5">
          <div className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-violet-500/12 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Genel İlerleme
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/25 bg-violet-500/12 text-violet-400">
              <TrendingUp className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-white tabular-nums">
            %{overallPct.toFixed(1)}
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-all duration-500"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </article>

        <article className="fin-card animate-reveal reveal-delay-4 relative overflow-hidden rounded-2xl p-3.5 sm:p-5">
          <div className="pointer-events-none absolute -top-8 -right-8 h-24 w-24 rounded-full bg-amber-500/12 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Tamamlanan Hedef
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/25 bg-amber-500/12 text-amber-400">
              <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-white tabular-nums">
            {completedCount}
            <span className="ml-1 font-sans text-sm font-medium text-slate-400">
              / {goals.length}
            </span>
          </p>
          <p className="mt-2 text-xs text-slate-400">
            {completedCount > 0 ? 'Harika ilerleme!' : 'İlk hedefini tamamla'}
          </p>
        </article>
      </section>

      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white">Kumbara & Hedef Kartları</h3>
          <p className="text-xs text-slate-400">
            Tek tıkla para ekleyin, hedef tarihine göre aylık önerilen birikimi görün.
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-950/40 transition-all hover:bg-emerald-400 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" strokeWidth={2.6} aria-hidden="true" />
          Yeni Hedef
        </button>
      </div>

      {/* Cards Grid */}
      {goals.length === 0 ? (
        <div className="fin-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
          <PiggyBank className="mb-3 h-10 w-10 text-slate-600" aria-hidden="true" />
          <p className="text-sm font-semibold text-slate-200">Henüz tasarruf hedefi eklemedin</p>
          <p className="mt-1 text-xs text-slate-400">
            Yeni bir kumbara oluşturup birikimlerini adım adım takip edebilirsin.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {goals.map((goal, idx) => {
            const Icon = GOAL_ICONS[goal.icon] ?? Sparkles;
            const pct = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
            const completed = goal.currentAmount >= goal.targetAmount;
            const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
            const dl = getDeadlineMeta(goal.deadline);
            const monthlyNeeded =
              !completed && dl && dl.diffDays > 0 ? remaining / dl.monthsRemaining : null;

            return (
              <article
                key={goal.id}
                className={`fin-card fin-card-interactive animate-reveal flex flex-col justify-between rounded-2xl p-5 sm:p-6 ${
                  completed ? '!border-emerald-500/40' : ''
                }`}
                style={{ animationDelay: `${idx * 45}ms` }}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg"
                        style={{
                          background: `linear-gradient(135deg, ${goal.color}, ${goal.color}aa)`,
                        }}
                      >
                        <Icon className="h-5.5 w-5.5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-white">{goal.title}</h3>
                        {goal.deadline ? (
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                            <CalendarDays className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                            <span>{formatDateTR(goal.deadline)}</span>
                            {!completed && dl && (
                              <span
                                className={`font-medium ${
                                  dl.diffDays < 0
                                    ? 'text-rose-400'
                                    : dl.diffDays <= 30
                                      ? 'text-amber-300'
                                      : 'text-slate-300'
                                }`}
                              >
                                · {dl.diffDays < 0 ? 'Süre doldu' : `${dl.diffDays} gün kaldı`}
                              </span>
                            )}
                          </p>
                        ) : (
                          <p className="mt-0.5 text-xs text-slate-500">Tarih sınırı yok</p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {completed && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Tamamlandı
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onEdit(goal)}
                        aria-label={`${goal.title} hedefini düzenle`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-300 transition-colors hover:border-sky-500/40 hover:text-sky-300"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(goal)}
                        aria-label={`${goal.title} hedefini sil`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-900/70 text-slate-300 transition-colors hover:border-rose-500/40 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Numbers & Progress */}
                  <div className="mt-5 flex items-baseline justify-between gap-2">
                    <div>
                      <span className="font-mono text-2xl font-bold text-white tabular-nums">
                        {formatMoney(goal.currentAmount)}
                      </span>
                      <span className="ml-2 font-mono text-xs text-slate-400 tabular-nums">
                        / {formatMoney(goal.targetAmount)}
                      </span>
                    </div>
                    <span
                      className="font-mono text-sm font-bold tabular-nums"
                      style={{ color: completed ? '#34d399' : goal.color }}
                    >
                      %{Math.round(pct)}
                    </span>
                  </div>

                  <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-800/90">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, pct)}%`,
                        background: completed
                          ? 'linear-gradient(90deg, #10b981, #34d399)'
                          : `linear-gradient(90deg, ${goal.color}cc, ${goal.color})`,
                      }}
                    />
                  </div>

                  {monthlyNeeded !== null ? (
                    <p className="mt-2.5 rounded-lg border border-slate-800/80 bg-slate-950/50 px-3 py-2 text-xs text-slate-300">
                      Hedefe zamanında ulaşmak için aylık yaklaşık{' '}
                      <strong className="font-mono text-emerald-300 tabular-nums">
                        {formatMoney(monthlyNeeded, true)}
                      </strong>{' '}
                      ayırman yeterli ({formatMoney(remaining, true)} kaldı).
                    </p>
                  ) : completed ? (
                    <p className="mt-2.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200">
                      Tebrikler! Bu birikim hedefine tamamen ulaştın.
                    </p>
                  ) : (
                    <p className="mt-2.5 text-xs text-slate-400">
                      Kalan tutar:{' '}
                      <span className="font-mono font-semibold text-slate-200 tabular-nums">
                        {formatMoney(remaining)}
                      </span>
                    </p>
                  )}
                </div>

                {/* Quick Contribute Row */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/70 pt-4">
                  {[250, 500, 1000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onContribute(goal, preset)}
                      className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 font-mono text-xs font-semibold text-emerald-300 transition-colors hover:border-emerald-500/50 hover:bg-emerald-500/20 tabular-nums"
                    >
                      +{formatMoney(preset, true)}
                    </button>
                  ))}

                  <div className="ml-auto flex flex-1 items-center gap-1.5 sm:max-w-[190px]">
                    <input
                      type="number"
                      min="1"
                      step="1"
                      inputMode="decimal"
                      placeholder="Özel ₺"
                      aria-label={`${goal.title} için özel birikim tutarı`}
                      value={customAmounts[goal.id] ?? ''}
                      onChange={(e) =>
                        setCustomAmounts((prev) => ({ ...prev, [goal.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCustomAdd(goal);
                      }}
                      className="w-full min-w-[78px] rounded-lg border border-slate-700 bg-slate-950/80 px-2.5 py-1.5 font-mono text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleCustomAdd(goal)}
                      className="shrink-0 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-100 transition-colors hover:bg-emerald-500 hover:text-slate-950"
                    >
                      Ekle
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
