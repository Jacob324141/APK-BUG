import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  ImagePlus,
  Info,
  PlusCircle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { playTone } from '../utils/soundFx';
import type { ActivityLog, ToolId, UserProfile, UserStatusPost } from '../types';

interface StatusViewProps {
  profile: UserProfile;
  statusPosts: UserStatusPost[];
  logs: ActivityLog[];
  onAddStatus: (post: Omit<UserStatusPost, 'id' | 'timestamp' | 'likes'>) => void;
  onToggleLikeStatus: (id: string) => void;
  onClearLogs: () => void;
}

const FILTERS: Array<{ id: 'all' | ToolId; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'bug', label: 'Bug Tool' },
  { id: 'banned', label: 'Banned Sim' },
  { id: 'sender', label: 'Sender' },
  { id: 'vpn', label: 'VPN' },
  { id: 'remote', label: 'Rat HP' },
  { id: 'tracking', label: 'Tracking' },
];

export function StatusView({
  profile,
  statusPosts,
  logs,
  onAddStatus,
  onToggleLikeStatus,
  onClearLogs,
}: StatusViewProps) {
  const [statusText, setStatusText] = useState('');
  const [mood, setMood] = useState('Infinite Void');
  const [photoPreview, setPhotoPreview] = useState<string | undefined>(undefined);
  const [filter, setFilter] = useState<'all' | ToolId>('all');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handlePublishStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusText.trim() && !photoPreview) return;
    onAddStatus({
      author: profile.displayName,
      authorRole: profile.roleLabel,
      text: statusText.trim() || 'Membagikan foto status baru',
      photoUrl: photoPreview,
      mood,
    });
    setStatusText('');
    setPhotoPreview(undefined);
    playTone(profile.soundEnabled, 640, 0.12, 'triangle', 0.05);
  };

  const visibleLogs =
    filter === 'all' ? logs : logs.filter((entry) => entry.tool === filter);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Bikin Status Composer */}
      <section className="liquid-glass space-y-4 rounded-2xl p-5">
        <div>
          <h1 className="font-display text-lg font-bold text-white">Bikin Status Baru</h1>
          <p className="text-xs text-slate-300">
            Bagikan teks atau foto ke beranda status komunitas Gojo X
          </p>
        </div>

        <form onSubmit={handlePublishStatus} className="space-y-3">
          <textarea
            aria-label="Tulis status baru"
            rows={2}
            value={statusText}
            onChange={(e) => setStatusText(e.target.value)}
            placeholder="Apa yang sedang kamu uji atau pikirkan hari ini?"
            className="w-full rounded-xl border border-white/15 bg-black/40 p-3 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
          />

          {photoPreview && (
            <div className="relative inline-block">
              <img
                src={photoPreview}
                alt="Pratinjau foto status"
                className="max-h-40 rounded-xl border border-white/15 object-cover"
              />
              <button
                type="button"
                onClick={() => setPhotoPreview(undefined)}
                className="mt-1 block text-xs text-rose-300 hover:underline"
              >
                Hapus foto
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                aria-label="Pilih foto status"
                onChange={handlePhotoChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-black/30 px-3 text-xs font-semibold text-slate-200 hover:bg-white/10"
              >
                <ImagePlus className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
                <span>Tambah Foto</span>
              </button>

              <button
                type="button"
                onClick={() => setPhotoPreview('/assets/gojo-hero.png')}
                className="min-h-[40px] rounded-xl border border-white/12 bg-black/30 px-3 text-xs font-medium text-slate-300 hover:text-white"
              >
                Foto Gojo
              </button>

              <select
                aria-label="Pilih mood status"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="min-h-[40px] rounded-xl border border-white/15 bg-black/40 px-3 text-xs font-semibold text-white"
              >
                <option value="Infinite Void">Infinite Void</option>
                <option value="Hollow Purple">Hollow Purple</option>
                <option value="Six Eyes Mode">Six Eyes Mode</option>
                <option value="Chill & Coding">Chill &amp; Coding</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={!statusText.trim() && !photoPreview}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-xs font-bold text-white transition hover:opacity-95 disabled:opacity-50"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>Posting Status</span>
            </button>
          </div>
        </form>
      </section>

      {/* Status Feed */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-white">Beranda Status</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {statusPosts.map((post) => (
            <article key={post.id} className="liquid-glass space-y-3 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{post.author}</span>
                    <span className="rounded bg-[var(--accent-primary)]/25 px-1.5 py-0.5 text-[10px] font-semibold text-violet-200">
                      {post.authorRole}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {post.mood} · {post.timestamp}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleLikeStatus(post.id)}
                  aria-pressed={post.likedByMe}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold ${
                    post.likedByMe
                      ? 'border-rose-400/50 bg-rose-500/20 text-rose-200'
                      : 'border-white/12 bg-black/30 text-slate-300'
                  }`}
                >
                  <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-mono-num">{post.likes}</span>
                </button>
              </div>
              {post.photoUrl && (
                <img
                  src={post.photoUrl}
                  alt={post.text}
                  referrerPolicy="no-referrer"
                  className="h-40 w-full rounded-xl object-cover"
                />
              )}
              <p className="text-sm text-slate-200">{post.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Activity Logs */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-white">Riwayat Aktivitas</h2>
          {logs.length > 0 && (
            <button
              type="button"
              onClick={onClearLogs}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/12 bg-black/30 px-3 text-xs font-semibold text-slate-300 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bersihkan Log</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold transition ${
                filter === f.id
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'liquid-glass text-slate-300 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {visibleLogs.length === 0 ? (
          <div className="liquid-glass rounded-2xl p-6 text-center">
            <Sparkles className="mx-auto h-7 w-7 text-[var(--accent-bright)]" aria-hidden="true" />
            <p className="mt-2 text-xs text-slate-300">
              Belum ada aktivitas pada filter ini.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {visibleLogs.map((log) => (
              <div
                key={log.id}
                className="liquid-glass flex items-start gap-3 rounded-2xl p-3.5"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)]/18 text-[var(--accent-bright)]">
                  {log.status === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Info className="h-4 w-4" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-semibold text-white">{log.title}</span>
                    <span>·</span>
                    <span className="font-mono-num">{log.timestamp}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-300">{log.detail}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
