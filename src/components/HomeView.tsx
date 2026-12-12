import {
  ArrowRight,
  Ban,
  Bot,
  Film,
  Gamepad2,
  LayoutGrid,
  Mail,
  MessageSquarePlus,
  PhoneCall,
  Shield,
  Sparkles,
  Unlock,
  User,
  Volume2,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { ToolPanels } from './ToolPanels';
import { playInfiniteVoidChime } from '../utils/soundFx';
import type {
  ActivityLog,
  NavTab,
  PayloadId,
  PersonaMode,
  SenderSession,
  ToolId,
  UserProfile,
} from '../types';

interface HomeViewProps {
  profile: UserProfile;
  activeTool: ToolId;
  selectedBugPayload: PayloadId | null;
  senderSession: SenderSession;
  onUpdateSender: (next: SenderSession) => void;
  onSelectTool: (tool: ToolId) => void;
  onOpenMenuBug: () => void;
  onSelectBugPayload: (id: PayloadId) => void;
  onToggleGojoMode: () => void;
  onNavigateTab: (tab: NavTab) => void;
  onStartChatWithPersona: (persona: PersonaMode) => void;
  onLogActivity: (entry: Omit<ActivityLog, 'id' | 'timestamp'>) => void;
  logsCount: number;
}

const TOOL_CARDS: Array<{
  id: ToolId;
  label: string;
  sublabel: string;
  Icon: typeof Wrench;
}> = [
  { id: 'bug', label: 'Bug Tool', sublabel: 'Nomor · Saluran · Grup', Icon: Wrench },
  { id: 'banned', label: 'Banned Akun', sublabel: 'Blokir Nomor Target', Icon: Ban },
  { id: 'unban', label: 'Buka Banned WA', sublabel: 'Pulihkan Akun Terblokir', Icon: Unlock },
  { id: 'sender', label: 'Pasang Sender', sublabel: 'Wajib untuk Bug & Ban', Icon: Mail },
  { id: 'vpn', label: 'VPN Connect', sublabel: 'Tunnel Node Aman', Icon: Shield },
  { id: 'remote', label: 'Rat HP (Remote)', sublabel: 'Kontrol Perangkat Jarak Jauh', Icon: Gamepad2 },
  { id: 'tracking', label: 'Tracking Number', sublabel: 'Lacak Prefix & Operator', Icon: PhoneCall },
  { id: 'more', label: 'More Tool', sublabel: 'Encoder & Inspektor', Icon: LayoutGrid },
];

export function HomeView({
  profile,
  activeTool,
  selectedBugPayload,
  senderSession,
  onUpdateSender,
  onSelectTool,
  onOpenMenuBug,
  onSelectBugPayload,
  onToggleGojoMode,
  onNavigateTab,
  onStartChatWithPersona,
  onLogActivity,
  logsCount,
}: HomeViewProps) {
  const [heroVideoMode, setHeroVideoMode] = useState(true);

  return (
    <div className="animate-fade-slide-up grid gap-6 lg:grid-cols-[370px_1fr] lg:items-start">
      {/* Left Hub Column */}
      <div className="min-w-0 space-y-4">
        <section className="liquid-glass rounded-2xl p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)]/25 text-[var(--accent-bright)]">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display truncate text-sm font-bold text-white">
                  Squad Group &amp; Gojo AI
                </h2>
                <p className="truncate text-xs text-slate-300">
                  Chat grup, stiker, foto &amp; tanya Gojo AI!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onStartChatWithPersona('gojo')}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-semibold text-white shadow-md shadow-[var(--accent-glow)] transition hover:opacity-95"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>+ Chat</span>
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/30 p-3">
            <img
              src={profile.avatarUrl}
              alt={`Avatar ${profile.displayName}`}
              referrerPolicy="no-referrer"
              className="h-14 w-14 shrink-0 rounded-full border border-[var(--accent-primary)]/60 object-cover"
            />
            <div className="flex flex-1 items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigateTab('chat')}
                className="flex min-h-[48px] flex-1 flex-col items-center justify-center gap-1 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-[var(--accent-primary)]"
              >
                <User className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
                <span>Grup Chat</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('tool')}
                className="flex min-h-[48px] flex-1 flex-col items-center justify-center gap-1 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/18 px-3 py-2 text-xs font-semibold text-white transition hover:bg-[var(--accent-primary)]/28"
              >
                <Sparkles className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
                <span>Tool Hub</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('chat')}
            className="mt-3 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-[var(--accent-bright)] transition hover:bg-white/[0.04]"
          >
            <span>Buka Chat Grup &amp; Stiker</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>

        {/* System Online & Gojo Mode Bar */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab('status')}
            className="liquid-glass flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold text-slate-100 transition hover:border-white/30"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
            <span>Status ({logsCount})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onToggleGojoMode();
              if (!profile.gojoMode) {
                playInfiniteVoidChime(profile.soundEnabled);
              }
            }}
            aria-pressed={profile.gojoMode}
            className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition ${
              profile.gojoMode
                ? 'gojo-purple-aura border-[var(--accent-primary)] bg-[var(--accent-primary)]/30 text-white'
                : 'liquid-glass text-slate-200 hover:border-white/30'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-bright)]" aria-hidden="true" />
            <span>Gojo Mode {profile.gojoMode ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* GOJO SATORU Video / Comic Hero Banner */}
        <section className="liquid-glass gojo-purple-aura overflow-hidden rounded-2xl bg-[#08080a]">
          <div className="relative h-52 w-full overflow-hidden">
            <img
              src="/assets/gojo-hero.png"
              alt="Gojo Satoru Infinite Void"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
            {heroVideoMode && (
              <video
                autoPlay
                loop
                muted
                playsInline
                onLoadedMetadata={(e) => {
                  if (e.currentTarget.currentTime < 2) {
                    e.currentTarget.currentTime = 2;
                  }
                }}
                className="absolute inset-0 h-full w-full object-cover object-center"
              >
                <source
                  src="/assets/aistudio/vidssave.com_GOJO_4K_CLIPS_720P_fad422ca.mp4"
                  type="video/mp4"
                />
              </video>
            )}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-black/25"
              aria-hidden="true"
            />

            <div className="absolute inset-x-0 top-3 z-10 flex items-center justify-between px-4">
              <span className="rounded-md border border-white/15 bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-violet-200 backdrop-blur-sm">
                {profile.gojoMode ? 'INFINITE VOID LIVE' : 'POWERED BY JACOB'}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setHeroVideoMode((p) => !p)}
                  aria-label="Ganti mode video atau poster Gojo"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm transition hover:bg-[var(--accent-primary)]"
                >
                  <Film className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => playInfiniteVoidChime(true)}
                  aria-label="Putar efek suara Infinite Void"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm transition hover:bg-[var(--accent-primary)]"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 px-4 pb-4">
              <div>
                <h2 className="font-display text-xl font-extrabold tracking-tight text-white">
                  GOJO SATORU
                </h2>
                <p className="text-xs text-slate-200">五条 悟 · &ldquo;Infinite Void...&rdquo;</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('tool')}
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--accent-primary)] px-3 text-xs font-semibold text-white shadow-lg shadow-violet-900/50 transition hover:opacity-95"
              >
                <span>Buka Tool</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Welcome Back Card */}
        <button
          type="button"
          onClick={() => onNavigateTab('profile')}
          className="liquid-glass flex min-h-[68px] w-full items-center justify-between gap-3 rounded-2xl p-4 text-left transition hover:border-white/30"
        >
          <div className="flex items-center gap-3">
            <img
              src={profile.avatarUrl}
              alt="Profil Gojo X"
              referrerPolicy="no-referrer"
              className="h-11 w-11 rounded-full border border-white/20 object-cover"
            />
            <div>
              <p className="text-xs text-slate-300">
                Welcome Back · Role {profile.roleLabel}
              </p>
              <p className="font-display text-sm font-bold text-white">
                {profile.displayName} · Powered by Jacob
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-300" aria-hidden="true" />
        </button>
      </div>

      {/* Right Workspace Column */}
      <div className="min-w-0 space-y-5">
        <section aria-label="Daftar alat Gojo X">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-display text-lg font-bold text-white">
              Gojo X Tools &amp; Domain
            </h1>
            <span
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                senderSession.connected
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-amber-500/20 text-amber-200'
              }`}
            >
              {senderSession.connected
                ? `Sender: ${senderSession.senderNumber}`
                : 'Sender Belum Terpasang'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {TOOL_CARDS.map(({ id, label, sublabel, Icon }) => {
              const active = activeTool === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectTool(id)}
                  aria-pressed={active}
                  className={`flex min-h-[84px] flex-col items-start justify-between rounded-2xl p-3.5 text-left transition hover:-translate-y-0.5 ${
                    active
                      ? 'gojo-purple-aura border border-[var(--accent-primary)] bg-[var(--accent-primary)]/22 text-white'
                      : 'liquid-glass text-slate-200 hover:border-white/30'
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      active
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-white/[0.07] text-[var(--accent-bright)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="mt-2.5 w-full">
                    <div className="truncate text-sm font-semibold">{label}</div>
                    <div className="truncate text-[11px] text-slate-400">{sublabel}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <ToolPanels
          activeTool={activeTool}
          senderSession={senderSession}
          selectedBugPayload={selectedBugPayload}
          onOpenMenuBug={onOpenMenuBug}
          onSelectBugPayload={onSelectBugPayload}
          onUpdateSender={onUpdateSender}
          onSelectTool={onSelectTool}
          soundEnabled={profile.soundEnabled}
          defaultPrivateMode={profile.defaultPrivateMode}
          onLogActivity={onLogActivity}
        />
      </div>
    </div>
  );
}
