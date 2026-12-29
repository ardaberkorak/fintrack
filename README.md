# FinTrack — Kişisel Finans, Bütçe ve Abonelik Takip Paneli

FinTrack; bireylerin ve öğrencilerin gelir-gider hareketlerini, düzenli aboneliklerini, kategori bazlı bütçe limitlerini, tasarruf hedeflerini (kumbaralarını), borç/alacak kayıtlarını ve ödeme takvimini tek ekranda yönetmesini sağlayan modern, koyu/açık tema destekli ve mobil öncelikli (PWA) bir kişisel finans uygulamasıdır.

- **Canlı Adres:** https://ardaberkorak.github.io/fintrack/
- **Kaynak Depo:** https://github.com/ardaberkorak/fintrack

---

## 1. Proje Özeti

FinTrack ile kullanıcılar kendi güvenli hesaplarıyla giriş yapıp yalnızca kendilerine ait finansal verileri yönetebilir:

- **Giriş Öncesi Tanıtım Sayfası:** Masaüstü ve mobil için ayrı tasarlanmış tanıtım sayfaları (`DesktopLanding` / `MobileLanding`).
- **Genel Bakış Paneli:** Toplam bakiye, dönem geliri/gideri, abonelik yükü, 0–100 arası **Finansal Sağlık Skoru** göstergesi, akıllı öngörüler, Çubuk/Alan (Bar/Area) karşılaştırma grafiği ve kategori bazlı Donut grafik.
- **İşlemler (CRUD):** Gelir/gider ekleme, düzenleme, silme, anlık arama, tür/kategori filtreleme, CSV dışa aktarma ve **AI Fiş Tarama**.
- **Abonelikler:** Aylık/yıllık abonelik normalizasyonu, yenileme geri sayımı, iptal/yeniden aktifleştirme ve tek tıkla **"Ödendi İşle"** aksiyonu.
- **Bütçe Hedefleri:** Kategori bazlı aylık limitler; **%80** aşımında sarı, **%100** aşımında kırmızı uyarı ve satır içi limit düzenleme.
- **Tasarruf Hedefleri (Kumbara):** Hedef ilerleme çubukları, kalan tutar/aylık hedef hesabı ve hızlı katkı ekleme.
- **Borç / Alacak Takibi:** Kişi bazlı alacak/borç kayıtları, vade tarihi ve kapatma sırasında isteğe bağlı otomatik işlem oluşturma.
- **Ödeme Takvimi:** Ay bazında gelir, gider ve abonelik yenileme günlerini tek ekranda görüntüleme; güne tıklayarak hızlı işlem ekleme.
- **Birikim Simülatörü:** Bileşik getiri projeksiyonu ve günlük alışkanlıkların 1/3 yıllık maliyet etkisi.
- **FinAI (Yapay Zeka Finans Asistanı):** Supabase Edge Function + Google Gemini API üzerinden canlı verilere bağlı sohbet, fiş fotoğrafından otomatik gider çıkarma (Gemini Vision) ve 4 ajan aracıyla doğrudan işlem/kumbara/bütçe/abonelik güncelleme.
- **Ek Özellikler:** `TRY / USD / EUR` canlı kur dönüştürücü, Gizlilik Modu (`₺ •••••`), `⌘K / Ctrl+K` Komut Paleti, Bildirim Merkezi, A4 **PDF Rapor** yazdırma görünümü, **Açık Mod / Koyu Mod** seçici (masaüstünde üst barda, mobilde hamburger menüsünde) ve Ana Ekrana Ekleme (**PWA**).

---

## 2. Teknoloji Yığını

