import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Camera,
  Gauge,
  Repeat,
  Target,
  PiggyBank,
  Handshake,
  CalendarDays,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Smartphone,
  Globe,
  Users,
  GraduationCap,
} from 'lucide-react';

interface DesktopLandingProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

const BAR_HEIGHTS = [
  { month: 'Tem', inc: 68, exp: 42 },
  { month: 'Ağu', inc: 90, exp: 52 },
  { month: 'Eyl', inc: 62, exp: 44 },
  { month: 'Eki', inc: 84, exp: 56 },
  { month: 'Kas', inc: 75, exp: 58 },
  { month: 'Ara', inc: 96, exp: 64 },
];

export function DesktopLanding({ onOpenLogin, onOpenRegister }: DesktopLandingProps) {
  return (
    <div className="hidden min-h-screen w-full lg:block">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/70 bg-[var(--bg-header)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-8 py-4">
          <div className="flex items-center gap-3">
            <img
              src="./icon-192.png"
              alt="FinTrack logosu"
              className="h-9 w-9 rounded-xl border border-emerald-500/25 object-cover shadow-md shadow-emerald-950/60"
            />
            <span className="text-xl font-extrabold tracking-tight text-white">
              Fin<span className="text-emerald-400">Track</span>
            </span>
          </div>

          <nav aria-label="Tanıtım menüsü" className="flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#ozellikler" className="transition-colors hover:text-emerald-300">
              Özellikler
            </a>
            <a href="#finai" className="transition-colors hover:text-emerald-300">
              FinAI & Vision
            </a>
            <a href="#nasil-calisir" className="transition-colors hover:text-emerald-300">
              Nasıl Çalışır?
            </a>
            <a href="#ekip" className="transition-colors hover:text-emerald-300">
              Ekip
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenLogin}
              className="rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white"
            >
              Giriş Yap
            </button>
            <button
              type="button"
              onClick={onOpenRegister}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-950/50 transition-all hover:bg-emerald-400 active:scale-[0.98]"
            >
              Hemen Başla
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Split Asymmetric Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 left-1/4 h-[460px] w-[460px] rounded-full bg-emerald-500/12 blur-[120px]" />
        <div className="pointer-events-none absolute top-20 right-0 h-[420px] w-[420px] rounded-full bg-sky-500/10 blur-[120px]" />

        <div className="mx-auto grid max-w-[1280px] grid-cols-12 items-center gap-12 px-8 pt-20 pb-24">
          {/* Left copy */}
          <div className="col-span-6 space-y-7 animate-reveal">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Gemini Vision Fiş Tarayıcı & AI Finans Ajanı
            </div>

            <h1 className="text-[3.4rem] leading-[1.06] font-extrabold tracking-tight text-white">
              Paranın nereye gittiğini değil,{' '}
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">
                nereye büyüyeceğini
              </span>{' '}
              gör.
            </h1>

            <p className="max-w-xl text-lg leading-relaxed text-slate-400">
              Gelir, gider, abonelik, bütçe limitleri, kumbara hedefleri ve arkadaşlarla hesap
              bölüşmeyi tek koyu temalı panelde birleştir. Fişini kamerayla tara, FinAI ile
              sohbet ederek finansını yönet.
            </p>

            <div className="flex items-center gap-4 pt-1">
              <button
                type="button"
                onClick={onOpenRegister}
                className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 px-7 py-3.5 text-base font-bold text-slate-950 shadow-xl shadow-emerald-950/60 transition-all hover:scale-[1.02] hover:brightness-105 active:scale-[0.98]"
              >
                Ücretsiz Hesap Oluştur
                <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenLogin}
                className="rounded-2xl border border-slate-700/80 bg-slate-900/75 px-7 py-3.5 text-base font-semibold text-slate-100 transition-colors hover:border-slate-500 hover:bg-slate-800"
              >
                Giriş Yap
              </button>
            </div>

            {/* Trust strip */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-4 text-xs font-medium text-slate-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Supabase RLS İzole Veri
              </span>
              <span className="flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-sky-400" aria-hidden="true" />
                Canlı Kur (₺ / $ / €)
              </span>
              <span className="flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-violet-400" aria-hidden="true" />
                Aylık PDF & CSV
              </span>
              <span className="flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-amber-400" aria-hidden="true" />
                Mobil PWA Desteği
              </span>
            </div>
          </div>

          {/* Right Layered Glass Preview */}
          <div className="relative col-span-6 animate-reveal reveal-delay-2">
            {/* Main Mock Dashboard Card */}
            <div className="fin-card relative rounded-3xl p-6 shadow-2xl shadow-black/70">
              <div className="mb-5 flex items-center justify-between border-b border-slate-800/80 pb-4">
                <div className="flex items-center gap-2.5">
                  <img
                    src="./icon-192.png"
                    alt=""
                    className="h-8 w-8 rounded-lg border border-emerald-500/25 object-cover"
                  />
                  <div>
                    <p className="text-xs font-bold text-white">Genel Bakış</p>
                    <p className="text-[11px] text-slate-400">Aralık 2026 · Canlı Özet</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                    ₺
                  </span>
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
              </div>

              {/* Balance row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-slate-800/90 bg-slate-950/65 p-3.5">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">Bakiye</span>
                  <p className="mt-1 font-mono text-lg font-extrabold text-white tabular-nums">
                    ₺28.450
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/8 p-3.5">
                  <span className="text-[10px] font-semibold text-emerald-300 uppercase">Gelir</span>
                  <p className="mt-1 font-mono text-lg font-extrabold text-emerald-300 tabular-nums">
                    ₺15.500
                  </p>
                </div>
                <div className="rounded-2xl border border-rose-500/20 bg-rose-500/8 p-3.5">
                  <span className="text-[10px] font-semibold text-rose-300 uppercase">Gider</span>
                  <p className="mt-1 font-mono text-lg font-extrabold text-rose-300 tabular-nums">
                    ₺10.741
                  </p>
                </div>
              </div>

              {/* Mini 6-month Bar Visual */}
              <div className="mt-5 rounded-2xl border border-slate-800/80 bg-slate-950/55 p-4">
                <div className="mb-3 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-200">Gelir / Gider Karşılaştırması</span>
                  <span className="text-slate-400">Son 6 Ay</span>
                </div>
                <div className="flex h-36 items-end justify-between gap-4 px-2">
                  {BAR_HEIGHTS.map((b) => (
                    <div key={b.month} className="flex flex-1 flex-col items-center gap-2">
                      <div className="flex h-28 w-full items-end justify-center gap-1.5">
                        <div
                          className="w-3.5 rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-400"
                          style={{ height: `${b.inc}%` }}
                        />
                        <div
                          className="w-3.5 rounded-t-md bg-gradient-to-t from-rose-600 to-rose-400"
                          style={{ height: `${b.exp}%` }}
                        />
                      </div>
                      <span className="font-mono text-[10px] text-slate-500">{b.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mini goal bar */}
              <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-800/80 bg-slate-950/55 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300">
                    <PiggyBank className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">MacBook Air M4</p>
                    <p className="font-mono text-[10px] text-slate-400">₺24.500 / ₺42.000</p>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-sky-300">%58</span>
              </div>
            </div>

            {/* Floating FinAI Action Pill */}
            <div className="animate-float-slow absolute -top-5 -right-5 rounded-2xl border border-emerald-500/35 bg-slate-950/95 px-4 py-3 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-bold text-white">FinAI · Gemini</p>
                  <p className="flex items-center gap-1 text-[11px] text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Kahve · ₺120 gider eklendi
                  </p>
                </div>
              </div>
            </div>

            {/* Floating Health Score Pill */}
            <div className="animate-float-delayed absolute -bottom-6 -left-6 rounded-2xl border border-sky-500/30 bg-slate-950/95 px-4 py-3 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-emerald-400 bg-emerald-500/10 font-mono text-sm font-extrabold text-white">
                  84
                </div>
                <div>
                  <p className="text-[11px] font-bold text-white">Sağlık Skoru</p>
                  <p className="text-[11px] font-medium text-emerald-300">Mükemmel Denge</p>
                </div>
              </div>
            </div>

            {/* Floating Budget Warning Pill */}
            <div className="animate-float-slow absolute right-8 -bottom-5 rounded-full border border-amber-500/35 bg-slate-950/95 px-3.5 py-1.5 text-[11px] font-semibold text-amber-300 shadow-xl backdrop-blur-xl">
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                Ulaşım limiti %85 doldu
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Feature Grid */}
      <section id="ozellikler" className="mx-auto max-w-[1280px] px-8 py-20">
        <div className="mb-12 max-w-2xl">
          <p className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
            Tek Platformda Her Şey
          </p>
          <h2 className="mt-2 text-4xl font-extrabold tracking-tight text-white">
            Sıradan bir gelir-gider tablosu değil, tam donanımlı finans kokpiti.
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Featured Wide Card: FinAI + Receipt Scanner */}
          <article
            id="finai"
            className="fin-card fin-card-interactive col-span-2 flex items-center justify-between gap-8 rounded-3xl p-8"
          >
            <div className="max-w-md space-y-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/25 to-teal-500/25 text-emerald-300 ring-1 ring-emerald-500/30">
                <Sparkles className="h-5.5 w-5.5" aria-hidden="true" />
              </div>
              <h3 className="text-2xl font-extrabold text-white">
                FinAI Ajan & AI Fiş Tarayıcı
              </h3>
              <p className="text-sm leading-relaxed text-slate-400">
                Gerçek Gemini yapay zeka asistanıyla doğal Türkçe konuşarak işlem ekle, kumbarana
                para aktar, bütçe limiti güncelle. Market fişi fotoğrafı yükle, tutar ve kategori
                saniyeler içinde otomatik dolsun.
              </p>
              <div className="flex items-center gap-2 pt-1 text-xs font-semibold text-emerald-300">
                <Camera className="h-4 w-4" aria-hidden="true" />
                Gemini Vision destekli fiş okuma
              </div>
            </div>

            <div className="w-[290px] shrink-0 space-y-2.5 rounded-2xl border border-slate-800 bg-slate-950/75 p-4 text-xs">
              <div className="ml-auto max-w-[85%] rounded-xl rounded-br-sm bg-emerald-500 px-3 py-2 font-semibold text-slate-950">
                MacBook hedefime 1.000 TL ekle
              </div>
              <div className="max-w-[92%] rounded-xl rounded-bl-sm border border-slate-800 bg-slate-900 px-3 py-2 text-slate-200">
                <strong className="text-white">MacBook Air M4</strong> kumbarana +₺1.000 eklendi!
                Yeni ilerleme: <span className="font-mono text-emerald-300">%61</span>.
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Veritabanı güncellendi
              </div>
            </div>
          </article>

          {/* Health Score Card */}
          <article className="fin-card fin-card-interactive flex flex-col justify-between rounded-3xl p-7">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/25">
                <Gauge className="h-5.5 w-5.5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-white">Finansal Sağlık Skoru</h3>
              <p className="mt-2 text-sm text-slate-400">
                Tasarruf gücün, bütçe uyumun ve abonelik yüküne göre 0–100 arası canlı skor ve
                akıllı öngörüler.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-emerald-400 font-mono text-sm font-extrabold text-white">
                82
              </div>
              <div className="text-xs">
                <p className="font-bold text-emerald-300">Gelirinin %31&apos;i birikti</p>
                <p className="text-slate-400">Önerilen hedef aşıldı</p>
              </div>
            </div>
          </article>

          {/* Subscriptions */}
          <article className="fin-card fin-card-interactive flex flex-col justify-between rounded-3xl p-7">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/25">
                <Repeat className="h-5.5 w-5.5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-white">Abonelik Takibi</h3>
              <p className="mt-2 text-sm text-slate-400">
                Aylık ve yıllık ödemelerini normalize et, yaklaşan yenilemeleri kaçırma, tek tıkla
                gider işle.
              </p>
            </div>
            <div className="mt-5 space-y-2 text-xs">
              {[
                { name: 'Spotify Öğrenci', price: '₺59,99', day: '2 gün' },
                { name: 'YouTube Premium', price: '₺79,99', day: '5 gün' },
              ].map((s) => (
                <div
                  key={s.name}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2"
                >
                  <span className="font-semibold text-slate-200">{s.name}</span>
                  <span className="flex items-center gap-2 font-mono">
                    <span className="text-slate-300">{s.price}</span>
                    <span className="rounded-full bg-sky-500/15 px-1.5 py-0.5 text-[10px] text-sky-300">
                      {s.day}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </article>

          {/* Budgets */}
          <article className="fin-card fin-card-interactive flex flex-col justify-between rounded-3xl p-7">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/25">
                <Target className="h-5.5 w-5.5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-white">Akıllı Bütçe Alarmları</h3>
              <p className="mt-2 text-sm text-slate-400">
                Kategori limitlerin %80&apos;de sarı, %100&apos;de kırmızı uyarıyla seni anında
                bildirir.
              </p>
            </div>
            <div className="mt-5 space-y-2.5 text-[11px]">
              {[
                { cat: 'Yemek', pct: 100, color: 'bg-rose-500', lbl: '%109' },
                { cat: 'Ulaşım', pct: 85, color: 'bg-amber-400', lbl: '%85' },
                { cat: 'Eğitim', pct: 61, color: 'bg-emerald-500', lbl: '%61' },
              ].map((b) => (
                <div key={b.cat}>
                  <div className="mb-1 flex justify-between text-slate-300">
                    <span>{b.cat}</span>
                    <span className="font-mono font-semibold">{b.lbl}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800">
                    <div className={`h-full rounded-full ${b.color}`} style={{ width: `${b.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* Simulator + Debts + Calendar */}
          <article className="fin-card fin-card-interactive flex flex-col justify-between rounded-3xl p-7">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500/15 text-teal-300 ring-1 ring-teal-500/25">
                <TrendingUp className="h-5.5 w-5.5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-white">Simülatör, Borç & Takvim</h3>
              <p className="mt-2 text-sm text-slate-400">
                Bileşik getiri projeksiyonu çıkar, arkadaşlarla hesap bölüş, ödeme günlerini aylık
                takvimde izle.
              </p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
                <Handshake className="mb-1 h-4 w-4 text-emerald-400" aria-hidden="true" />
                <p className="font-bold text-white">Split & Borç</p>
                <p className="text-[10px] text-slate-400">Tek tıkla tahsil et</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-2.5">
                <CalendarDays className="mb-1 h-4 w-4 text-sky-400" aria-hidden="true" />
                <p className="font-bold text-white">Ödeme Takvimi</p>
                <p className="text-[10px] text-slate-400">Günlük detay & plan</p>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* 3-Step Section */}
      <section id="nasil-calisir" className="mx-auto max-w-[1280px] px-8 py-16">
        <div className="fin-card rounded-3xl p-10">
          <div className="mb-10 text-center">
            <p className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
              3 Adımda Başla
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-white">
              Finansını düzene sokmak sadece 1 dakika sürer.
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-8">
            {[
              {
                num: '01',
                title: 'Hesabını Oluştur',
                desc: 'E-posta ile ücretsiz kaydol. Tüm verilerin Supabase RLS güvenliğiyle tamamen sana özel saklansın.',
              },
              {
                num: '02',
                title: 'İşlem & Fişlerini Ekle',
                desc: 'Gelir, gider ve aboneliklerini gir ya da fiş fotoğrafı çekip AI tarayıcıya bırak.',
              },
              {
                num: '03',
                title: 'FinAI ile Büyüt',
                desc: 'Sağlık skorunu takip et, simülatörle geleceği planla ve sohbetten tüm paneli yönet.',
              },
            ].map((step) => (
              <div key={step.num} className="space-y-2.5">
                <span className="font-mono text-3xl font-extrabold text-emerald-400/90">
                  {step.num}
                </span>
                <h3 className="text-lg font-bold text-white">{step.title}</h3>
                <p className="text-sm leading-relaxed text-slate-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Project Team Section */}
      <section id="ekip" className="mx-auto max-w-[1280px] px-8 pt-4 pb-16">
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Grup Fintrack
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white">
            Proje Ekibi
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            FinTrack&apos;i tasarlayan ve geliştiren ekip üyeleri
          </p>
        </div>

        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-6">
          {[
            {
              initials: 'AB',
              name: 'Arda Berk Orak',
              department: 'Ön-Yüz Yazılım Geliştirme',
              role: 'Sistem Mimarisi, Supabase RLS, FinAI & CI/CD',
              avatarCls: 'border-emerald-500/25 bg-emerald-500/15 text-emerald-300',
            },
            {
              initials: 'ŞA',
              name: 'Şevval Aksu',
              department: 'Ön-Yüz Yazılım Geliştirme',
              role: 'Arayüz & UX Tasarımı, Finansal Modüller & Dokümantasyon',
              avatarCls: 'border-sky-500/25 bg-sky-500/15 text-sky-300',
            },
          ].map((member) => (
            <article
              key={member.name}
              className="fin-card fin-card-interactive flex items-center gap-4 rounded-2xl p-6"
            >
              <div
                aria-hidden="true"
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border font-mono text-lg font-extrabold ${member.avatarCls}`}
              >
                {member.initials}
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-lg font-bold text-white">{member.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{member.department}</span>
                </p>
                <p className="mt-1.5 text-xs text-slate-400">{member.role}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-[1280px] px-8 pt-6 pb-20">
        <div className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/60 via-slate-900/90 to-slate-950 p-12 text-center">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[90px]" />
          <h2 className="relative text-4xl font-extrabold tracking-tight text-white">
            Finansal kontrolü bugün eline al.
          </h2>
          <p className="relative mx-auto mt-3 max-w-lg text-base text-slate-300">
            Kurulum gerektirmez. Tarayıcında veya telefonunun ana ekranında hemen kullanmaya başla.
          </p>
          <div className="relative mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={onOpenRegister}
              className="flex items-center gap-2 rounded-2xl bg-emerald-500 px-8 py-3.5 text-base font-bold text-slate-950 shadow-xl shadow-emerald-950/60 transition-all hover:scale-[1.02] hover:bg-emerald-400"
            >
              Ücretsiz Başla
              <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenLogin}
              className="rounded-2xl border border-slate-700 bg-slate-900/80 px-8 py-3.5 text-base font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Giriş Yap
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/70 bg-[var(--bg-footer)]">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-8 py-6 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <img src="./icon-192.png" alt="" className="h-6 w-6 rounded-md object-cover" />
            <span className="font-bold text-slate-300">FinTrack</span>
            <span>· Kişisel Finans & Abonelik Paneli</span>
          </div>
          <span>Grup Fintrack · Ön-Yüz Yazılım Geliştirme</span>
        </div>
      </footer>
    </div>
  );
}
