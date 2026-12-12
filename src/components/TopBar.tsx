import { useState } from 'react';
import {
  Bell,
  Bug,
  ExternalLink,
  Film,
  LogOut,
  Menu,
  Music,
  Newspaper,
  Palette,
  Send,
  ShieldCheck,
  Unlock,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { PAYLOAD_CATALOG, WHATSAPP_CHANNEL_URL } from '../utils/simulatorLogic';
import type {
  NavTab,
  NotificationItem,
  PayloadId,
  SenderSession,
  ThemeId,
  ToolId,
  UserProfile,
} from '../types';

interface TopBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onSelectToolFromMenu: (tool: ToolId, bugPayload?: PayloadId) => void;
  onOpenToolHubSection: (section: 'media' | 'music' | 'games' | 'movie' | 'news' | 'quran') => void;
  drawerOpenExternal?: boolean;
  onSetDrawerOpenExternal?: (open: boolean) => void;
  profile: UserProfile;
  senderSession: SenderSession;
  onChangeTheme: (theme: ThemeId) => void;
  onToggleMusic: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onOpenChannel: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'chat', label: 'Chat' },
  { id: 'status', label: 'Status' },
  { id: 'tool', label: 'Tool' },
  { id: 'profile', label: 'Profile' },
];

const THEME_OPTIONS: Array<{ id: ThemeId; label: string; swatch: string }> = [
  { id: 'violet', label: 'Infinite Violet', swatch: 'bg-violet-500' },
  { id: 'cyan', label: 'Six Eyes Cyan', swatch: 'bg-cyan-500' },
  { id: 'crimson', label: 'Hollow Crimson', swatch: 'bg-rose-500' },
];