| Katman | Teknolojiler |
| :--- | :--- |
| **Dil** | TypeScript (`~5.7`), SQL (PostgreSQL), CSS |
| **Ön Yüz (Frontend)** | React 19, Vite 6, Tailwind CSS v4, Lucide-react, Recharts |
| **Veritabanı & Kimlik Doğrulama** | Supabase PostgreSQL + Supabase Auth + Row Level Security (RLS) |
| **Arka Yüz (Backend / Serverless)** | Supabase Edge Functions (Deno runtime) — `fin-ai` |
| **Yapay Zeka API** | Google Gemini API (`generateContent`, multimodal Vision + function calling, model fallback zinciri) |
| **Harici Kur API** | Open Exchange Rates (`https://open.er-api.com/v6/latest/TRY`, ağ hatasında yedek kurlar) |
| **Dağıtım & CI/CD** | GitHub Actions + GitHub Pages, PWA Service Worker (`sw.js`) |

---

## 3. Gereksinimler

Projeyi yerel bilgisayarınızda çalıştırmak için aşağıdakiler gereklidir:

- **Node.js:** `22.x` veya üzeri (önerilen: LTS `22+`; geliştirme ortamında `v25.6.1` ile doğrulanmıştır)
- **npm:** `10.x` veya üzeri
- **Supabase Hesabı / Projesi:** Ücretsiz katman yeterlidir (PostgreSQL + Auth + Edge Functions)
- **Supabase CLI** *(opsiyonel, Edge Function ve migration komutları için)*: `npx supabase --version`
- **Google AI Studio (Gemini) API Anahtarı** *(opsiyonel — sadece FinAI sohbet ve fiş tarama özellikleri için gereklidir)*

---

## 4. Kurulum Adımları

1. Depoyu veya arşiv klasörünü açın ve proje kök dizinine geçin:
   ```bash
   cd fintrack-proje
   ```

2. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
   *(CI ortamında temiz kurulum için `npm ci` kullanabilirsiniz.)*

3. Ortam değişkeni dosyasını oluşturun:
   ```bash
   cp .env.example .env
   ```
   Ardından `.env` dosyasını açıp kendi Supabase proje değerlerinizi girin (detaylar bir sonraki bölümde).

---

## 5. Ortam Değişkenleri

Örnek dosya: [`.env.example`](./.env.example)

