import type { BudgetGoal, DebtItem, SavingsGoal, Subscription, Transaction } from '../types/finance';

function makeRelativeDate(daysOffset: number): string {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysOffset);
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(target.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function makeFutureDate(monthsAhead: number): string {
  const now = new Date();
  const target = new Date(
    now.getFullYear(),
    now.getMonth() + monthsAhead,
    Math.min(28, now.getDate())
  );
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(target.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function makeDateInMonth(monthsAgo: number, preferredDay: number): string {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const lastDayOfMonth = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const maxAllowedDay = monthsAgo === 0 ? Math.min(now.getDate(), lastDayOfMonth) : lastDayOfMonth;
  const day = Math.max(1, Math.min(preferredDay, maxAllowedDay));

  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createMockData(): {
  transactions: Transaction[];
  subscriptions: Subscription[];
  budgets: BudgetGoal[];
  savingsGoals: SavingsGoal[];
  debts: DebtItem[];
} {
  const transactions: Transaction[] = [
    // Current month (monthsAgo = 0) — calibrated so Budget Goals show all 3 alert tiers:
    // Yemek: 4900 / 4500 = 109% (red), Ulaşım: 1481 / 1750 = 85% (amber),
    // Eğlence: 1470 / 1600 = 92% (amber), Abonelik: 540 / 1000 = 54% (emerald),
    // Eğitim: 920 / 1500 = 61% (emerald), Diğer: 1430 / 2000 = 72% (emerald)
    {
      id: 'tx_cur_01',
      title: 'KYK Öğrenim Bursu',
      amount: 3000,
      type: 'income',
      category: 'Burs / KYK',
      date: makeDateInMonth(0, 6),
      note: 'Ziraat Bankası otomatik ödeme',
    },
    {
      id: 'tx_cur_02',
      title: 'Aile Harçlığı',
      amount: 5500,
      type: 'income',
      category: 'Harçlık / Aile',
      date: makeDateInMonth(0, 2),
      note: 'Aylık yaşam desteği',
    },
    {
      id: 'tx_cur_03',
      title: 'Freelance Arayüz Tasarımı',
      amount: 4800,
      type: 'income',
      category: 'Freelance',
      date: makeDateInMonth(0, 14),
      note: 'Landing page & Figma teslimatı',
    },
    {
      id: 'tx_cur_04',
      title: 'Özel Ders Geliri (Matematik)',
      amount: 2200,
      type: 'income',
      category: 'Freelance',
      date: makeDateInMonth(0, 21),
      note: '4 saatlik YKS hazırlık dersi',
    },
    {
      id: 'tx_cur_05',
      title: 'Kampüs Yemekhanesi & Migros',
      amount: 1850,
      type: 'expense',
      category: 'Yemek',
      date: makeDateInMonth(0, 5),
      note: 'Aylık temel mutfak alışverişi',
    },
    {
      id: 'tx_cur_06',
      title: 'Espressolab / Kampüs Kahve',
      amount: 640,
      type: 'expense',
      category: 'Yemek',
      date: makeDateInMonth(0, 11),
      note: 'Ders arası kahveler',
    },
    {
      id: 'tx_cur_07',
      title: 'Yemeksepeti Akşam Yemeği',
      amount: 1180,
      type: 'expense',
      category: 'Yemek',
      date: makeDateInMonth(0, 18),
      note: 'Vize haftası siparişleri',
    },
    {
      id: 'tx_cur_08',
      title: 'BİM Haftalık Alışveriş',
      amount: 1230,
      type: 'expense',
      category: 'Yemek',
      date: makeDateInMonth(0, 24),
      note: 'Kahvaltılık & atıştırmalık',
    },
    {
      id: 'tx_cur_09',
      title: 'İstanbulkart Öğrenci Abonman',
      amount: 381,
      type: 'expense',
      category: 'Ulaşım',
      date: makeDateInMonth(0, 3),
      note: 'Aylık mavi kart yenileme',
    },
    {
      id: 'tx_cur_10',
      title: 'Martı / Taksi Paylaşımı',
      amount: 420,
      type: 'expense',
      category: 'Ulaşım',
      date: makeDateInMonth(0, 15),
      note: 'Gece dönüş ulaşımı',
    },
    {
      id: 'tx_cur_11',
      title: 'YHT Ankara–İstanbul Bileti',
      amount: 680,
      type: 'expense',
      category: 'Ulaşım',
      date: makeDateInMonth(0, 22),
      note: 'Hafta sonu aile ziyareti',
    },
    {
      id: 'tx_cur_12',
      title: 'Spotify Öğrenci Planı',
      amount: 59.99,
      type: 'expense',
      category: 'Abonelik',
      date: makeDateInMonth(0, 4),
    },
    {
      id: 'tx_cur_13',
      title: 'YouTube Premium & iCloud+ 200 GB',
      amount: 129.98,
      type: 'expense',
      category: 'Abonelik',
      date: makeDateInMonth(0, 9),
    },
    {
      id: 'tx_cur_14',
      title: 'Netflix & ChatGPT Plus (Ortak)',
      amount: 350.03,
      type: 'expense',
      category: 'Abonelik',
      date: makeDateInMonth(0, 16),
      note: 'Ev arkadaşıyla ortak ödeme',
    },
    {
      id: 'tx_cur_15',
      title: 'Udemy & Teknik Kitaplar',
      amount: 640,
      type: 'expense',
      category: 'Eğitim',
      date: makeDateInMonth(0, 8),
      note: 'TypeScript ve Algoritmalar kitabı',
    },
    {
      id: 'tx_cur_16',
      title: 'Kırtasiye & Fotokopi',
      amount: 280,
      type: 'expense',
      category: 'Eğitim',
      date: makeDateInMonth(0, 19),
      note: 'Final notları çıktısı',
    },
    {
      id: 'tx_cur_17',
      title: 'Sinema & Konser Bileti',
      amount: 820,
      type: 'expense',
      category: 'Eğlence',
      date: makeDateInMonth(0, 13),
      note: 'Kadıköy sahne etkinliği',
    },
    {
      id: 'tx_cur_18',
      title: 'Steam Kış İndirimi',
      amount: 650,
      type: 'expense',
      category: 'Eğlence',
      date: makeDateInMonth(0, 23),
      note: '2 bağımsız oyun',
    },
    {
      id: 'tx_cur_19',
      title: 'Eczane & Kişisel Bakım',
      amount: 580,
      type: 'expense',
      category: 'Diğer',
      date: makeDateInMonth(0, 10),
    },
    {
      id: 'tx_cur_20',
      title: 'Spor Salonu Aylık Üyelik',
      amount: 850,
      type: 'expense',
      category: 'Diğer',
      date: makeDateInMonth(0, 1),
      note: 'Öğrenci kampanyası',
    },

    // Previous month (monthsAgo = 1)
    { id: 'tx_m1_01', title: 'KYK Öğrenim Bursu', amount: 3000, type: 'income', category: 'Burs / KYK', date: makeDateInMonth(1, 6) },
    { id: 'tx_m1_02', title: 'Aile Harçlığı', amount: 5500, type: 'income', category: 'Harçlık / Aile', date: makeDateInMonth(1, 2) },
    { id: 'tx_m1_03', title: 'Freelance Web Bakımı', amount: 3600, type: 'income', category: 'Freelance', date: makeDateInMonth(1, 17) },
    { id: 'tx_m1_04', title: 'Market & Yemek Harcamaları', amount: 4120, type: 'expense', category: 'Yemek', date: makeDateInMonth(1, 12) },
    { id: 'tx_m1_05', title: 'Ulaşım & Abonman', amount: 980, type: 'expense', category: 'Ulaşım', date: makeDateInMonth(1, 4) },
    { id: 'tx_m1_06', title: 'Dijital Abonelikler', amount: 470, type: 'expense', category: 'Abonelik', date: makeDateInMonth(1, 15) },
    { id: 'tx_m1_07', title: 'Ders Kitabı & Notlar', amount: 740, type: 'expense', category: 'Eğitim', date: makeDateInMonth(1, 19) },
    { id: 'tx_m1_08', title: 'Sosyal Etkinlik & Kafe', amount: 1180, type: 'expense', category: 'Eğlence', date: makeDateInMonth(1, 25) },
    { id: 'tx_m1_09', title: 'Spor Salonu & Bakım', amount: 1320, type: 'expense', category: 'Diğer', date: makeDateInMonth(1, 8) },

    // 2 months ago (monthsAgo = 2)
    { id: 'tx_m2_01', title: 'KYK Öğrenim Bursu', amount: 3000, type: 'income', category: 'Burs / KYK', date: makeDateInMonth(2, 6) },
    { id: 'tx_m2_02', title: 'Aile Harçlığı', amount: 5200, type: 'income', category: 'Harçlık / Aile', date: makeDateInMonth(2, 2) },
    { id: 'tx_m2_03', title: 'Freelance Logo & Marka', amount: 5200, type: 'income', category: 'Freelance', date: makeDateInMonth(2, 19) },
    { id: 'tx_m2_04', title: 'Market & Dışarıda Yemek', amount: 3980, type: 'expense', category: 'Yemek', date: makeDateInMonth(2, 14) },
    { id: 'tx_m2_05', title: 'Ulaşım Kartı & Otobüs', amount: 1150, type: 'expense', category: 'Ulaşım', date: makeDateInMonth(2, 9) },
    { id: 'tx_m2_06', title: 'Dijital Abonelikler', amount: 470, type: 'expense', category: 'Abonelik', date: makeDateInMonth(2, 15) },
    { id: 'tx_m2_07', title: 'Eğitim Materyalleri', amount: 1290, type: 'expense', category: 'Eğitim', date: makeDateInMonth(2, 11) },
    { id: 'tx_m2_08', title: 'Hafta Sonu Etkinlikleri', amount: 1410, type: 'expense', category: 'Eğlence', date: makeDateInMonth(2, 22) },

    // 3 months ago (monthsAgo = 3)
    { id: 'tx_m3_01', title: 'KYK Öğrenim Bursu', amount: 3000, type: 'income', category: 'Burs / KYK', date: makeDateInMonth(3, 6) },
    { id: 'tx_m3_02', title: 'Aile Harçlığı', amount: 5000, type: 'income', category: 'Harçlık / Aile', date: makeDateInMonth(3, 2) },
    { id: 'tx_m3_03', title: 'Özel Ders Geliri', amount: 1900, type: 'income', category: 'Freelance', date: makeDateInMonth(3, 18) },
    { id: 'tx_m3_04', title: 'Yemek & Kahve', amount: 3650, type: 'expense', category: 'Yemek', date: makeDateInMonth(3, 13) },
    { id: 'tx_m3_05', title: 'Şehir İçi Ulaşım', amount: 890, type: 'expense', category: 'Ulaşım', date: makeDateInMonth(3, 7) },
    { id: 'tx_m3_06', title: 'Dijital Abonelikler', amount: 470, type: 'expense', category: 'Abonelik', date: makeDateInMonth(3, 15) },
    { id: 'tx_m3_07', title: 'Spor & Kişisel Bakım', amount: 1120, type: 'expense', category: 'Diğer', date: makeDateInMonth(3, 21) },
    { id: 'tx_m3_08', title: 'Konser & Sinema', amount: 940, type: 'expense', category: 'Eğlence', date: makeDateInMonth(3, 24) },

    // 4 months ago (monthsAgo = 4)
    { id: 'tx_m4_01', title: 'KYK Öğrenim Bursu', amount: 3000, type: 'income', category: 'Burs / KYK', date: makeDateInMonth(4, 6) },
    { id: 'tx_m4_02', title: 'Aile Harçlığı', amount: 5000, type: 'income', category: 'Harçlık / Aile', date: makeDateInMonth(4, 2) },
    { id: 'tx_m4_03', title: 'Yaz Stajı Ücreti', amount: 6400, type: 'income', category: 'Freelance', date: makeDateInMonth(4, 25) },
    { id: 'tx_m4_04', title: 'Yemek & Market', amount: 3820, type: 'expense', category: 'Yemek', date: makeDateInMonth(4, 15) },
    { id: 'tx_m4_05', title: 'Ulaşım & Tatil Dönüşü', amount: 1460, type: 'expense', category: 'Ulaşım', date: makeDateInMonth(4, 12) },
    { id: 'tx_m4_06', title: 'Dijital Abonelikler', amount: 420, type: 'expense', category: 'Abonelik', date: makeDateInMonth(4, 15) },
    { id: 'tx_m4_07', title: 'Eğlence & Gezi', amount: 1850, type: 'expense', category: 'Eğlence', date: makeDateInMonth(4, 20) },

    // 5 months ago (monthsAgo = 5)
    { id: 'tx_m5_01', title: 'KYK Öğrenim Bursu', amount: 3000, type: 'income', category: 'Burs / KYK', date: makeDateInMonth(5, 6) },
    { id: 'tx_m5_02', title: 'Aile Harçlığı', amount: 4800, type: 'income', category: 'Harçlık / Aile', date: makeDateInMonth(5, 2) },
    { id: 'tx_m5_03', title: 'Freelance Kod Desteği', amount: 2800, type: 'income', category: 'Freelance', date: makeDateInMonth(5, 16) },
    { id: 'tx_m5_04', title: 'Yemek & Kahve', amount: 3440, type: 'expense', category: 'Yemek', date: makeDateInMonth(5, 10) },
    { id: 'tx_m5_05', title: 'Ulaşım Kartı', amount: 780, type: 'expense', category: 'Ulaşım', date: makeDateInMonth(5, 5) },
    { id: 'tx_m5_06', title: 'Dijital Abonelikler', amount: 420, type: 'expense', category: 'Abonelik', date: makeDateInMonth(5, 15) },
    { id: 'tx_m5_07', title: 'Kırtasiye & Kitap', amount: 610, type: 'expense', category: 'Eğitim', date: makeDateInMonth(5, 19) },
    { id: 'tx_m5_08', title: 'Diğer Harcamalar', amount: 960, type: 'expense', category: 'Diğer', date: makeDateInMonth(5, 23) },
  ];

  const todayDay = new Date().getDate();
  const upcomingDay = (offset: number) => ((todayDay - 1 + offset) % 28) + 1;

  const subscriptions: Subscription[] = [
    {
      id: 'sub_01',
      name: 'Spotify Öğrenci',
      amount: 59.99,
      cycle: 'monthly',
      billingDay: upcomingDay(2),
      category: 'Müzik',
      color: '#10b981',
      active: true,
    },
    {
      id: 'sub_02',
      name: 'YouTube Premium',
      amount: 79.99,
      cycle: 'monthly',
      billingDay: upcomingDay(5),
      category: 'Video & Müzik',
      color: '#f43f5e',
      active: true,
    },
    {
      id: 'sub_03',
      name: 'iCloud+ 200 GB',
      amount: 49.99,
      cycle: 'monthly',
      billingDay: upcomingDay(9),
      category: 'Bulut Depolama',
      color: '#38bdf8',
      active: true,
    },
    {
      id: 'sub_04',
      name: 'Amazon Prime',
      amount: 49.9,
      cycle: 'monthly',
      billingDay: upcomingDay(14),
      category: 'Alışveriş & Video',
      color: '#f59e0b',
      active: true,
    },
    {
      id: 'sub_05',
      name: 'Netflix Standart',
      amount: 229.99,
      cycle: 'monthly',
      billingDay: upcomingDay(18),
      category: 'Dizi & Film',
      color: '#e11d48',
      active: true,
    },
    {
      id: 'sub_06',
      name: 'Canva Pro',
      amount: 1199,
      cycle: 'yearly',
      billingDay: upcomingDay(22),
      category: 'Tasarım & Üretkenlik',
      color: '#8b5cf6',
      active: true,
    },
    {
      id: 'sub_07',
      name: 'Xbox Game Pass',
      amount: 209,
      cycle: 'monthly',
      billingDay: 11,
      category: 'Oyun',
      color: '#14b8a6',
      active: false,
    },
  ];

  const budgets: BudgetGoal[] = [
    { category: 'Yemek', limit: 4500 },
    { category: 'Ulaşım', limit: 1750 },
    { category: 'Abonelik', limit: 1000 },
    { category: 'Eğitim', limit: 1500 },
    { category: 'Eğlence', limit: 1600 },
    { category: 'Diğer', limit: 2000 },
  ];

  const savingsGoals: SavingsGoal[] = [
    {
      id: 'goal_01',
      title: 'MacBook Air M4',
      targetAmount: 42000,
      currentAmount: 24500,
      deadline: makeFutureDate(5),
      color: '#38bdf8',
      icon: 'laptop',
    },
    {
      id: 'goal_02',
      title: 'Acil Durum Fonu',
      targetAmount: 15000,
      currentAmount: 11200,
      deadline: makeFutureDate(3),
      color: '#10b981',
      icon: 'shield',
    },
    {
      id: 'goal_03',
      title: 'Yaz Tatili (Kaş / Fethiye)',
      targetAmount: 12000,
      currentAmount: 5800,
      deadline: makeFutureDate(6),
      color: '#f59e0b',
      icon: 'plane',
    },
    {
      id: 'goal_04',
      title: 'Erasmus / Yüksek Lisans Fonu',
      targetAmount: 18000,
      currentAmount: 18000,
      deadline: makeFutureDate(1),
      color: '#8b5cf6',
      icon: 'graduation',
    },
  ];

  const debts: DebtItem[] = [
    {
      id: 'debt_01',
      personName: 'Ali Yılmaz',
      description: 'Ev internet & elektrik paylaşımı',
      amount: 650,
      direction: 'owed_to_me',
      dueDate: makeRelativeDate(6),
      settled: false,
    },
    {
      id: 'debt_02',
      personName: 'Zeynep Kaya',
      description: 'Kadıköy konser bileti (ortak)',
      amount: 420,
      direction: 'owed_to_me',
      dueDate: makeRelativeDate(12),
      settled: false,
    },
    {
      id: 'debt_03',
      personName: 'Mert Demir',
      description: 'Migros akşam yemeği alışverişi',
      amount: 310,
      direction: 'i_owe',
      dueDate: makeRelativeDate(3),
      settled: false,
    },
    {
      id: 'debt_04',
      personName: 'Selin Arslan',
      description: 'Doğum günü ortak hediye',
      amount: 250,
      direction: 'i_owe',
      dueDate: makeRelativeDate(-5),
      settled: true,
    },
  ];

  return { transactions, subscriptions, budgets, savingsGoals, debts };
}
