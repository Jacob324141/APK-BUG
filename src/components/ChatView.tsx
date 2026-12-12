import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  ImagePlus,
  Loader2,
  Send,
  Smile,
  Trash2,
  Users,
} from 'lucide-react';
import { GOJO_STICKERS } from '../data/quranData';
import { playTone } from '../utils/soundFx';
import type { ChatMessage, PersonaMode, UserProfile } from '../types';

interface ChatViewProps {
  profile: UserProfile;
  messages: ChatMessage[];
  persona: PersonaMode;
  soundEnabled: boolean;
  onChangePersona: (p: PersonaMode) => void;
  onAddMessage: (msg: ChatMessage) => void;
  onClearMessages: () => void;
}

const SQUAD_REPLIES = [
  { name: 'Jacob', role: 'OWNER', text: 'Mantap bro, sender & domain aman terkendali!' },
  { name: 'Megumi', role: 'ADMIN', text: 'Baru cek radar, grup squad lagi rame banget nih.' },
  { name: 'Nobara', role: 'MC', text: 'Stiker Gojo-nya keren parah sih!' },
];

export function ChatView({
  profile,
  messages,
  persona,
  soundEnabled,
  onChangePersona,
  onAddMessage,
  onClearMessages,
}: ChatViewProps) {
  const [roomMode, setRoomMode] = useState<'group' | 'ai'>('group');
  const [input, setInput] = useState('');
  const [showStickers, setShowStickers] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const nowTime = () =>
    new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  const handleSendText = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const content = input.trim();
    if (!content || loading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      senderName: profile.displayName,
      senderRole: profile.roleLabel,
      senderAvatar: profile.avatarUrl,
      isMe: true,
      role: 'user',
      text: content,
      timestamp: nowTime(),
      persona,
    };
    onAddMessage(userMsg);
    setInput('');
    playTone(soundEnabled, 520, 0.08, 'sine', 0.05);

    if (roomMode === 'group') {
      // Simulated squad response + optional Gojo AI response if mentioned
      if (content.toLowerCase().includes('gojo') || content.toLowerCase().includes('ai')) {
        await callAiReply(content);
      } else {
        setTimeout(() => {
          const pick = SQUAD_REPLIES[Math.floor(Math.random() * SQUAD_REPLIES.length)];
          onAddMessage({
            id: `sq-${Date.now()}`,
            senderName: pick.name,
            senderRole: pick.role,
            isMe: false,
            role: 'model',
            text: pick.text,
            timestamp: nowTime(),
          });
          playTone(soundEnabled, 640, 0.08, 'triangle', 0.04);
        }, 500);
      }
      return;
    }

    await callAiReply(content);
  };

  const callAiReply = async (content: string) => {
    setLoading(true);
    try {
      const historyPayload = messages
        .filter((m) => Boolean(m.text))
        .slice(-8)
        .map((m) => ({
          role: m.role,
          text: m.text ?? '',
        }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          persona,
          history: historyPayload,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || `Gagal menghubungi AI (${res.status})`);
      }

      onAddMessage({
        id: `ai-${Date.now()}`,
        senderName: persona === 'tanjiro' ? 'Tanjiro AI' : 'Gojo AI',
        senderRole: 'AI',
        isMe: false,
        role: 'model',
        text: data.reply,
        timestamp: nowTime(),
        persona,
      });
      playTone(soundEnabled, 680, 0.12, 'triangle', 0.05);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memanggil AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendSticker = (stickerId: string) => {
    onAddMessage({
      id: `stk-${Date.now()}`,
      senderName: profile.displayName,
      senderRole: profile.roleLabel,
      isMe: true,
      role: 'user',
      stickerId,
      timestamp: nowTime(),
    });
    setShowStickers(false);
    playTone(soundEnabled, 700, 0.1, 'triangle', 0.05);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAddMessage({
          id: `img-${Date.now()}`,
          senderName: profile.displayName,
          senderRole: profile.roleLabel,
          isMe: true,
          role: 'user',
          photoUrl: reader.result,
          text: file.name,
          timestamp: nowTime(),
        });
        playTone(soundEnabled, 620, 0.1, 'sine', 0.05);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const sendSampleGojoPhoto = () => {
    onAddMessage({
      id: `img-${Date.now()}`,
      senderName: profile.displayName,
      senderRole: profile.roleLabel,
      isMe: true,
      role: 'user',
      photoUrl: '/assets/gojo-hero.png',
      text: 'Gojo Satoru — Infinite Void.png',
      timestamp: nowTime(),
    });
    playTone(soundEnabled, 620, 0.1, 'sine', 0.05);
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4 pb-16 lg:pb-12">
      <div className="liquid-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div className="flex items-center gap-3">
          <img
            src="/assets/gojo-avatar.png"
            alt="Grup Gojo X"
            referrerPolicy="no-referrer"
            className="h-11 w-11 rounded-full border border-[var(--accent-primary)]/60 object-cover"
          />
          <div>
            <h1 className="font-display flex items-center gap-2 text-base font-bold text-white">
              <span>{roomMode === 'group' ? 'Gojo X Squad Group' : 'Chat Langsung Gojo AI'}</span>
            </h1>
            <p className="text-xs text-slate-300">
              {roomMode === 'group'
                ? '4 Anggota Aktif (Jacob, Megumi, Nobara, Gojo AI) · Kirim Stiker & Foto'
                : 'Mode AI langsung — tanya apa saja'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRoomMode('group')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition ${
              roomMode === 'group'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'border border-white/12 bg-black/30 text-slate-300'
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Grup Squad</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRoomMode('ai');
              onChangePersona('gojo');
            }}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition ${
              roomMode === 'ai'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'border border-white/12 bg-black/30 text-slate-300'
            }`}
          >
            <Bot className="h-3.5 w-3.5" aria-hidden="true" />
            <span>AI 1-on-1</span>
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearMessages}
              aria-label="Hapus riwayat chat"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-black/30 text-slate-300 hover:text-rose-300"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Chat Stream */}
      <div className="liquid-glass flex min-h-[380px] max-h-[54vh] flex-col gap-3 overflow-y-auto rounded-2xl p-4">
        {messages.map((msg) => {
          const sticker = msg.stickerId
            ? GOJO_STICKERS.find((s) => s.id === msg.stickerId)
            : null;
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'}`}
            >
              <div className="mb-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                <span className="font-semibold text-slate-200">{msg.senderName}</span>
                {msg.senderRole && (
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-violet-200">
                    {msg.senderRole}
                  </span>
                )}
                <span className="font-mono-num">{msg.timestamp}</span>
              </div>

              {sticker ? (
                <div
                  className={`rounded-2xl bg-gradient-to-br ${sticker.bgClass} p-4 text-center text-white shadow-lg`}
                >
                  <div className="font-display text-base font-extrabold">{sticker.label}</div>
                  <div className="text-xs opacity-90">{sticker.caption}</div>
                </div>
              ) : (
                <div
                  className={`max-w-[82%] space-y-2 rounded-2xl px-4 py-3 text-sm ${
                    msg.isMe
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'border border-white/12 bg-black/45 text-slate-100'
                  }`}
                >
                  {msg.photoUrl && (
                    <img
                      src={msg.photoUrl}
                      alt={msg.text || 'Foto yang dikirim'}
                      referrerPolicy="no-referrer"
                      className="max-h-52 rounded-xl object-cover"
                    />
                  )}
                  {msg.text && <div className="whitespace-pre-wrap">{msg.text}</div>}
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-violet-200">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Gojo AI sedang mengetik...</span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Sticker Picker Drawer */}
      {showStickers && (
        <div
          aria-label="Pilihan Stiker Gojo"
          className="liquid-glass rounded-2xl p-3"
        >
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-200">
            <span>Pilih Stiker Gojo X</span>
            <button
              type="button"
              onClick={sendSampleGojoPhoto}
              className="text-[var(--accent-bright)] hover:underline"
            >
              Kirim Foto Contoh Gojo
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {GOJO_STICKERS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSendSticker(s.id)}
                className={`rounded-xl bg-gradient-to-br ${s.bgClass} p-2.5 text-center text-white transition hover:scale-105`}
              >
                <div className="text-xs font-bold">{s.label}</div>
                <div className="text-[10px] opacity-85">{s.caption}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Composer */}
      <form onSubmit={handleSendText} className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setShowStickers((p) => !p)}
          aria-label="Pilih stiker"
          aria-expanded={showStickers}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition ${
            showStickers
              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/25 text-white'
              : 'liquid-glass text-slate-200 hover:text-white'
          }`}
        >
          <Smile className="h-5 w-5" aria-hidden="true" />
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          aria-label="Unggah foto ke chat"
          onChange={handlePhotoUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Kirim foto"
          className="liquid-glass flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-slate-200 transition hover:text-white"
        >
          <ImagePlus className="h-5 w-5" aria-hidden="true" />
        </button>

        <input
          type="text"
          aria-label="Tulis pesan grup atau tanya Gojo"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            roomMode === 'group'
              ? 'Kirim pesan grup (ketik "gojo" untuk panggil Gojo AI)...'
              : 'Tanya apa saja dengan Gojo AI...'
          }
          className="min-h-[48px] min-w-0 flex-1 rounded-xl border border-white/15 bg-black/40 px-4 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Kirim</span>
        </button>
      </form>
    </div>
  );
}