| Değişken | Nerede Tanımlanır? | Ne İşe Yarar? | Nereden Alınır? |
| :--- | :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | `.env` (yerel) ve GitHub Actions `vars`/`secrets` | Ön yüzün bağlanacağı Supabase proje adresi (`https://<ref>.supabase.co`). | Supabase Dashboard → **Project Settings → Data API / API** |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `.env` (yerel) ve GitHub Actions `vars`/`secrets` | İstemci tarafında güvenle kullanılabilen herkese açık anahtar (RLS koruması altında çalışır). | Supabase Dashboard → **Project Settings → API Keys** (`Publishable key` veya `anon` key) |
| `GEMINI_API_KEY` | **Yalnızca Supabase Edge Function Secret** (ön yüze/git'e kesinlikle eklenmez!) | `fin-ai` Edge Function'ın Gemini sohbet ve fiş tarama (Vision) isteklerini yetkilendirmesi için kullanılır. | Google AI Studio → **Get API key** (`https://aistudio.google.com/apikey`) |

> **Önemli:** `.env` dosyası `.gitignore` içindedir ve proje arşivine (`.zip`) dahil edilmemiştir. Ön yüzde `VITE_SUPABASE_URL` veya `VITE_SUPABASE_PUBLISHABLE_KEY` tanımlanmazsa uygulama başlangıçta açıklayıcı bir hata mesajı gösterir.

---

## 6. Veritabanı ve Arka Yüz Kurulumu

### 6.1. SQL Migration'ların Uygulanması

Şema dosyaları `supabase/migrations/` klasöründe kronolojik sırayla yer alır:

1. `20261229001152_create_fintrack_tables_and_rls.sql` — `transactions`, `subscriptions`, `budgets` tabloları, kısıtlar, indeksler ve RLS politikaları
2. `20261229002235_create_savings_goals_table_and_rls.sql` — `savings_goals` tablosu ve RLS politikaları
3. `20261229014933_create_debts_table_and_rls.sql` — `debts` tablosu ve RLS politikaları

**Yöntem A — Supabase Dashboard (En Kolay):**
1. Supabase Dashboard → **SQL Editor** ekranını açın.
2. Yukarıdaki 3 `.sql` dosyasını sırayla yapıştırıp **Run** ile çalıştırın.

**Yöntem B — Supabase CLI:**
```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

> **Güvenlik:** Tüm tablolarda **Row Level Security (RLS)** etkindir, `anon` rolünün erişimi kaldırılmıştır ve her kullanıcı yalnızca `auth.uid() = user_id` olan kendi satırlarını okuyabilir/değiştirebilir.

### 6.2. Örnek Verilerin (Seed) Yüklenmesi

1. Önce uygulama üzerinden yeni bir kullanıcı hesabı oluşturun (veya Supabase Dashboard → **Authentication → Users** üzerinden ekleyin).
2. [`supabase/seed.sql`](./supabase/seed.sql) dosyasını Supabase **SQL Editor** içinde açın.
3. İsterseniz `target_email` değişkenine hedef kullanıcının e-postasını yazın (boş bırakırsanız `auth.users` içindeki en son oluşturulan kullanıcı seçilir).
4. **Run** butonuna basın. Betik göreceli tarihlerle (`current_date - interval '...'`) bütçe hedefleri, abonelikler, tasarruf hedefleri, borç/alacaklar ve gelir/gider işlemlerini yükler.

### 6.3. FinAI Edge Function Kurulumu (Opsiyonel — AI Asistan & Fiş Tarama)

`supabase/functions/fin-ai/index.ts` fonksiyonunu kendi Supabase projenize dağıtmak için:

```bash
npx supabase secrets set GEMINI_API_KEY=YOUR_GOOGLE_AI_STUDIO_API_KEY
npx supabase functions deploy fin-ai
```

Fonksiyon `verify_jwt = true` olarak yapılandırılmıştır ([`supabase/config.toml`](./supabase/config.toml)); yalnızca oturum açmış kullanıcıların geçerli JWT belirteçleriyle çağrılabilir.

Kullanılan sistem prompt'u, model fallback listesi ve araç tanımları [`docs/ai-prompts/fin-ai-system-prompt.md`](./docs/ai-prompts/fin-ai-system-prompt.md) dosyasında belgelenmiştir.

---

## 7. Çalıştırma

Geliştirme sunucusunu başlatmak için:

```bash
npm run dev
```

Varsayılan olarak uygulama **`http://localhost:5173`** adresinde açılır (port doluysa Vite bir sonraki uygun portu terminalde gösterir).

---

## 8. Build / Derleme

TypeScript tip kontrolü ve üretim derlemesi almak için:

```bash
npm run build
```

Üretim çıktısı `./dist/` klasörüne oluşturulur. Derlenen uygulamayı yerel olarak önizlemek için:

```bash
npm run preview
```

---

## 9. Deploy (Yayınlama)

Uygulama **GitHub Actions** ([`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml)) aracılığıyla **GitHub Pages** üzerinde yayınlanır:

1. GitHub deposunda **Settings → Secrets and variables → Actions** bölümüne gidin.
2. **Variables** (veya Secrets) sekmesinde şu iki değişkeni tanımlayın:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
3. **Settings → Pages → Build and deployment → Source** seçeneğini **GitHub Actions** yapın.
4. `main` dalına her `push` işleminde (veya Actions sekmesinden manuel tetiklendiğinde) Node.js 22 üzerinde `npm ci && npm run build` çalışır ve `./dist` çıktısı GitHub Pages'e dağıtılır.
5. `vite.config.ts` içinde `base: './'` ayarı bulunduğu için uygulama alt dizinlerde (`/fintrack/`) sorunsuz çalışır.

---

## 10. Test ve Doğrulama

Bu projede ayrı bir Jest/Vitest birim test paketi bulunmamaktadır; doğrulama aşağıdaki adımlarla gerçekleştirilir:

1. **TypeScript Tip Kontrolü ve Derleme Doğrulaması:**
   ```bash
   npx tsc -b --noEmit
   npm run build
   ```
2. **RLS Güvenlik Testi:**
   - İki farklı kullanıcı hesabı oluşturup her birine işlem ekleyerek kullanıcıların yalnızca kendi kayıtlarını gördüğünü doğrulayın.
   - `anon` anahtarıyla (JWT olmadan) `transactions`, `subscriptions`, `budgets`, `savings_goals`, `debts` tablolarına istek atıldığında veri dönmediğini doğrulayın.
3. **FinAI Edge Function Testi (opsiyonel):**
   - Giriş yaptıktan sonra sağ alttaki **FinAI** butonuna basıp *"Bu ayki finansal durumumu özetle"* sorusunu sorun veya bir fiş fotoğrafı taratın.
4. **Görsel ve Mobil Doğrulama:**
   - Açık/koyu tema geçişini masaüstü üst barda ve mobil hamburger menüsünde test edin.
   - Yeni İşlem Ekle modalında tarih/kategori alanlarını ve `@container` tablo kartlarını dar ekran genişliklerinde (`<= 639px`) kontrol edin.

---

## 11. Bilinen Sorunlar ve Kısıtlar

- **E-posta Doğrulama Ayarı:** Supabase'in varsayılan e-posta gönderim limiti düşüktür; test/demo sırasında **Authentication → Providers → Email** altındaki *Confirm email* ayarının ihtiyacınıza göre yapılandırılması gerekebilir.
- **Sızdırılmış Parola Koruması (`auth_leaked_password_protection`):** Supabase Advisor bu ayarın ücretsiz planda / varsayılan yapılandırmada kapalı olduğunu bildirebilir; ücretli/uygun planda Dashboard üzerinden açılması önerilir.
- **Gemini API Yoğunluk / Kota Limitleri:** Ücretsiz Gemini anahtarlarında geçici `503` veya `429` hataları oluşabilir; `fin-ai` fonksiyonu bunu azaltmak için 5 modelli fallback zinciri kullanır ancak tüm modeller yoğun olursa kullanıcıya açıklayıcı hata mesajı gösterilir.
- **Döviz Kurları:** Canlı kur verisi `open.er-api.com` servisinden alınır; çevrimdışı/erişim hatası durumunda `src/context/DisplayPreferencesContext.tsx` içindeki yaklaşık yedek kurlar kullanılır.
- **Yerel Otomatik Test Paketi:** Birim/E2E test otomasyonu (Vitest/Playwright) henüz eklenmemiştir.
- **PWA Önbelleği:** Yeni sürüm yayınlandıktan sonra eski Service Worker önbelleği nedeniyle değişikliklerin görünmesi için tarayıcıda yenileme veya site verisi temizliği gerekebilir.
- **Simülatör Hesaplamaları:** Birikim Simülatörü enflasyondan arındırılmamış, bilgilendirme amaçlı bileşik getiri senaryoları üretir; yatırım tavsiyesi niteliği taşımaz.

---

## 12. Ekip ve İş Bölümü

**Grup Adı:** Fintrack

| Üye | Bölüm | Rol ve Sorumluluklar |
| :--- | :--- | :--- |
| **Arda Berk Orak** | Ön-Yüz Yazılım Geliştirme | Sistem mimarisi, Supabase PostgreSQL şema & Row Level Security (RLS) tasarımı, FinAI Edge Function & Gemini Vision entegrasyonu, GitHub Pages CI/CD kurulumu ve mobil/PWA optimizasyonu |
| **Şevval Aksu** | Ön-Yüz Yazılım Geliştirme | Kullanıcı deneyimi ve arayüz tasarımı (açık/koyu tema, tanıtım sayfaları, grafik ve kart görünümleri), finansal modül geliştirmeleri (bütçe hedefleri, abonelikler, tasarruf/borç takibi, simülatör), test/doğrulama ve proje dokümantasyonu |

> **YZ Destekli Geliştirme Notu:** Geliştirme sırasında kullanılan mimari/güvenlik kuralları [`AGENTS.md`](./AGENTS.md) dosyasında, FinAI üretim prompt'ları ve araç şemaları [`docs/ai-prompts/fin-ai-system-prompt.md`](./docs/ai-prompts/fin-ai-system-prompt.md) dosyasında yer almaktadır.
