import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const EXPENSE_CATEGORIES = ["Yemek", "Ulaşım", "Abonelik", "Eğitim", "Eğlence", "Diğer"];
const INCOME_CATEGORIES = ["Burs / KYK", "Harçlık / Aile", "Freelance", "Diğer"];

const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.0-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
];

const SUB_COLORS = ["#10b981", "#f43f5e", "#38bdf8", "#8b5cf6", "#f59e0b", "#ec4899", "#14b8a6"];

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

function formatTRY(n: number): string {
  return `₺${Number(n).toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

async function callGeminiWithFallback(geminiApiKey: string, bodyObj: Record<string, unknown>) {
  const requestBody = JSON.stringify(bodyObj);
  let lastError = "";

  for (const model of GEMINI_MODELS) {
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const res = await fetch(geminiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": geminiApiKey,
      },
      body: requestBody,
    });

    const parsed = await res.json().catch(() => null);
    if (res.ok) {
      return { ok: true as const, model, data: parsed };
    }

    lastError = parsed?.error?.message || `HTTP ${res.status}`;
    if (res.status !== 503 && res.status !== 429 && res.status !== 404) {
      break;
    }
  }

  return { ok: false as const, error: lastError };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ ok: false, error: "Sadece POST istekleri destekleniyor." }, 405);
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return jsonResponse({ ok: false, error: "Yetkisiz istek. Lütfen giriş yapın." }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return jsonResponse({ ok: false, error: "Oturum doğrulanamadı." }, 401);
    }

    const geminiApiKey = Deno.env.get("GEMINI_API_KEY");
    if (!geminiApiKey) {
      return jsonResponse({
        ok: false,
        code: "MISSING_API_KEY",
        error:
          "Gemini API anahtarı henüz Supabase Secrets alanına eklenmedi. Ücretsiz anahtarınızı ekleyince FinAI anında aktif olacaktır.",
      });
    }

    const payload = await req.json().catch(() => ({}));
    const todayISO = new Date().toISOString().slice(0, 10);

    // MODE 1: Receipt / Invoice Image Scanner (Gemini Vision)
    if (payload?.mode === "scan_receipt") {
      const imageBase64 = typeof payload?.imageBase64 === "string" ? payload.imageBase64 : "";
      const mimeType =
        typeof payload?.mimeType === "string" && payload.mimeType.startsWith("image/")
          ? payload.mimeType
          : "image/jpeg";

      if (!imageBase64 || imageBase64.length < 100) {
        return jsonResponse({
          ok: false,
          code: "INVALID_IMAGE",
          error: "Geçerli bir fiş görseli yüklenemedi.",
        });
      }

      const scanPrompt = [
        `Bu bir alışveriş/restoran/kafe fişi, makbuzu veya fatura görselidir. Bugünün tarihi: ${todayISO}.`,
        `Görseldeki bilgileri çıkar ve YALNIZCA aşağıdaki JSON şemasına uyan geçerli bir JSON nesnesi döndür:`,
        `{`,
        `  "title": "İşletme adı veya kısa açıklama (en fazla 50 karakter)",`,
        `  "amount": 123.45,`,
        `  "date": "YYYY-MM-DD (okunamıyorsa ${todayISO})",`,
        `  "category": "Yemek | Ulaşım | Abonelik | Eğitim | Eğlence | Diğer",`,
        `  "note": "Varsa 1-2 önemli ürün özeti veya kısa not"`,
        `}`,
        `Önemli: Toplam ödenecek tutarı (TOPLAM / GENEL TOPLAM / KDV DAHİL) al. Sadece tek bir JSON döndür.`,
      ].join("\n");

      const scanResult = await callGeminiWithFallback(geminiApiKey, {
        contents: [
          {
            role: "user",
            parts: [
              { text: scanPrompt },
              { inlineData: { mimeType, data: imageBase64 } },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 512,
          responseMimeType: "application/json",
        },
      });

      if (!scanResult.ok) {
        return jsonResponse({
          ok: false,
          code: "GEMINI_ERROR",
          error: `Fiş okunamadı: ${scanResult.error}`,
        });
      }

      const rawText: string =
        scanResult.data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      let parsedReceipt: Record<string, unknown> | null = null;
      try {
        const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
        parsedReceipt = JSON.parse(cleaned);
      } catch {
        parsedReceipt = null;
      }

      const amount = Number(
        String(parsedReceipt?.amount ?? "")
          .replace(/[^0-9.,]/g, "")
          .replace(",", ".")
      );

      if (!parsedReceipt || !Number.isFinite(amount) || amount <= 0) {
        return jsonResponse({
          ok: false,
          code: "SCAN_FAILED",
          error:
            "Fişteki toplam tutar net okunamadı. Daha aydınlık ve düz bir fotoğraf deneyin.",
        });
      }

      const rawCat = String(parsedReceipt.category ?? "Diğer");
      const category = EXPENSE_CATEGORIES.includes(rawCat) ? rawCat : "Diğer";
      const rawDate = String(parsedReceipt.date ?? todayISO);
      const validDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : todayISO;

      return jsonResponse({
        ok: true,
        model: scanResult.model,
        receipt: {
          title: String(parsedReceipt.title ?? "Fiş Harcaması").trim().slice(0, 60),
          amount: Number(amount.toFixed(2)),
          date: validDate,
          category,
          note: String(parsedReceipt.note ?? "AI fiş taraması ile okundu").trim().slice(0, 120),
        },
      });
    }

    // MODE 2: Full Agentic Chat
    const rawMessages: ChatMessage[] = Array.isArray(payload?.messages) ? payload.messages : [];
    const messages = rawMessages
      .filter(
        (m) =>
          m &&
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string" &&
          m.content.trim().length > 0
      )
      .slice(-12);

    if (messages.length === 0) {
      return jsonResponse({ ok: false, error: "Lütfen bir soru yazın." }, 400);
    }

    const [txRes, subRes, budRes, goalRes, debtRes] = await Promise.all([
      supabase
        .from("transactions")
        .select("title, amount, type, category, date, note")
        .eq("user_id", user.id)
        .order("date", { ascending: false })
        .limit(120),
      supabase
        .from("subscriptions")
        .select("name, amount, cycle, billing_day, category, active")
        .eq("user_id", user.id),
      supabase
        .from("budgets")
        .select("category, monthly_limit")
        .eq("user_id", user.id),
      supabase
        .from("savings_goals")
        .select("id, title, target_amount, current_amount, deadline")
        .eq("user_id", user.id),
      supabase
        .from("debts")
        .select("person_name, description, amount, direction, due_date, settled")
        .eq("user_id", user.id),
    ]);

    const txs = txRes.data ?? [];
    const subs = subRes.data ?? [];
    const buds = budRes.data ?? [];
    const goals = goalRes.data ?? [];
    const debts = debtRes.data ?? [];

    const currentMonthKey = todayISO.slice(0, 7);

    let totalIncomeAll = 0;
    let totalExpenseAll = 0;
    let monthIncome = 0;
    let monthExpense = 0;
    const monthCatTotals: Record<string, number> = {};

    for (const t of txs) {
      const amt = Number(t.amount);
      if (t.type === "income") {
        totalIncomeAll += amt;
        if (String(t.date).startsWith(currentMonthKey)) monthIncome += amt;
      } else {
        totalExpenseAll += amt;
        if (String(t.date).startsWith(currentMonthKey)) {
          monthExpense += amt;
          monthCatTotals[t.category] = (monthCatTotals[t.category] ?? 0) + amt;
        }
      }
    }

    const totalBalance = totalIncomeAll - totalExpenseAll;
    const monthNet = monthIncome - monthExpense;
    const activeSubs = subs.filter((s) => s.active);
    const monthlySubCost = activeSubs.reduce(
      (sum, s) => sum + (s.cycle === "yearly" ? Number(s.amount) / 12 : Number(s.amount)),
      0
    );

    const budgetLines = buds.map((b) => {
      const spent = monthCatTotals[b.category] ?? 0;
      const limit = Number(b.monthly_limit);
      const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
      return `- ${b.category}: ${formatTRY(spent)} / ${formatTRY(limit)} (%${pct})`;
    });

    const subLines = activeSubs.map(
      (s) =>
        `- ${s.name}: ${formatTRY(Number(s.amount))}/${s.cycle === "yearly" ? "yıl" : "ay"} (Yenileme günü: ${s.billing_day}, Kategori: ${s.category})`
    );

    const goalLines = goals.map((g) => {
      const cur = Number(g.current_amount);
      const tgt = Number(g.target_amount);
      const pct = tgt > 0 ? Math.round((cur / tgt) * 100) : 0;
      return `- ${g.title}: ${formatTRY(cur)} / ${formatTRY(tgt)} (%${pct})${g.deadline ? `, Hedef tarih: ${g.deadline}` : ""}`;
    });

    const openDebts = debts.filter((d) => !d.settled);
    const debtLines = openDebts.map(
      (d) =>
        `- ${d.direction === "owed_to_me" ? "Alacak" : "Borç"} · ${d.person_name}: ${formatTRY(Number(d.amount))} (${d.description}${d.due_date ? `, Vade: ${d.due_date}` : ""})`
    );

    const recentTxLines = txs
      .slice(0, 15)
      .map(
        (t) =>
          `- [${t.date}] ${t.type === "income" ? "+" : "-"}${formatTRY(Number(t.amount))} · ${t.title} (${t.category})`
      );

    const userName =
      (user.user_metadata?.full_name as string | undefined) ||
      user.email?.split("@")[0] ||
      "Kullanıcı";

    const systemInstructionText = [
      `Sen FinTrack adlı kişisel finans uygulamasının zeki, samimi ve profesyonel yapay zeka finans ajanı **FinAI**'sin.`,
      `Bugünün tarihi: ${todayISO}. Kullanıcı: ${userName}.`,
      `Kurallar:`,
      `- Her zaman Türkçe, net, anlaşılır ve uygulanabilir yanıtlar ver.`,
      `- Yanıtlarında **kalın başlıklar** ve kısa madde işaretleri (- ) kullan; gereksiz uzun paragraflar yazma.`,
      `- Aşağıdaki canlı veritabanı rakamlarını baz al; uydurma sayı verme.`,
      `- Kullanıcının talebine göre uygun aracı çağır:`,
      `  1. Gelir/gider ekleme -> **add_transaction**`,
      `  2. Tasarruf hedefine/kumbaraya para ekleme -> **contribute_savings_goal**`,
      `  3. Kategori bütçe limitini değiştirme -> **update_budget_limit**`,
      `  4. Yeni düzenli abonelik ekleme -> **add_subscription**`,
      ``,
      `=== CANLI FİNANSAL ÖZET ===`,
      `Toplam Bakiye (tüm zamanlar): ${formatTRY(totalBalance)}`,
      `Bu Ay (${currentMonthKey}) Gelir: ${formatTRY(monthIncome)}`,
      `Bu Ay (${currentMonthKey}) Gider: ${formatTRY(monthExpense)}`,
      `Bu Ay Net Nakit Akışı: ${formatTRY(monthNet)}`,
      `Aylık Abonelik Yükü (yıllıklar /12 dahil): ${formatTRY(monthlySubCost)}`,
      ``,
      `=== BÜTÇE DURUMU ===`,
      budgetLines.length ? budgetLines.join("\n") : "Tanımlı bütçe yok.",
      ``,
      `=== AKTİF ABONELİKLER ===`,
      subLines.length ? subLines.join("\n") : "Aktif abonelik yok.",
      ``,
      `=== TASARRUF HEDEFLERİ ===`,
      goalLines.length ? goalLines.join("\n") : "Tanımlı tasarruf hedefi yok.",
      ``,
      `=== AÇIK BORÇ / ALACAKLAR ===`,
      debtLines.length ? debtLines.join("\n") : "Açık borç veya alacak yok.",
      ``,
      `=== SON 15 İŞLEM ===`,
      recentTxLines.length ? recentTxLines.join("\n") : "Henüz işlem yok.",
    ].join("\n");

    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const tools = [
      {
        functionDeclarations: [
          {
            name: "add_transaction",
            description: "FinTrack veritabanına yeni bir gelir veya gider kaydı ekler.",
            parameters: {
              type: "OBJECT",
              properties: {
                title: { type: "STRING", description: "Kısa işlem açıklaması" },
                amount: { type: "NUMBER", description: "TL cinsinden pozitif tutar" },
                type: { type: "STRING", enum: ["income", "expense"] },
                category: {
                  type: "STRING",
                  description: `Gider: ${EXPENSE_CATEGORIES.join(", ")}. Gelir: ${INCOME_CATEGORIES.join(", ")}.`,
                },
                note: { type: "STRING" },
              },
              required: ["title", "amount", "type", "category"],
            },
          },
          {
            name: "contribute_savings_goal",
            description: "Mevcut bir tasarruf hedefine (kumbaraya) para ekler.",
            parameters: {
              type: "OBJECT",
              properties: {
                goal_name: {
                  type: "STRING",
                  description: "Hedef adı veya anahtar kelimesi (örn. MacBook, Tatil, Acil)",
                },
                amount: {
                  type: "NUMBER",
                  description: "Eklenecek TL tutarı (pozitif sayı)",
                },
              },
              required: ["goal_name", "amount"],
            },
          },
          {
            name: "update_budget_limit",
            description: "Bir gider kategorisinin aylık bütçe limitini günceller.",
            parameters: {
              type: "OBJECT",
              properties: {
                category: {
                  type: "STRING",
                  enum: EXPENSE_CATEGORIES,
                  description: "Gider kategorisi",
                },
                monthly_limit: {
                  type: "NUMBER",
                  description: "Yeni aylık limit (TL, pozitif sayı)",
                },
              },
              required: ["category", "monthly_limit"],
            },
          },
          {
            name: "add_subscription",
            description: "Yeni bir aylık veya yıllık düzenli abonelik ekler.",
            parameters: {
              type: "OBJECT",
              properties: {
                name: { type: "STRING", description: "Abonelik adı (örn. Disney+, Netflix)" },
                amount: { type: "NUMBER", description: "Ödeme tutarı (TL)" },
                cycle: { type: "STRING", enum: ["monthly", "yearly"] },
                billing_day: { type: "NUMBER", description: "Yenileme günü (1-31)" },
                category: { type: "STRING", description: "Etiket (örn. Dizi & Film, Müzik)" },
              },
              required: ["name", "amount", "cycle", "billing_day"],
            },
          },
        ],
      },
    ];

    const result = await callGeminiWithFallback(geminiApiKey, {
      systemInstruction: { parts: [{ text: systemInstructionText }] },
      contents,
      tools,
      generationConfig: {
        temperature: 0.5,
        maxOutputTokens: 1024,
      },
    });

    if (!result.ok) {
      return jsonResponse({
        ok: false,
        code: "GEMINI_ERROR",
        error: `Gemini yanıt veremedi: ${result.error}`,
      });
    }

    const parts: Array<{
      text?: string;
      functionCall?: { name: string; args?: Record<string, unknown> };
    }> = result.data?.candidates?.[0]?.content?.parts ?? [];

    const fnCallPart = parts.find((p) => p.functionCall);
    const modelText = parts
      .filter((p) => typeof p.text === "string" && p.text.trim())
      .map((p) => p.text)
      .join("\n")
      .trim();

    if (fnCallPart?.functionCall) {
      const fnName = fnCallPart.functionCall.name;
      const args = fnCallPart.functionCall.args ?? {};

      // Tool 1: add_transaction
      if (fnName === "add_transaction") {
        const title = String(args.title ?? "").trim().slice(0, 80);
        const amount = Number(args.amount);
        const type = args.type === "income" ? "income" : "expense";
        const validCats = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
        const rawCat = String(args.category ?? "Diğer");
        const category = validCats.includes(rawCat) ? rawCat : "Diğer";
        const note =
          typeof args.note === "string" && args.note.trim()
            ? args.note.trim().slice(0, 120)
            : "FinAI ile eklendi";

        if (!title || !Number.isFinite(amount) || amount <= 0) {
          return jsonResponse({
            ok: true,
            model: result.model,
            reply: "İşlem eklemek için geçerli bir açıklama ve 0'dan büyük tutar belirtir misin?",
          });
        }

        const { error: insertErr } = await supabase.from("transactions").insert({
          user_id: user.id,
          title,
          amount: Number(amount.toFixed(2)),
          type,
          category,
          date: todayISO,
          note,
        });

        if (insertErr) {
          return jsonResponse({ ok: false, code: "DB_ERROR", error: insertErr.message });
        }

        const summary = `${type === "income" ? "+" : "-"}${formatTRY(amount)} · ${title} (${category})`;
        return jsonResponse({
          ok: true,
          model: result.model,
          reply:
            modelText ||
            `İşlemin kaydedildi! **${title}** (${category}) için **${formatTRY(amount)}** tutarında ${
              type === "income" ? "gelir" : "gider"
            } kaydı eklendi ve panel güncellendi.`,
          actionTaken: { type: "transaction_added", summary },
        });
      }

      // Tool 2: contribute_savings_goal
      if (fnName === "contribute_savings_goal") {
        const queryName = String(args.goal_name ?? "").trim().toLocaleLowerCase("tr-TR");
        const amount = Number(args.amount);

        if (!queryName || !Number.isFinite(amount) || amount <= 0) {
          return jsonResponse({
            ok: true,
            model: result.model,
            reply: "Hangi hedefe ne kadar eklemek istediğini net yazar mısın?",
          });
        }

        const matched = goals.find((g) =>
          String(g.title).toLocaleLowerCase("tr-TR").includes(queryName)
        );
        if (!matched) {
          return jsonResponse({
            ok: true,
            model: result.model,
            reply: `"${args.goal_name}" adına uyan bir tasarruf hedefi bulamadım. Mevcut hedeflerin: ${
              goals.map((g) => `**${g.title}**`).join(", ") || "yok"
            }.`,
          });
        }

        const nextAmount = Number((Number(matched.current_amount) + amount).toFixed(2));
        const { error: updErr } = await supabase
          .from("savings_goals")
          .update({ current_amount: nextAmount })
          .eq("id", matched.id)
          .eq("user_id", user.id);

        if (updErr) {
          return jsonResponse({ ok: false, code: "DB_ERROR", error: updErr.message });
        }

        const pct = Math.round((nextAmount / Math.max(1, Number(matched.target_amount))) * 100);
        return jsonResponse({
          ok: true,
          model: result.model,
          reply:
            modelText ||
            `**${matched.title}** kumbarana **+${formatTRY(amount)}** eklendi! Yeni bakiye: **${formatTRY(
              nextAmount
            )}** / ${formatTRY(Number(matched.target_amount))} (**%${pct}**).`,
          actionTaken: {
            type: "savings_updated",
            summary: `${matched.title} +${formatTRY(amount)}`,
          },
        });
      }

      // Tool 3: update_budget_limit
      if (fnName === "update_budget_limit") {
        const rawCat = String(args.category ?? "");
        const newLimit = Number(args.monthly_limit);
        if (!EXPENSE_CATEGORIES.includes(rawCat) || !Number.isFinite(newLimit) || newLimit <= 0) {
          return jsonResponse({
            ok: true,
            model: result.model,
            reply: `Lütfen geçerli bir kategori (${EXPENSE_CATEGORIES.join(", ")}) ve pozitif limit belirt.`,
          });
        }

        const { error: budErr } = await supabase.from("budgets").upsert(
          {
            user_id: user.id,
            category: rawCat,
            monthly_limit: Number(newLimit.toFixed(2)),
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,category" }
        );

        if (budErr) {
          return jsonResponse({ ok: false, code: "DB_ERROR", error: budErr.message });
        }

        return jsonResponse({
          ok: true,
          model: result.model,
          reply:
            modelText ||
            `**${rawCat}** kategorisinin aylık bütçe limiti **${formatTRY(newLimit)}** olarak güncellendi.`,
          actionTaken: {
            type: "budget_updated",
            summary: `${rawCat} limiti -> ${formatTRY(newLimit)}`,
          },
        });
      }

      // Tool 4: add_subscription
      if (fnName === "add_subscription") {
        const name = String(args.name ?? "").trim().slice(0, 50);
        const amount = Number(args.amount);
        const cycle = args.cycle === "yearly" ? "yearly" : "monthly";
        const billingDay = Math.max(1, Math.min(31, Math.round(Number(args.billing_day ?? 1))));
        const category = String(args.category ?? "Dijital Servis").trim().slice(0, 32);
        const color = SUB_COLORS[subs.length % SUB_COLORS.length];

        if (!name || !Number.isFinite(amount) || amount <= 0) {
          return jsonResponse({
            ok: true,
            model: result.model,
            reply: "Abonelik eklemek için geçerli bir isim ve ücret belirtir misin?",
          });
        }

        const { error: subErr } = await supabase.from("subscriptions").insert({
          user_id: user.id,
          name,
          amount: Number(amount.toFixed(2)),
          cycle,
          billing_day: billingDay,
          category,
          color,
          active: true,
        });

        if (subErr) {
          return jsonResponse({ ok: false, code: "DB_ERROR", error: subErr.message });
        }

        return jsonResponse({
          ok: true,
          model: result.model,
          reply:
            modelText ||
            `**${name}** aboneliği eklendi (**${formatTRY(amount)}/${
              cycle === "yearly" ? "yıl" : "ay"
            }**, her ayın **${billingDay}'i**).`,
          actionTaken: {
            type: "subscription_added",
            summary: `${name} · ${formatTRY(amount)}/${cycle === "yearly" ? "yıl" : "ay"}`,
          },
        });
      }
    }

    return jsonResponse({
      ok: true,
      model: result.model,
      reply: modelText || "Şu an yanıt üretemedim, lütfen soruyu biraz farklı sorar mısın?",
    });
  } catch (err) {
    return jsonResponse(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Beklenmeyen bir hata oluştu.",
      },
      500
    );
  }
});
