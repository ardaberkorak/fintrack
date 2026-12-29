import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { SlidersHorizontal, TrendingUp, Wallet, Coffee, Sparkles } from 'lucide-react';
import { useDisplayPreferences } from '../../context/DisplayPreferencesContext';
import type { SavingsGoal } from '../../types/finance';

interface SimulatorViewProps {
  initialSavingsHint: number;
  savingsGoals: SavingsGoal[];
}

interface SimPoint {
  year: string;
  anapara: number;
  getirili: number;
  kazanc: number;
}

const RATE_PRESETS = [
  { label: 'Altın / Döviz', rate: 28 },
  { label: 'Mevduat / PPF', rate: 38 },
  { label: 'Fon / Borsa', rate: 48 },
];

export function SimulatorView({ initialSavingsHint, savingsGoals }: SimulatorViewProps) {
  const { formatMoney, formatCompactMoney, theme } = useDisplayPreferences();
  const isLight = theme === 'light';
  const [initialAmount, setInitialAmount] = useState(
    Math.min(100000, Math.max(0, Math.round(initialSavingsHint / 1000) * 1000 || 10000))
  );
  const [monthlyAmount, setMonthlyAmount] = useState(3500);
  const [years, setYears] = useState(3);
  const [annualRate, setAnnualRate] = useState(38);
  const [dailyHabit, setDailyHabit] = useState(140);

  const series = useMemo<SimPoint[]>(() => {
    const monthlyRate = Math.pow(1 + annualRate / 100, 1 / 12) - 1;
    const points: SimPoint[] = [];
    let balance = initialAmount;
    let principal = initialAmount;

    points.push({
      year: 'Bugün',
      anapara: Math.round(principal),
      getirili: Math.round(balance),
      kazanc: 0,
    });

    for (let y = 1; y <= years; y++) {
      for (let m = 1; m <= 12; m++) {
        balance = balance * (1 + monthlyRate) + monthlyAmount;
        principal += monthlyAmount;
      }
      points.push({
        year: `${y}. Yıl`,
        anapara: Math.round(principal),
        getirili: Math.round(balance),
        kazanc: Math.round(balance - principal),
      });
    }
    return points;
  }, [initialAmount, monthlyAmount, years, annualRate]);

  const finalPoint = series[series.length - 1];
  const habit1Year = dailyHabit * 365;
  const habit3Years = dailyHabit * 365 * 3;
  const achievableGoal = useMemo(() => {
    const pending = savingsGoals.filter((g) => g.currentAmount < g.targetAmount);
    return pending.find((g) => g.targetAmount - g.currentAmount <= habit1Year) ?? pending[0] ?? null;
  }, [savingsGoals, habit1Year]);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top 3 KPI Results */}
      <section className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3">
        <article className="fin-card animate-reveal reveal-delay-1 rounded-2xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Toplam Anapara
            </span>
            <Wallet className="h-4.5 w-4.5 text-slate-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-white tabular-nums">
            {formatMoney(finalPoint.anapara, true)}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Sadece kenara koyduğunda ({years} yıl sonunda)
          </p>
        </article>

        <article className="fin-card animate-reveal reveal-delay-2 rounded-2xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Bileşik Getiri Kazancı
            </span>
            <Sparkles className="h-4.5 w-4.5 text-sky-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-sky-300 tabular-nums">
            +{formatMoney(finalPoint.kazanc, true)}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Yıllık tahmini %{annualRate} getiri senaryosunda
          </p>
        </article>

        <article className="fin-card animate-reveal reveal-delay-3 col-span-2 !border-emerald-500/35 rounded-2xl p-3.5 sm:p-5 md:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              {years} Yıl Sonu Toplam
            </span>
            <TrendingUp className="h-4.5 w-4.5 text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-emerald-300 tabular-nums">
            {formatMoney(finalPoint.getirili, true)}
          </p>
          <p className="mt-2 text-xs text-emerald-200/80">
            Getiriyle birlikte paranı{' '}
            <strong className="font-mono">
              {(finalPoint.getirili / Math.max(1, finalPoint.anapara)).toFixed(1)}x
            </strong>{' '}
            katlarsın
          </p>
        </article>
      </section>

      {/* Main Controls + Chart */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="fin-card animate-reveal reveal-delay-2 space-y-5 rounded-2xl p-5 sm:p-6 xl:col-span-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4.5 w-4.5 text-emerald-400" aria-hidden="true" />
            <h3 className="text-base font-bold text-white">Simülasyon Parametreleri</h3>
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-semibold text-slate-300">Başlangıç Birikimi</span>
              <span className="font-mono font-bold text-white tabular-nums">
                {formatMoney(initialAmount, true)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={150000}
              step={2500}
              value={initialAmount}
              onChange={(e) => setInitialAmount(Number(e.target.value))}
              className="w-full cursor-pointer accent-emerald-500"
            />
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-semibold text-slate-300">Aylık Düzenli Birikim</span>
              <span className="font-mono font-bold text-emerald-300 tabular-nums">
                {formatMoney(monthlyAmount, true)}
              </span>
            </div>
            <input
              type="range"
              min={500}
              max={25000}
              step={500}
              value={monthlyAmount}
              onChange={(e) => setMonthlyAmount(Number(e.target.value))}
              className="w-full cursor-pointer accent-emerald-500"
            />
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-semibold text-slate-300">Vade (Süre)</span>
              <span className="font-mono font-bold text-white tabular-nums">{years} Yıl</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="w-full cursor-pointer accent-sky-400"
            />
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-semibold text-slate-300">Tahmini Yıllık Getiri</span>
              <span className="font-mono font-bold text-sky-300 tabular-nums">%{annualRate}</span>
            </div>
            <input
              type="range"
              min={0}
              max={60}
              step={1}
              value={annualRate}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
              className="w-full cursor-pointer accent-sky-400"
            />
            <div className="mt-2.5 flex flex-wrap gap-2">
              {RATE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setAnnualRate(p.rate)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    annualRate === p.rate
                      ? 'border-sky-500/45 bg-sky-500/20 text-sky-200'
                      : 'border-slate-700/80 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {p.label} (%{p.rate})
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            * Hesaplamalar enflasyondan arındırılmamış, eğitim amaçlı bileşik getiri tahminleridir.
          </p>
        </div>

        <div className="fin-card animate-reveal reveal-delay-3 rounded-2xl p-5 sm:p-6 xl:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">Büyüme Karşılaştırması</h3>
              <p className="text-xs text-slate-400">
                Sadece birikim (anapara) ile bileşik getirili senaryonun farkı
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
                Getirili
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-slate-400" />
                Anapara
              </span>
            </div>
          </div>

          <div className="h-[230px] w-full sm:h-[310px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="simTotalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="simPrincipalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#94a3b8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={isLight ? 'rgba(15,23,42,0.08)' : 'rgba(148,163,184,0.1)'} vertical={false} />
                <XAxis
                  dataKey="year"
                  stroke={isLight ? '#94a3b8' : '#64748b'}
                  tick={{ fill: isLight ? '#475569' : '#94a3b8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  stroke={isLight ? '#94a3b8' : '#64748b'}
                  tick={{ fill: isLight ? '#475569' : '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatCompactMoney(Number(v))}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0]?.payload as SimPoint;
                    return (
                      <div className="rounded-xl border border-slate-700/80 bg-slate-950/95 p-3.5 text-xs shadow-2xl">
                        <p className="mb-2 font-bold text-white">{row.year}</p>
                        <div className="space-y-1 font-mono tabular-nums">
                          <div className="flex justify-between gap-6">
                            <span className="text-slate-400">Anapara</span>
                            <span className="text-slate-200">{formatMoney(row.anapara, true)}</span>
                          </div>
                          <div className="flex justify-between gap-6">
                            <span className="text-emerald-400">Getirili Toplam</span>
                            <span className="font-bold text-emerald-300">
                              {formatMoney(row.getirili, true)}
                            </span>
                          </div>
                          <div className="flex justify-between gap-6 border-t border-slate-800 pt-1">
                            <span className="text-sky-400">Kazanç</span>
                            <span className="font-bold text-sky-300">
                              +{formatMoney(row.kazanc, true)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="getirili"
                  name="Getirili Toplam"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#simTotalGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="anapara"
                  name="Anapara"
                  stroke="#94a3b8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill="url(#simPrincipalGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Small Habit Impact Card */}
      <section className="fin-card animate-reveal reveal-delay-4 rounded-2xl p-5 sm:p-6">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30">
                <Coffee className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Küçük Alışkanlık Etkisi</h3>
                <p className="text-xs text-slate-400">
                  &ldquo;Günde sadece 1 kahve/atıştırmalık kıssam ne olurdu?&rdquo;
                </p>
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-slate-300">Günlük tasarruf</span>
                <span className="font-mono font-bold text-amber-300 tabular-nums">
                  {formatMoney(dailyHabit, true)} / gün
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={400}
                step={10}
                value={dailyHabit}
                onChange={(e) => setDailyHabit(Number(e.target.value))}
                className="w-full cursor-pointer accent-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-6">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">
                1 Yıl Sonra
              </span>
              <p className="mt-1 font-mono text-2xl font-extrabold text-amber-300 tabular-nums">
                {formatMoney(habit1Year, true)}
              </p>
              {achievableGoal && (
                <p className="mt-1.5 text-[11px] text-slate-300">
                  <strong className="text-emerald-300">{achievableGoal.title}</strong> hedefine büyük
                  oranda katkı sağlar!
                </p>
              )}
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">
                3 Yıl Sonra
              </span>
              <p className="mt-1 font-mono text-2xl font-extrabold text-emerald-300 tabular-nums">
                {formatMoney(habit3Years, true)}
              </p>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Getiri eklenmemiş düz birikim karşılığıdır.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
