# AGENTS.md — FinTrack Geliştirme Kuralları ve Mimari Rehberi

Bu dosya, **FinTrack** projesinde yapay zeka destekli geliştirme (AI-assisted engineering) sırasında uyulan mimari, güvenlik, arayüz ve dağıtım kurallarını tanımlar.

## 1. Proje Özeti ve Teknoloji Yığını
- **Ön Yüz:** React 19, Vite 6, TypeScript (`~5.7`), Tailwind CSS v4 (`@tailwindcss/vite`), Lucide-react, Recharts
- **Arka Yüz / BaaS:** Supabase (PostgreSQL, Auth, Row Level Security, Edge Functions — Deno)
- **Yapay Zeka:** Google Gemini API (`fin-ai` Edge Function üzerinden sohbet + fiş tarama / multimodal Vision + function calling)
- **Dağıtım:** GitHub Pages (GitHub Actions ile `main` dalından otomatik derleme) + PWA (`manifest.webmanifest`, `sw.js`)

## 2. Dizin Yapısı
- `src/App.tsx`: Oturum yönetimi, sekme/görünüm orkestrasyonu, modal state'leri ve `⌘K` komut paleti
- `src/context/DisplayPreferencesContext.tsx`: Para birimi (`TRY`/`USD`/`EUR`), gizlilik modu ve açık/koyu tema (`ThemeMode`) yönetimi
- `src/hooks/useFinanceStore.ts`: Supabase CRUD işlemleri, aylık analitik hesaplamaları, finansal sağlık skoru, akıllı öngörüler ve bildirimler
- `src/lib/supabase.ts`: Ortam değişkenlerinden (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) başlatılan Supabase istemcisi
- `src/components/landing/`: Giriş öncesi ayrı masaüstü (`DesktopLanding.tsx`) ve mobil (`MobileLanding.tsx`) tanıtım sayfaları
- `src/components/auth/AuthPage.tsx`: Kayıt ve giriş ekranı
- `src/components/layout/`: `Header.tsx` (masaüstü üst bar + tema seçici), `Sidebar.tsx` (masaüstü sabit menü + mobil native `<dialog>` çekmece), `MobileBottomNav.tsx`
- `src/components/views/`: `OverviewView`, `TransactionsView`, `SubscriptionsView`, `BudgetsView`, `SavingsView`, `DebtsView`, `CalendarView`, `SimulatorView`
- `src/components/modals/`: Native `<dialog>` tabanlı `TransactionModal` (fiş tarama dahil), `SubscriptionModal`, `SavingsModal`, `DebtModal`
- `src/components/ai/FinAIAssistant.tsx`: Canlı verilere bağlı yapay zeka asistan arayüzü
- `src/components/report/PrintReport.tsx`: A4 PDF yazdırma görünümü (`@media print`)
- `supabase/migrations/`: PostgreSQL şema, kısıt (CHECK/UNIQUE/FK), indeks ve RLS migration dosyaları
- `supabase/seed.sql`: Göreceli tarihli örnek veri (seed) betiği
- `supabase/functions/fin-ai/index.ts`: Gemini sohbet, ajan araçları ve fiş tarama Edge Function kaynak kodu
- `docs/ai-prompts/fin-ai-system-prompt.md`: Üretimde kullanılan sistem prompt'u, araç şemaları ve fiş tarama prompt'u

## 3. Güvenlik ve Veritabanı Kuralları (Zorunlu)
1. **Sır / Anahtar Yönetimi:**
   - İstemci koduna (`src/`, `public/`, `index.html`) kesinlikle `GEMINI_API_KEY`, `service_role` anahtarı, parola veya gerçek ortam anahtarı yazılmaz.
   - Ön yüz yalnızca `.env` içindeki `VITE_SUPABASE_URL` ve `VITE_SUPABASE_PUBLISHABLE_KEY` değişkenlerini okur.
   - `GEMINI_API_KEY` yalnızca Supabase Edge Function secret olarak saklanır.
2. **PostgreSQL & RLS:**
   - Tüm `public.*` tablolarında `ENABLE ROW LEVEL SECURITY` açık olmalıdır.
   - `anon` rolünün tüm yetkileri kaldırılır (`REVOKE ALL ... FROM anon`).
   - Her tabloda `SELECT`, `INSERT`, `UPDATE`, `DELETE` için `TO authenticated` ve `(SELECT auth.uid()) = user_id` koşullu politikalar tanımlanır.
   - Sık sorgulanan `user_id` ve tarih/durum kolonlarına B-tree indeks eklenir.
3. **Edge Function Güvenliği:**
   - `fin-ai` fonksiyonu `verify_jwt = true` ile dağıtılır ve her istekte `Authorization: Bearer <jwt>` üzerinden `supabase.auth.getUser()` ile kimlik doğrulanır.

## 4. Arayüz ve Modern Web Standartları
- **Dil ve Para Birimi:** Arayüz tamamen Türkçedir; ana para birimi `₺ (TRY)` olup `USD` ve `EUR` dönüşümü desteklenir. Sayısal değerlerde `tabular-nums` kullanılır.
- **Tema Sistemi (Açık / Koyu Mod):**
  - `index.html` içinde FOUC önleyici senkron `<script>` ile `<meta name="color-scheme">` ve `document.documentElement.dataset.theme` ayarlanır.
  - Açık mod CSS geçersiz kılmaları `@media screen` içinde tutulur; `@media print` (`PrintReport`) bozulmaz.
  - Masaüstünde tema seçici üst barda (`Header.tsx`), mobilde hamburger menüsünün (`Sidebar.tsx`) içindedir.
- **Mobil UX ve iOS Safari Kuralları:**
  - Mobil hamburger menü ve modallar native `<dialog>` ile (`showModal()` / `close()`) çalışır; `closedby="any"` desteklemeyen tarayıcılar için pointer-based light-dismiss fallback korunur.
  - `@media (max-width: 639px)` altında `.fin-input` için `font-size: 16px` korunur (iOS Safari otomatik yakınlaştırmayı engellemek için).
  - `input[type="date"].fin-input` ve `select.fin-input` kuralları eşit yükseklik, `appearance: none` ve `::-webkit-date-and-time-value` hizalamasıyla normalize edilir.
  - İşlem tablosu `@container (width < 640px)` ile kompakt kart düzenine döner.
- **Etkileşim ve Erişilebilirlik:**
  - Form doğrulaması `:user-invalid` / `:user-valid` ve `aria-invalid` ile yapılır.
  - Silme gibi geri alınamaz aksiyonlarda `ConfirmDialog` kullanılır.
  - Animasyonlar `@media (prefers-reduced-motion: no-preference)` içinde tanımlanır.

## 5. FinAI Tasarım Kuralları
- Her zaman canlı Supabase verileri üzerinden yanıt üretilir; modelden uydurma sayı üretmemesi istenir.
- Araç çağırma (function calling) sadece 4 güvenli işlemle sınırlıdır: `add_transaction`, `contribute_savings_goal`, `update_budget_limit`, `add_subscription`.
- Geçici `503` / `429` / `404` hatalarına karşı sıralı model fallback dizisi (`GEMINI_MODELS`) kullanılır.

## 6. Derleme ve Kontrol
- Değişiklik sonrası mutlaka `npm run build` (`tsc -b && vite build`) çalıştırılır ve sıfır hata ile tamamlandığı doğrulanır.
- GitHub Pages yayını için `.github/workflows/deploy.yml` kullanılır; `dist/` klasörü veya `.env` dosyaları depoya/arşive eklenmez.
