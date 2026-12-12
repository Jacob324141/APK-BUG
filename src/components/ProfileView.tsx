import { useRef, useState } from 'react';
import {
  Camera,
  Crown,
  LogOut,
  Music,
  Palette,
  Save,
  Send,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import {
  AVATAR_PRESETS,
  summarizeLogs,
  WHATSAPP_CHANNEL_URL,
} from '../utils/simulatorLogic';
import type { ActivityLog, ThemeId, UserProfile } from '../types';

interface ProfileViewProps {
  profile: UserProfile;
  logs: ActivityLog[];
  highScore: number;
  merchantBalance: number;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onOpenChannel: () => void;
  onLogout: () => void;
}

const THEMES: Array<{ id: ThemeId; name: string; desc: string; swatch: string }> = [
  { id: 'violet', name: 'Infinite Void Violet', desc: 'Tema utama neon ungu seperti poster Gojo X', swatch: 'bg-violet-500' },
  { id: 'cyan', name: 'Six Eyes Cyan', desc: 'Biru elektrik tajam bernuansa Six Eyes', swatch: 'bg-cyan-500' },
  { id: 'crimson', name: 'Hollow Crimson', desc: 'Merah teknik kutukan Reversal Red', swatch: 'bg-rose-500' },
];

export function ProfileView({
  profile,
  logs,
  highScore,
  merchantBalance,
  onUpdateProfile,
  onOpenChannel,
  onLogout,
}: ProfileViewProps) {
  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [savedNotice, setSavedNotice] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const stats = summarizeLogs(logs);

  const handleSaveName = () => {
    const clean = nameDraft.trim();
    if (!clean) return;
    onUpdateProfile({ displayName: clean });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateProfile({ avatarUrl: reader.result });
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 1800);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="animate-fade-slide-up mx-auto max-w-4xl space-y-5">
      <section className="liquid-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={profile.avatarUrl}
              alt={`Foto profil ${profile.displayName}`}
              referrerPolicy="no-referrer"
              className="h-18 w-18 rounded-full border-2 border-[var(--accent-primary)] object-cover shadow-lg"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label="Ganti foto profil"
              className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-primary)] text-white shadow-md hover:scale-105"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl font-extrabold text-white">
                {profile.displayName}
              </h1>
              <ShieldCheck className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
            </div>
            <p className="mt-0.5 text-xs text-slate-300">
              Role {profile.roleLabel} · Powered by Jacob
            </p>
            {profile.role === 'owner' && (
              <p className="font-mono-num mt-1 text-xs font-semibold text-emerald-300">
                Kas Pemasukan Role: Rp {merchantBalance.toLocaleString('id-ID')}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={WHATSAPP_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onOpenChannel}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Saluran WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-rose-400/50 bg-rose-600/25 px-4 text-xs font-bold text-rose-100 hover:bg-rose-600/40"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </section>

      {/* Change Profile Picture Section */}
      <section className="liquid-glass space-y-3 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-white">Ganti Foto Profil (PP)</h2>
            <p className="text-xs text-slate-300">
              Unggah foto pribadi atau pilih karakter Gojo X favoritmu
            </p>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            aria-label="Unggah foto profil"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>Upload Foto Profil</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
          {AVATAR_PRESETS.map((av) => {
            const active = profile.avatarUrl === av.url;
            return (
              <button
                key={av.id}
                type="button"
                onClick={() => onUpdateProfile({ avatarUrl: av.url })}
                className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 transition ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/20 text-white'
                    : 'border-white/10 bg-black/30 text-slate-300 hover:border-white/25'
                }`}
              >
                <img
                  src={av.url}
                  alt={av.label}
                  className="h-12 w-12 rounded-full object-cover"
                />
                <span className="truncate text-[10px] font-semibold">{av.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-3 gap-3">
        <div className="liquid-glass rounded-2xl p-4">
          <div className="text-xs text-slate-400">Total Aktivitas</div>
          <div className="font-mono-num mt-1 text-2xl font-bold text-white">{stats.totalRuns}</div>
        </div>
        <div className="liquid-glass rounded-2xl p-4">
          <div className="text-xs text-slate-400">Eksekusi Bug &amp; Ban</div>
          <div className="font-mono-num mt-1 text-2xl font-bold text-[var(--accent-bright)]">
            {stats.bugRuns}
          </div>
        </div>
        <div className="liquid-glass rounded-2xl p-4">
          <div className="text-xs text-slate-400">Skor Game Terbaik</div>
          <div className="font-mono-num mt-1 text-2xl font-bold text-amber-300">{highScore}</div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="liquid-glass space-y-4 rounded-2xl p-5">
          <h2 className="font-display flex items-center gap-2 text-base font-bold text-white">
            <Crown className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
            <span>Identitas &amp; Preferensi</span>
          </h2>

          <div>
            <label htmlFor="profile-name-input" className="mb-1.5 block text-xs font-semibold text-slate-200">
              Nama Tampilan
            </label>
            <div className="flex gap-2">
              <input
                id="profile-name-input"
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="min-h-[44px] flex-1 rounded-xl border border-white/15 bg-black/40 px-3.5 text-sm text-white focus:border-[var(--accent-primary)] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Simpan</span>
              </button>
            </div>
            {savedNotice && (
              <p className="mt-1.5 text-xs font-medium text-emerald-300">
                Profil berhasil diperbarui.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onUpdateProfile({ musicEnabled: !profile.musicEnabled })}
            aria-pressed={profile.musicEnabled}
            className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-white/10 bg-black/30 px-4 text-xs font-semibold text-slate-200"
          >
            <span className="flex items-center gap-2">
              <Music className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
              <span>Lagu Latar Remix (DJ Bukan Superstar)</span>
            </span>
            <span className={profile.musicEnabled ? 'text-emerald-300' : 'text-slate-400'}>
              {profile.musicEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateProfile({ soundEnabled: !profile.soundEnabled })}
            aria-pressed={profile.soundEnabled}
            className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-white/10 bg-black/30 px-4 text-xs font-semibold text-slate-200"
          >
            <span className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
              <span>Efek Suara Tombol</span>
            </span>
            <span className={profile.soundEnabled ? 'text-emerald-300' : 'text-slate-400'}>
              {profile.soundEnabled ? 'ON' : 'OFF'}
            </span>
          </button>
        </section>

        <section className="liquid-glass space-y-3 rounded-2xl p-5">
          <h2 className="font-display flex items-center gap-2 text-base font-bold text-white">
            <Palette className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
            <span>Tema Antarmuka</span>
          </h2>
          <div className="space-y-2.5">
            {THEMES.map((t) => {
              const active = profile.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onUpdateProfile({ theme: t.id })}
                  aria-pressed={active}
                  className={`flex min-h-[58px] w-full items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/20 text-white'
                      : 'border-white/10 bg-black/25 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <span className={`h-4 w-4 shrink-0 rounded-full ${t.swatch}`} aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-slate-400">{t.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
