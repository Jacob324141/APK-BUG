import { useState } from 'react';
import { AlertCircle, Loader2, Send, Sparkles, X } from 'lucide-react';

interface MiniMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export function Gojo2DAvatar({ size = 48 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="gojoAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#a855f7" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#3b0764" stopOpacity="0.15" />
        </radialGradient>
        <linearGradient id="gojoSuit" x1="0" y1="0" x2="96" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#090612" />
        </linearGradient>
      </defs>
      <circle cx="48" cy="48" r="44" fill="url(#gojoAura)" stroke="#c084fc" strokeWidth="2.5" />
      {/* Uniform Collar */}
      <path d="M24 84C26 68 35 62 48 62C61 62 70 68 72 84H24Z" fill="url(#gojoSuit)" />
      <path d="M36 64L48 73L60 64" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" />
      {/* Face */}
      <path d="M31 44C31 33 38 26 48 26C58 26 65 33 65 44C65 55 57 63 48 63C39 63 31 55 31 44Z" fill="#fde7dc" />
      {/* Black Blindfold with Six Eyes glow slit */}
      <rect x="29" y="36" width="38" height="12" rx="5" fill="#0b0816" />
      <ellipse cx="41" cy="42" rx="3.2" ry="1.8" fill="#38bdf8" />
      <ellipse cx="55" cy="42" rx="3.2" ry="1.8" fill="#38bdf8" />
      {/* Confident Smile */}
      <path d="M43 54C46 56.5 51 56 54 53.5" stroke="#472826" strokeWidth="2" strokeLinecap="round" />
      {/* Spiky Silver-White Hair */}
      <path
        d="M24 39L19 28L29 30L26 17L37 24L41 11L48 22L56 10L59 23L70 16L67 29L77 27L71 39C66 31 58 27 48 27C38 27 30 31 24 39Z"
        fill="#f8fafc"
        stroke="#c4b5fd"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FloatingGojoAI() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<MiniMessage[]>([
    {
      id: 'init',
      role: 'model',
      text: 'Yo! Santai aja, gue Gojo. Mau nanya soal bug, cara pakai tool, atau ngobrol random? Gas tanya!',
    },
  ]);

  const sendPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setError(null);
    const userTurn: MiniMessage = { id: `u-${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userTurn]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          persona: 'gojo',
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Gagal menghubungi Gojo AI.');
      }
      setMessages((prev) => [
        ...prev,
        { id: `m-${Date.now()}`, role: 'model', text: data.reply! },
      ]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan pada Gojo AI.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed right-4 bottom-20 z-40 lg:right-6 lg:bottom-6">
      {open ? (
        <div
          role="dialog"
          aria-label="Gojo AI Asisten Mengambang"
          className="liquid-glass gojo-purple-aura flex h-[420px] w-[330px] flex-col overflow-hidden rounded-3xl shadow-2xl sm:w-[360px]"
        >
          <div className="flex items-center justify-between border-b border-white/12 bg-violet-950/50 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <Gojo2DAvatar size={38} />
              <div>
                <div className="font-display flex items-center gap-1 text-sm font-bold text-white">
                  <span>Gojo AI</span>
                  <Sparkles className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                </div>
                <p className="text-[11px] text-violet-200/80">Asisten 2D Portable</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup Gojo AI"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-8 bg-[var(--accent-primary)] text-white'
                    : 'mr-6 border border-white/10 bg-black/45 text-slate-100'
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-violet-200">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Gojo AI berpikir...</span>
              </div>
            )}
            {error && (
              <div className="flex items-start gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 p-2.5 text-rose-200">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <form onSubmit={sendPrompt} className="flex gap-2 border-t border-white/10 p-3">
            <input
              type="text"
              aria-label="Tanya Gojo AI"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya Gojo AI..."
              className="min-h-[40px] flex-1 rounded-xl border border-white/15 bg-black/45 px-3 text-xs text-white placeholder:text-slate-400 focus:border-[var(--accent-primary)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Kirim ke Gojo AI"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka Gojo AI 2D"
          className="liquid-glass gojo-purple-aura group flex items-center gap-2.5 rounded-full py-1.5 pr-4 pl-1.5 shadow-2xl transition hover:scale-105"
        >
          <span className="animate-cursed-float inline-flex">
            <Gojo2DAvatar size={44} />
          </span>
          <div className="text-left">
            <div className="font-display text-xs font-extrabold text-white">Gojo AI</div>
            <div className="text-[10px] font-medium text-violet-200">Tanya 2D</div>
          </div>
        </button>
      )}
    </div>
  );
}
