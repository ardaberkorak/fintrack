import { useRef, useState } from 'react';
import {
  Sparkles,
  Camera,
  Repeat,
  Target,
  PiggyBank,
  Handshake,
  ShieldCheck,
  Smartphone,
  ArrowRight,
  CheckCircle2,
  Users,
  GraduationCap,
} from 'lucide-react';

interface MobileLandingProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

export function MobileLanding({ onOpenLogin, onOpenRegister }: MobileLandingProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [slideIdx, setSlideIdx] = useState(0);

  const handleScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const width = el.clientWidth || 1;
    const idx = Math.round(el.scrollLeft / width);
    setSlideIdx(Math.max(0, Math.min(2, idx)));
  };

  return (
    <div className="min-h-screen w-full pb-24 lg:hidden">
      {/* Minimal Sticky Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800/70 bg-[var(--bg-header)] px-4 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-2.5">
          <img
            src="./icon-192.png"
            alt="FinTrack logosu"
            className="h-8 w-8 rounded-xl border border-emerald-500/25 object-cover"
          />
          <span className="text-lg font-extrabold tracking-tight text-white">
            Fin<span className="text-emerald-400">Track</span>
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenLogin}
          className="rounded-full border border-slate-700 bg-slate-900/80 px-3.5 py-1.5 text-xs font-semibold text-slate-200 active:scale-95"
        >
          Giriş Yap
        </button>
      </header>

      {/* Native-style Hero */}
      <section className="relative overflow-hidden px-4 pt-8 pb-5 text-center">
        <div className="pointer-events-none absolute -top-16 left-1/2 h-56 w-72 -translate-x-1/2 rounded-full bg-emerald-500/18 blur-[70px]" />

        <div className="relative mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-3 py-1 text-[11px] font-semibold text-emerald-300">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Gemini AI & Fiş Tarayıcı
        </div>

        <h1 className="relative text-[2rem] leading-[1.12] font-extrabold tracking-tight text-white">
          Cebindeki Akıllı{' '}
          <span className="bg-gradient-to-r from-emerald-400 to-sky-400 bg-clip-text text-transparent">
            Finans Asistanı
          </span>
        </h1>

        <p className="relative mx-auto mt-3 max-w-xs text-sm leading-relaxed text-slate-400">
          Harcamalarını takip et, fişini kamerayla tara, birikim hedeflerine FinAI ile ulaş.
        </p>
      </section>

      {/* Interactive Swipe Preview Carousel */}
      <section className="px-4 pb-6">
        <div
          ref={carouselRef}
          onScroll={handleScroll}
          className="hide-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1"
        >
          {/* Slide 1: Overview & Health Score */}
          <div className="fin-card w-full shrink-0 snap-center rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">
                  Canlı Bakiye
                </span>
                <p className="font-mono text-2xl font-extrabold text-white">₺28.450,00</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-emerald-400 bg-emerald-500/10 font-mono text-sm font-extrabold text-white">
                84
              </div>
            </div>
            <div className="mt-3.5 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-emerald-500/10 px-3 py-2">
                <span className="text-[10px] text-emerald-300">Aylık Gelir</span>
                <p className="font-mono text-sm font-bold text-emerald-300">+₺15.500</p>
              </div>
              <div className="rounded-xl bg-rose-500/10 px-3 py-2">
                <span className="text-[10px] text-rose-300">Aylık Gider</span>
                <p className="font-mono text-sm font-bold text-rose-300">-₺10.741</p>
              </div>
            </div>
            <p className="mt-3 text-center text-[11px] font-medium text-slate-400">
              Finansal sağlık skoru & canlı nakit akışı
            </p>
          </div>

          {/* Slide 2: FinAI & Receipt Scan */}
          <div className="fin-card w-full shrink-0 snap-center rounded-2xl p-4">
            <div className="space-y-2 text-xs">
              <div className="ml-auto max-w-[80%] rounded-xl rounded-br-sm bg-emerald-500 px-3 py-2 font-semibold text-slate-950">
                Kahve için 120 TL gider ekle
              </div>
              <div className="max-w-[90%] rounded-xl rounded-bl-sm border border-slate-800 bg-slate-900 px-3 py-2 text-slate-200">
                <span className="flex items-center gap-1.5 font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Kaydedildi!
                </span>
                <span className="mt-0.5 block text-[11px] text-slate-300">
                  -₺120,00 · Kahve (Yemek)
                </span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-emerald-500/35 bg-emerald-500/8 py-2 text-[11px] font-semibold text-emerald-300">
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              Fiş Fotoğrafı Tara & Otomatik Doldur
            </div>
          </div>

          {/* Slide 3: Budgets & Savings */}
          <div className="fin-card w-full shrink-0 snap-center rounded-2xl p-4">
            <div className="space-y-3">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-bold text-white">MacBook Air M4</span>
                  <span className="font-mono text-sky-300">%58</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800">
                  <div className="h-full w-[58%] rounded-full bg-gradient-to-r from-sky-500 to-emerald-400" />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-semibold text-slate-300">Ulaşım Bütçesi</span>
                  <span className="font-mono text-amber-300">%85 uyarı</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800">
                  <div className="h-full w-[85%] rounded-full bg-amber-400" />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-semibold text-slate-300">Yemek Bütçesi</span>
                  <span className="font-mono text-rose-300">%109 aşıldı</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800">
                  <div className="h-full w-full rounded-full bg-rose-500" />
                </div>
              </div>
            </div>
            <p className="mt-3 text-center text-[11px] font-medium text-slate-400">
              Kumbara hedefleri & akıllı bütçe uyarıları
            </p>
          </div>
        </div>

        {/* Dots */}
        <div className="mt-3 flex items-center justify-center gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                slideIdx === i ? 'w-5 bg-emerald-400' : 'w-1.5 bg-slate-700'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Compact 2x3 Feature Grid */}
      <section className="px-4 pb-6">
        <h2 className="mb-3 px-1 text-xs font-bold tracking-wider text-slate-400 uppercase">
          Öne Çıkan Özellikler
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { icon: Sparkles, label: 'FinAI Ajan', desc: 'Sohbetten işlem yönet', cls: 'text-emerald-300 bg-emerald-500/12' },
            { icon: Camera, label: 'Fiş Tarayıcı', desc: 'Kameradan otomatik oku', cls: 'text-sky-300 bg-sky-500/12' },
            { icon: Repeat, label: 'Abonelikler', desc: 'Yenileme geri sayımı', cls: 'text-violet-300 bg-violet-500/12' },
            { icon: Target, label: 'Bütçe Alarmı', desc: '%80 ve %100 uyarıları', cls: 'text-amber-300 bg-amber-500/12' },
            { icon: PiggyBank, label: 'Kumbara', desc: 'Aylık hedef hesabı', cls: 'text-teal-300 bg-teal-500/12' },
            { icon: Handshake, label: 'Borç / Alacak', desc: 'Arkadaşla hesap bölüş', cls: 'text-rose-300 bg-rose-500/12' },
          ].map(({ icon: Icon, label, desc, cls }) => (
            <div key={label} className="fin-card rounded-2xl p-3.5">
              <div className={`mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl ${cls}`}>
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <p className="text-xs font-bold text-white">{label}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Security & PWA strip */}
      <section className="space-y-2.5 px-4 pb-6">
        <div className="fin-card flex items-center gap-3 rounded-2xl p-3.5">
          <ShieldCheck className="h-6 w-6 shrink-0 text-emerald-400" aria-hidden="true" />
          <div className="text-xs">
            <p className="font-bold text-white">Kişiye Özel Güvenli Veri</p>
            <p className="text-[11px] text-slate-400">
              Supabase RLS ile verilerin yalnızca kendi hesabında görünür.
            </p>
          </div>
        </div>
        <div className="fin-card flex items-center gap-3 rounded-2xl p-3.5">
          <Smartphone className="h-6 w-6 shrink-0 text-sky-400" aria-hidden="true" />
          <div className="text-xs">
            <p className="font-bold text-white">Ana Ekrana Ekle (PWA)</p>
            <p className="text-[11px] text-slate-400">
              Özel ikonuyla gerçek bir mobil uygulama gibi tam ekran açılır.
            </p>
          </div>
        </div>
      </section>

      {/* Compact Project Team Section */}
      <section className="px-4 pb-6">
        <div className="mb-3 flex items-center justify-between px-1">
          <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
            Proje Ekibi
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
            <Users className="h-3 w-3" aria-hidden="true" />
            Grup Fintrack
          </span>
        </div>
        <div className="space-y-2.5">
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
            <article key={member.name} className="fin-card flex items-center gap-3 rounded-2xl p-3.5">
              <div
                aria-hidden="true"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-extrabold ${member.avatarCls}`}
              >
                {member.initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-white">{member.name}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                  <GraduationCap className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{member.department}</span>
                </p>
                <p className="mt-0.5 text-[10px] text-slate-400">{member.role}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Sticky Bottom CTA Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-800/90 bg-[var(--bg-bottom-nav)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenLogin}
            className="rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-3 text-sm font-semibold text-slate-200 active:scale-[0.98]"
          >
            Giriş Yap
          </button>
          <button
            type="button"
            onClick={onOpenRegister}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-950/60 active:scale-[0.98]"
          >
            Ücretsiz Başla
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