export function TopBar({
  activeTab,
  onSelectTab,
  onSelectToolFromMenu,
  onOpenToolHubSection,
  drawerOpenExternal,
  onSetDrawerOpenExternal,
  profile,
  senderSession,
  onChangeTheme,
  onToggleMusic,
  notifications,
  onMarkAllRead,
  onOpenChannel,
  onLogout,
}: TopBarProps) {
  const [openMenu, setOpenMenu] = useState<'theme' | 'notif' | null>(null);
  const [localDrawerOpen, setLocalDrawerOpen] = useState(false);

  const drawerOpen = drawerOpenExternal ?? localDrawerOpen;
  const setDrawerOpen = (v: boolean) => {
    setLocalDrawerOpen(v);
    onSetDrawerOpenExternal?.(v);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/12 bg-[var(--surface-bg)]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-6 sm:py-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-2 lg:flex-initial">
            <button
              type="button"
              onClick={() => setDrawerOpen(!drawerOpen)}
              aria-label="Buka menu Gojo X"
              aria-expanded={drawerOpen}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-slate-100 transition hover:bg-white/10"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2.5 rounded-xl pr-1 text-left transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-violet-400 lg:flex-initial"
            >
              <img
                src={profile.avatarUrl}
                alt={`Foto profil ${profile.displayName}`}
                referrerPolicy="no-referrer"
                className="h-9 w-9 shrink-0 rounded-xl border border-[var(--accent-primary)]/60 object-cover sm:h-10 sm:w-10"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-display truncate text-sm font-bold tracking-tight text-white sm:text-base">
                    {profile.displayName}
                  </span>
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-[var(--accent-bright)]"
                    aria-hidden="true"
                  />
                </div>
                <p className="truncate text-[11px] text-slate-400 sm:text-xs">
                  {profile.roleLabel} · {senderSession.connected ? 'Sender Aktif' : 'Sender Belum Dipasang'}
                </p>
              </div>
            </button>
          </div>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 rounded-xl border border-white/12 bg-white/[0.04] p-1 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`min-h-[40px] whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition ${
                    active
                      ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="relative flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'theme' ? null : 'theme')}
              aria-label="Pilih tema aplikasi"
              aria-expanded={openMenu === 'theme'}
              className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/12 bg-white/[0.05] px-2.5 text-xs font-semibold text-slate-100 transition hover:bg-white/10 sm:px-3"
            >
              <Palette className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
              <span className="hidden sm:inline">Tema</span>
            </button>

            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={profile.musicEnabled ? 'Matikan musik latar' : 'Putar musik latar'}
              aria-pressed={profile.musicEnabled}
              title="Lagu Remix DJ Bukan Superstar (ON/OFF)"
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition sm:px-3 ${
                profile.musicEnabled
                  ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/12 bg-white/[0.05] text-slate-300 hover:text-white'
              }`}
            >
              {profile.musicEnabled ? (
                <Music className="h-4 w-4 animate-pulse text-emerald-300" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{profile.musicEnabled ? 'Lagu ON' : 'Lagu OFF'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenChannel}
              className="hidden min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/12 bg-white/[0.05] px-3 text-xs font-semibold text-slate-100 transition hover:bg-white/10 xl:inline-flex"
            >
              <Send className="h-3.5 w-3.5 text-[var(--accent-bright)]" aria-hidden="true" />
              <span>Channel</span>
            </button>

            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'notif' ? null : 'notif')}
              aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
              aria-expanded={openMenu === 'notif'}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-slate-100 transition hover:bg-white/10"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="font-mono-num absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--accent-primary)] px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onLogout}
              aria-label="Keluar dari akun"
              className="hidden min-h-[42px] items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25 md:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>

            {openMenu === 'theme' && (
              <div
                role="dialog"
                aria-label="Pilihan tema"
                className="liquid-glass absolute top-13 right-0 z-40 w-56 rounded-2xl p-2 shadow-2xl"
              >
                <div className="flex items-center justify-between px-2 py-1.5">
                  <span className="text-xs font-semibold text-slate-200">Pilih Tema</span>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(null)}
                    aria-label="Tutup menu tema"
                    className="rounded-lg p-1 text-slate-400 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-1 space-y-1">
                  {THEME_OPTIONS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onChangeTheme(t.id);
                        setOpenMenu(null);
                      }}
                      className={`flex min-h-[40px] w-full items-center gap-2.5 rounded-xl px-3 text-left text-xs font-medium transition ${
                        profile.theme === t.id
                          ? 'bg-[var(--accent-primary)]/25 text-white'
                          : 'text-slate-300 hover:bg-white/5'
                      }`}
                    >
                      <span className={`h-3 w-3 rounded-full ${t.swatch}`} aria-hidden="true" />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {openMenu === 'notif' && (
              <div
                role="dialog"
                aria-label="Daftar notifikasi"
                className="liquid-glass absolute top-13 right-0 z-40 w-80 rounded-2xl p-3 shadow-2xl"
              >
                <div className="flex items-center justify-between pb-2">
                  <span className="text-xs font-semibold text-white">Notifikasi Aktivitas</span>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={onMarkAllRead}
                        className="text-xs font-medium text-[var(--accent-bright)] hover:underline"
                      >
                        Tandai dibaca
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setOpenMenu(null)}
                      aria-label="Tutup notifikasi"
                      className="rounded-lg p-1 text-slate-400 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-xl border p-2.5 ${
                        n.read
                          ? 'border-white/5 bg-white/[0.02] text-slate-400'
                          : 'border-[var(--accent-primary)]/35 bg-[var(--accent-primary)]/10 text-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{n.title}</span>
                        <span className="font-mono-num text-[11px] text-slate-400">{n.time}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Slide-out Categorized Menu Drawer (Menu Bug + Features + Logout) */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu Utama & Menu Bug Gojo X"
          className="fixed inset-0 z-50 flex bg-black/70 backdrop-blur-sm"
        >
          <div className="liquid-glass flex h-full w-80 max-w-[90vw] flex-col justify-between overflow-y-auto p-5 shadow-2xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-3">
                  <img
                    src={profile.avatarUrl}
                    alt="Foto Profil Gojo X"
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 rounded-2xl border border-[var(--accent-primary)] object-cover"
                  />
                  <div>
                    <div className="font-display text-base font-extrabold text-white">MENU GOJO X</div>
                    <div className="text-[11px] text-violet-200/80">
                      {profile.displayName} · Powered by Jacob
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Tutup menu"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Categorized Bug Menu */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-violet-300 uppercase">
                  <Bug className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Menu Bug (Pilih Sebelum Bug)</span>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {(Object.keys(PAYLOAD_CATALOG) as PayloadId[]).map((pid) => {
                    const spec = PAYLOAD_CATALOG[pid];
                    const badgeStyle =
                      spec.category === 'Crash & Layar'
                        ? 'border-rose-400/35 bg-rose-500/12 text-rose-200'
                        : spec.category === 'Media & Chat'
                          ? 'border-amber-400/35 bg-amber-500/12 text-amber-200'
                          : 'border-violet-400/35 bg-violet-500/15 text-violet-100';
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => {
                          onSelectToolFromMenu('bug', pid);
                          setDrawerOpen(false);
                        }}
                        className={`flex min-h-[46px] items-center justify-between rounded-xl border px-3 py-2 text-left transition hover:scale-[1.01] ${badgeStyle}`}
                      >
                        <div>
                          <div className="text-xs font-bold">{spec.label}</div>
                          <div className="text-[10px] opacity-80">{spec.category}</div>
                        </div>
                        <span className="rounded bg-black/35 px-2 py-0.5 text-[10px] font-semibold">
                          Pilih
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Special Tools & Entertainment Shortcuts */}
              <div className="space-y-1.5 border-t border-white/10 pt-3">
                <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                  Fitur Spesial &amp; Hiburan
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectToolFromMenu('unban');
                    setDrawerOpen(false);
                  }}
                  className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl border border-emerald-400/30 bg-emerald-500/12 px-3 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20"
                >
                  <Unlock className="h-4 w-4" aria-hidden="true" />
                  <span>Buka Banned WA</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenToolHubSection('movie');
                    setDrawerOpen(false);
                  }}
                  className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-semibold text-slate-100 hover:bg-white/10"
                >
                  <Film className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
                  <span>Nonton Bareng &amp; Movie</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenToolHubSection('news');
                    setDrawerOpen(false);
                  }}
                  className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-semibold text-slate-100 hover:bg-white/10"
                >
                  <Newspaper className="h-4 w-4 text-sky-300" aria-hidden="true" />
                  <span>Berita Indonesia Terkini</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectTab('profile');
                    setDrawerOpen(false);
                  }}
                  className="flex min-h-[42px] w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-semibold text-slate-100 hover:bg-white/10"
                >
                  <Wrench className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
                  <span>Ganti Foto Profil (PP)</span>
                </button>
              </div>

              <a
                href={WHATSAPP_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[42px] items-center justify-between rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
              >
                <span>Saluran WhatsApp Resmi</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                onLogout();
              }}
              className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-rose-500/45 bg-rose-500/20 text-xs font-bold text-rose-100 hover:bg-rose-500/35"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Keluar Akun (Logout)</span>
            </button>
          </div>
          <button
            type="button"
            aria-label="Tutup latar menu"
            onClick={() => setDrawerOpen(false)}
            className="flex-1 cursor-default"
          />
        </div>
      )}
    </>
  );
}
