-- FinTrack örnek veri (seed) betiği
-- Kullanım:
--   1. Önce uygulamadan veya Supabase Dashboard -> Authentication -> Users üzerinden bir kullanıcı oluşturun.
--   2. Bu dosyayı Supabase SQL Editor içinde çalıştırın.
--   3. Belirli bir e-posta adresine veri yüklemek için aşağıdaki `target_email` değişkenini güncelleyin;
--      boş bırakırsanız auth.users tablosundaki en son oluşturulan kullanıcıya yüklenir.
-- Not: Bu betik idempotent davranmaya çalışır; kullanıcının mevcut kayıtları varsa tekrar ekleme yapmaz.

do $$
declare
  target_email text := ''; -- Örnek: 'ornek@kullanici.com' (boş ise en son kullanıcı seçilir)
  v_user_id uuid;
begin
  if target_email <> '' then
    select id into v_user_id
    from auth.users
    where lower(email) = lower(target_email)
    limit 1;
  else
    select id into v_user_id
    from auth.users
    order by created_at desc
    limit 1;
  end if;

  if v_user_id is null then
    raise notice 'Seed atlandı: auth.users içinde uygun kullanıcı bulunamadı. Önce bir kullanıcı oluşturun.';
    return;
  end if;

  -- Örnek Bütçe Hedefleri
  insert into public.budgets (user_id, category, monthly_limit) values
    (v_user_id, 'Yemek', 4500),
    (v_user_id, 'Ulaşım', 1200),
    (v_user_id, 'Abonelik', 650),
    (v_user_id, 'Eğitim', 1500),
    (v_user_id, 'Eğlence', 1800),
    (v_user_id, 'Diğer', 1000)
  on conflict (user_id, category) do nothing;

  -- Örnek Abonelikler
  if not exists (select 1 from public.subscriptions where user_id = v_user_id) then
    insert into public.subscriptions (user_id, name, amount, cycle, billing_day, category, color, active) values
      (v_user_id, 'Spotify Öğrenci', 59.99, 'monthly', 5, 'Müzik', '#10b981', true),
      (v_user_id, 'YouTube Premium', 79.99, 'monthly', 12, 'Video & Müzik', '#f43f5e', true),
      (v_user_id, 'iCloud+ 50GB', 39.99, 'monthly', 18, 'Bulut Depolama', '#38bdf8', true),
      (v_user_id, 'Netflix Temel', 149.99, 'monthly', 22, 'Dizi & Film', '#ec4899', true),
      (v_user_id, 'GitHub Pro', 480.00, 'yearly', 10, 'Geliştirici', '#8b5cf6', true),
      (v_user_id, 'Amazon Prime', 49.00, 'monthly', 27, 'Alışveriş & Video', '#f59e0b', true);
  end if;

  -- Örnek Tasarruf Hedefleri
  if not exists (select 1 from public.savings_goals where user_id = v_user_id) then
    insert into public.savings_goals (user_id, title, target_amount, current_amount, deadline, color, icon) values
      (v_user_id, 'Acil Durum Fonu', 20000, 8500, (current_date + interval '180 days')::date, '#10b981', 'shield'),
      (v_user_id, 'Yeni Dizüstü Bilgisayar', 42000, 14200, (current_date + interval '240 days')::date, '#38bdf8', 'laptop'),
      (v_user_id, 'Yaz Tatili', 15000, 6200, (current_date + interval '150 days')::date, '#f59e0b', 'plane');
  end if;

  -- Örnek Borç / Alacak Kayıtları
  if not exists (select 1 from public.debts where user_id = v_user_id) then
    insert into public.debts (user_id, person_name, description, amount, direction, due_date, settled) values
      (v_user_id, 'Caner', 'Ortak akşam yemeği hesabı', 380, 'owed_to_me', (current_date + interval '7 days')::date, false),
      (v_user_id, 'Elif', 'Konser bileti payı', 650, 'owed_to_me', (current_date + interval '14 days')::date, false),
      (v_user_id, 'Mert', 'Kırtasiye / fotokopi ücreti', 145, 'i_owe', (current_date + interval '5 days')::date, false);
  end if;

  -- Örnek Gelir / Gider İşlemleri (göreceli tarihlerle)
  if not exists (select 1 from public.transactions where user_id = v_user_id) then
    insert into public.transactions (user_id, title, amount, type, category, date, note) values
      -- Bu ay
      (v_user_id, 'KYK Bursu', 3000, 'income', 'Burs / KYK', (current_date - interval '2 days')::date, 'Aylık düzenli burs'),
      (v_user_id, 'Aile Harçlığı', 5500, 'income', 'Harçlık / Aile', (current_date - interval '5 days')::date, 'Aylık transfer'),
      (v_user_id, 'Freelance Arayüz İşi', 4200, 'income', 'Freelance', (current_date - interval '9 days')::date, 'Landing page tasarımı'),
      (v_user_id, 'Migros Market Alışverişi', 1240.50, 'expense', 'Yemek', (current_date - interval '1 day')::date, 'Haftalık gıda'),
      (v_user_id, 'Kampüs Yemekhane & Kahve', 460, 'expense', 'Yemek', (current_date - interval '3 days')::date, 'Hafta içi öğünler'),
      (v_user_id, 'İstanbulkart Abonman', 380, 'expense', 'Ulaşım', (current_date - interval '4 days')::date, 'Öğrenci aylık kart'),
      (v_user_id, 'Teknik Kitap & Notlar', 690, 'expense', 'Eğitim', (current_date - interval '6 days')::date, 'Ders kaynakları'),
      (v_user_id, 'Sinema & Arkadaş Buluşması', 520, 'expense', 'Eğlence', (current_date - interval '7 days')::date, 'Hafta sonu'),
      (v_user_id, 'Spotify Öğrenci', 59.99, 'expense', 'Abonelik', (current_date - interval '8 days')::date, 'Otomatik çekim'),
      (v_user_id, 'YouTube Premium', 79.99, 'expense', 'Abonelik', (current_date - interval '10 days')::date, 'Otomatik çekim'),
      (v_user_id, 'Eczane & Kişisel Bakım', 340, 'expense', 'Diğer', (current_date - interval '11 days')::date, 'Vitamin ve bakım'),
      (v_user_id, 'Restoran Akşam Yemeği', 890, 'expense', 'Yemek', (current_date - interval '12 days')::date, 'Arkadaşlarla yemek'),
      -- Geçen ay
      (v_user_id, 'KYK Bursu', 3000, 'income', 'Burs / KYK', (current_date - interval '32 days')::date, 'Önceki ay'),
      (v_user_id, 'Aile Harçlığı', 5500, 'income', 'Harçlık / Aile', (current_date - interval '35 days')::date, 'Önceki ay'),
      (v_user_id, 'Market & Kahve', 2150, 'expense', 'Yemek', (current_date - interval '34 days')::date, 'Aylık özet'),
      (v_user_id, 'Ulaşım Kartı & Taksi', 640, 'expense', 'Ulaşım', (current_date - interval '37 days')::date, 'Aylık özet'),
      (v_user_id, 'Online Kurs Ücreti', 490, 'expense', 'Eğitim', (current_date - interval '40 days')::date, 'Udemy / sertifika'),
      (v_user_id, 'Dijital Abonelikler', 378.96, 'expense', 'Abonelik', (current_date - interval '42 days')::date, 'Aylık abonelikler'),
      (v_user_id, 'Konser & Etkinlik', 850, 'expense', 'Eğlence', (current_date - interval '44 days')::date, 'Hafta sonu'),
      -- 2 ay önce
      (v_user_id, 'KYK Bursu', 3000, 'income', 'Burs / KYK', (current_date - interval '62 days')::date, '2 ay önce'),
      (v_user_id, 'Aile Harçlığı', 5200, 'income', 'Harçlık / Aile', (current_date - interval '65 days')::date, '2 ay önce'),
      (v_user_id, 'Freelance Destek', 2500, 'income', 'Freelance', (current_date - interval '68 days')::date, 'Küçük proje'),
      (v_user_id, 'Gıda & Dışarıda Yemek', 2480, 'expense', 'Yemek', (current_date - interval '64 days')::date, '2 ay önce'),
      (v_user_id, 'Toplu Taşıma', 420, 'expense', 'Ulaşım', (current_date - interval '66 days')::date, '2 ay önce'),
      (v_user_id, 'Kırtasiye & Kitap', 780, 'expense', 'Eğitim', (current_date - interval '70 days')::date, 'Dönem başı');
  end if;

  raise notice 'FinTrack örnek verileri başarıyla yüklendi (user_id: %).', v_user_id;
end $$;
