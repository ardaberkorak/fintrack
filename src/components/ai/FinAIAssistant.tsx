import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  Sparkles,
  X,
  Send,
  Trash2,
  Loader2,
  CheckCircle2,
  KeyRound,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  actionSummary?: string;
  errorCode?: string;
}

interface FinAIAssistantProps {
  userName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDataMutated: (summary?: string) => void;
}

const SUGGESTED_PROMPTS = [
  'Bu ayki finansal durumumu özetle',
  'Yemek bütçemi 5500 TL yap',
  'MacBook hedefime 1000 TL ekle',
  'Kimden ne kadar alacağım var?',
  'Kahve için 120 TL gider ekle',
];

function renderBold(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function FormattedMessage({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
              <span>{renderBold(line.slice(2))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderBold(line)}</p>;
      })}
    </div>
  );
}

export function FinAIAssistant({
  userName,
  open,
  onOpenChange,
  onDataMutated,
}: FinAIAssistantProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open, messages.length, loading]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => !m.errorCode)
        .slice(-12)
        .map((m) => ({ role: m.role, content: m.content }));

      const { data, error } = await supabase.functions.invoke('fin-ai', {
        body: { messages: apiMessages },
      });

      if (error) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            content: `Bağlantı hatası: ${error.message || 'FinAI servisine ulaşılamadı.'}`,
            errorCode: 'NETWORK_ERROR',
          },
        ]);
        return;
      }

      if (!data?.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            content: data?.error || 'Şu an yanıt verilemiyor.',
            errorCode: data?.code || 'UNKNOWN',
          },
        ]);
        return;
      }

      const actionSummary: string | undefined = data.actionTaken?.summary;

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: data.reply || 'İşlem tamamlandı.',
          actionSummary,
        },
      ]);

      if (data.actionTaken) {
        onDataMutated(data.actionTaken.summary);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: 'Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.',
          errorCode: 'CLIENT_ERROR',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="no-print fixed right-3 bottom-[76px] z-30 flex flex-col items-end sm:right-4 lg:right-5 lg:bottom-5">
      {open && (
        <section
          aria-label="FinAI Yapay Zeka Asistanı"
          className="mb-2.5 flex h-[min(520px,calc(100dvh-9.5rem))] w-[min(420px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[var(--bg-ai-panel)] shadow-2xl shadow-black/70 backdrop-blur-xl animate-reveal lg:mb-3 lg:h-[min(590px,calc(100dvh-6rem))] lg:w-[min(420px,calc(100vw-2rem))]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-800/90 bg-slate-950/70 px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-950/50">
                <Sparkles className="h-4.5 w-4.5 text-slate-950" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-extrabold tracking-tight text-white">FinAI</h3>
                  <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                    Gemini
                  </span>
                </div>
                <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Canlı verilerinize bağlı
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  aria-label="Sohbeti temizle"
                  title="Sohbeti temizle"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="FinAI penceresini kapat"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/8 p-4">
                  <p className="text-sm font-bold text-white">Merhaba {userName}!</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Gelir, gider, bütçe, abonelik ve tasarruf hedeflerini canlı olarak inceleyip
                    sana özel öneriler sunabilir, sohbetten doğrudan işlem ekleyebilirim.
                  </p>
                </div>

                <div>
                  <p className="mb-2 px-1 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    Hızlı Sorular
                  </p>
                  <div className="flex flex-col gap-2">
                    {SUGGESTED_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        className="rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-left text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-200"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isMissingKey = msg.errorCode === 'MISSING_API_KEY';

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 ${
                        isUser
                          ? 'rounded-br-md bg-emerald-500 text-[13px] font-medium text-slate-950'
                          : isMissingKey
                            ? 'w-full max-w-full border border-amber-500/35 bg-amber-500/10 text-amber-100'
                            : msg.errorCode
                              ? 'rounded-bl-md border border-rose-500/30 bg-rose-500/10 text-rose-200'
                              : 'rounded-bl-md border border-slate-800 bg-slate-900/90 text-slate-200'
                      }`}
                    >
                      {isUser ? (
                        <p>{msg.content}</p>
                      ) : isMissingKey ? (
                        <div className="space-y-2.5 text-xs">
                          <div className="flex items-start gap-2">
                            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                            <div>
                              <p className="font-bold text-amber-200">
                                Gemini API Anahtarı Bekleniyor
                              </p>
                              <p className="mt-1 leading-relaxed text-amber-100/85">
                                {msg.content}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2 pt-1">
                            <a
                              href="https://aistudio.google.com/apikey"
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1.5 font-semibold text-amber-200 transition-colors hover:bg-amber-500/30"
                            >
                              1. Ücretsiz Anahtar Al
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                            <a
                              href="https://supabase.com/dashboard/project/ghtmrljezauedpslwqxf/functions/secrets"
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2.5 py-1.5 font-semibold text-slate-100 transition-colors hover:bg-slate-800"
                            >
                              2. Supabase Secrets Ekle
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      ) : msg.errorCode ? (
                        <div className="flex items-start gap-2 text-xs">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                          <span>{msg.content}</span>
                        </div>
                      ) : (
                        <FormattedMessage content={msg.content} />
                      )}
                    </div>

                    {msg.actionSummary && (
                      <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Eklendi: {msg.actionSummary}
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {loading && (
              <div className="flex items-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-slate-800 bg-slate-900/90 px-3.5 py-2.5 text-xs text-slate-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-400" aria-hidden="true" />
                  <span>FinAI düşünüyor...</span>
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-800/90 bg-slate-950/75 p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder="Finansal bir soru sor veya işlem ekle..."
              className="flex-1 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Mesaj gönder"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 transition-all hover:bg-emerald-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-label={open ? 'FinAI asistanını kapat' : 'FinAI asistanını aç'}
        className="group flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-3 text-xs font-extrabold text-slate-950 shadow-xl shadow-emerald-950/70 transition-all hover:scale-[1.03] hover:brightness-105 active:scale-95 lg:h-12 lg:gap-2 lg:px-4 lg:text-sm"
      >
        {open ? (
          <X className="h-4.5 w-4.5" strokeWidth={2.5} aria-hidden="true" />
        ) : (
          <Sparkles className="h-4.5 w-4.5" strokeWidth={2.4} aria-hidden="true" />
        )}
        <span>FinAI</span>
      </button>
    </div>
  );
}
