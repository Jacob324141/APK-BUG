import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  Crown,
  Download,
  ExternalLink,
  Film,
  Gamepad2,
  HeartHandshake,
  Loader2,
  Music,
  Newspaper,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Send,
  Share2,
  Sparkles,
  Users,
  Volume2,
} from 'lucide-react';
import {
  DYNAMIC_TRACKS,
  GOJO_VIDEO_CLIPS,
  QURAN_SURAHS,
  STREAMING_EMBEDS,
  WATCH_PARTY_MOVIES,
} from '../data/quranData';
import {
  applyChessMove,
  checkTicTacToeWinner,
  createInitialChessBoard,
  getLegalChessMoves,
  pickChessBotMove,
  pickTicTacToeBotMove,
  type ChessBoard,
  type ChessPiece,
  type ChessPos,
  type TicCell,
} from '../game/boardGamesLogic';
import {
  BilliardBotGame,
  MarioRpgBattleGame,
  RacingBattleBotGame,
  SuitBattleBotGame,
} from './ArcadeGames';
import { playTone } from '../utils/soundFx';
import type { NewsArticle } from '../types';

export type ToolSection = 'media' | 'music' | 'movie' | 'news' | 'games' | 'quran';

interface ToolHubViewProps {
  section?: ToolSection;
  onChangeSection?: (section: ToolSection) => void;
  highScore: number;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onUpdateHighScore: (score: number) => void;
}

export function ToolHubView({
  section: sectionProp,
  onChangeSection,
  highScore,
  soundEnabled,
  musicEnabled,
  onToggleMusic,
  onUpdateHighScore,
}: ToolHubViewProps) {
  const [localSection, setLocalSection] = useState<ToolSection>('media');
  const section = sectionProp ?? localSection;
  const setSection = (s: ToolSection) => {
    setLocalSection(s);
    onChangeSection?.(s);
  };

  return (
    <div className="animate-fade-slide-up mx-auto max-w-6xl space-y-5">
      <div className="liquid-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div>
          <h1 className="font-display text-lg font-bold text-white">Gojo X Tool Hub</h1>
          <p className="text-xs text-slate-300">
            Media Share · Donate · Spotify/TikTok/YT · Nonton Movie · Berita Indonesia · Game · Al-Qur&apos;an
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'media', label: 'Share, Donate & DL', Icon: Share2 },
              { id: 'music', label: 'Lagu, Spotify & TikTok', Icon: Music },
              { id: 'movie', label: 'Nonton Movie', Icon: Film },
              { id: 'news', label: 'Berita Indonesia', Icon: Newspaper },
              { id: 'games', label: 'Mini Game vs Bot', Icon: Gamepad2 },
              { id: 'quran', label: "Al-Qur'an", Icon: BookOpen },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={section === id}
              onClick={() => setSection(id)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold ${
                section === id
                  ? 'bg-[var(--accent-primary)] text-white shadow-md shadow-[var(--accent-glow)]'
                  : 'border border-white/12 bg-black/30 text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {section === 'media' && <MediaShareDonateDownloadSection soundEnabled={soundEnabled} />}
      {section === 'music' && (
        <MusicAndVideoSection
          soundEnabled={soundEnabled}
          musicEnabled={musicEnabled}
          onToggleMusic={onToggleMusic}
        />
      )}
      {section === 'movie' && <WatchPartyMovieSection />}
      {section === 'news' && <IndonesiaNewsSection />}
      {section === 'games' && (
        <MiniGamesSection
          highScore={highScore}
          soundEnabled={soundEnabled}
          onUpdateHighScore={onUpdateHighScore}
        />
      )}
      {section === 'quran' && <QuranSection />}
    </div>
  );
}

function MediaShareDonateDownloadSection({ soundEnabled }: { soundEnabled: boolean }) {
  const [copiedShare, setCopiedShare] = useState(false);
  const [donateAmount, setDonateAmount] = useState(25000);
  const [donateMethod, setDonateMethod] = useState<'DANA' | 'GoPay' | 'OVO' | 'QRIS'>('DANA');
  const [donateStatus, setDonateStatus] = useState<string | null>(null);
  const [dlUrl, setDlUrl] = useState('https://www.tiktok.com/@gojox/video/740123');
  const [dlFormat, setDlFormat] = useState<'MP4 1080p' | 'MP3 Audio' | 'Thumbnail'>('MP4 1080p');
  const [dlResult, setDlResult] = useState<string | null>(null);

  const shareText = `Cobain Gojo X — Powered by Jacob!`;

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      setCopiedShare(true);
    }
  };

  const handleDonate = () => {
    playTone(soundEnabled, 680, 0.14, 'triangle', 0.06);
    setDonateStatus(
      `Terima kasih! Dukungan Rp ${donateAmount.toLocaleString('id-ID')} via ${donateMethod} untuk Jacob telah masuk.`
    );
  };

  const handleProcessDownload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dlUrl.trim()) return;
    playTone(soundEnabled, 580, 0.12, 'sine', 0.06);
    setDlResult(`Paket ${dlFormat} siap diunduh dari tautan (${dlUrl.slice(0, 38)}...)`);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {/* Media Share */}
      <section className="liquid-glass space-y-4 rounded-2xl p-5">
        <div className="flex items-center gap-2.5">
          <Share2 className="h-5 w-5 text-[var(--accent-bright)]" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-white">Media Share</h2>
        </div>
        <p className="text-xs text-slate-300">
          Bagikan aplikasi Gojo X ke teman atau buka platform musik &amp; video favoritmu langsung.
        </p>

        <button
          type="button"
          onClick={handleCopyShare}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white"
        >
          {copiedShare ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span>{copiedShare ? 'Link Berhasil Disalin!' : 'Salin Link Media Share'}</span>
        </button>

        <div className="space-y-2 pt-1">
          <div className="text-xs font-semibold text-slate-300">Buka Platform:</div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { name: 'Spotify', url: 'https://open.spotify.com' },
              { name: 'TikTok', url: 'https://www.tiktok.com' },
              { name: 'YouTube', url: 'https://www.youtube.com' },
            ].map((p) => (
              <a
                key={p.name}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-white/15 bg-black/35 text-xs font-semibold text-white hover:border-[var(--accent-primary)]"
              >
                <span>{p.name}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Donate to Jacob */}
      <section className="liquid-glass space-y-4 rounded-2xl p-5">
        <div className="flex items-center gap-2.5">
          <HeartHandshake className="h-5 w-5 text-rose-400" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-white">Donate (Jacob)</h2>
        </div>
        <p className="text-xs text-slate-300">
          Kirim dukungan ke Jacob melalui DANA, GoPay, OVO, atau QRIS.
        </p>
        <div className="grid grid-cols-4 gap-1.5">
          {(['DANA', 'GoPay', 'OVO', 'QRIS'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setDonateMethod(m)}
              className={`min-h-[34px] rounded-lg text-[11px] font-bold ${
                donateMethod === m
                  ? 'bg-emerald-600 text-white'
                  : 'border border-white/12 bg-black/30 text-slate-300'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[10000, 25000, 50000].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setDonateAmount(amt)}
              className={`min-h-[40px] rounded-xl text-xs font-bold ${
                donateAmount === amt
                  ? 'bg-rose-600 text-white'
                  : 'border border-white/15 bg-black/30 text-slate-200'
              }`}
            >
              Rp {amt / 1000}K
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleDonate}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-fuchsia-600 text-xs font-bold text-white"
        >
          <Crown className="h-4 w-4" aria-hidden="true" />
          <span>
            Kirim Rp {donateAmount.toLocaleString('id-ID')} ({donateMethod})
          </span>
        </button>
        {donateStatus && (
          <p className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 p-2.5 text-xs text-emerald-200">
            {donateStatus}
          </p>
        )}
      </section>

      {/* Media Downloader */}
      <section className="liquid-glass space-y-4 rounded-2xl p-5">
        <div className="flex items-center gap-2.5">
          <Download className="h-5 w-5 text-cyan-400" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-white">Download Media</h2>
        </div>
        <form onSubmit={handleProcessDownload} className="space-y-3">
          <input
            type="url"
            aria-label="URL video atau lagu"
            value={dlUrl}
            onChange={(e) => setDlUrl(e.target.value)}
            placeholder="Tempel link TikTok / YouTube / Spotify..."
            className="min-h-[42px] w-full rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white"
          />
          <div className="grid grid-cols-3 gap-2">
            {(['MP4 1080p', 'MP3 Audio', 'Thumbnail'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setDlFormat(fmt)}
                className={`min-h-[38px] rounded-xl text-[11px] font-semibold ${
                  dlFormat === fmt
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'border border-white/12 bg-black/30 text-slate-300'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 text-xs font-bold text-white hover:bg-cyan-500"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Proses Unduhan ({dlFormat})</span>
          </button>
        </form>
        {dlResult && (
          <p className="rounded-xl border border-cyan-400/35 bg-cyan-500/15 p-2.5 text-xs text-cyan-100">
            {dlResult}
          </p>
        )}
      </section>
    </div>
  );
}

function MusicAndVideoSection({
  soundEnabled,
  musicEnabled,
  onToggleMusic,
}: {
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleMusic: () => void;
}) {
  const [trackIndex, setTrackIndex] = useState(0);
  const [playingSynth, setPlayingSynth] = useState(false);
  const [bars, setBars] = useState<number[]>([35, 65, 48, 82, 54, 70, 42, 60]);
  const [activeEmbed, setActiveEmbed] = useState(STREAMING_EMBEDS[0]);
  const [clipIndex, setClipIndex] = useState(0);
  const stepRef = useRef(0);

  const activeTrack = DYNAMIC_TRACKS[trackIndex];
  const activeClip = GOJO_VIDEO_CLIPS[clipIndex];

  useEffect(() => {
    if (!playingSynth && !musicEnabled) return;
    const intervalMs = playingSynth ? Math.round((60 / activeTrack.bpm) * 500) : 280;
    const id = window.setInterval(() => {
      if (playingSynth && soundEnabled) {
        const noteFreq = activeTrack.scale[stepRef.current % activeTrack.scale.length];
        stepRef.current += 1;
        playTone(true, noteFreq, 0.22, 'triangle', 0.05);
      }
      setBars(Array.from({ length: 8 }, () => Math.floor(22 + Math.random() * 78)));
    }, intervalMs);

    return () => clearInterval(id);
  }, [playingSynth, musicEnabled, activeTrack, soundEnabled]);

  return (
    <div className="space-y-5">
      {/* Main User Remix Track Banner (ON/OFF) */}
      <section className="liquid-glass gojo-purple-aura flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-600 to-fuchsia-500 text-white shadow-lg">
            <Music className={`h-6 w-6 ${musicEnabled ? 'animate-spin-slow' : ''}`} aria-hidden="true" />
          </div>
          <div>
            <div className="font-display text-base font-bold text-white">
              DJ Bukan Superstar — Breakbeat Remix (Lagu Kamu)
            </div>
            <p className="text-xs text-violet-200/85">
              Putar lagu remix utama di latar aplikasi — bisa dinyalakan (ON) atau dimatikan (OFF) kapan saja.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleMusic}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-xs font-bold text-white shadow-lg transition ${
            musicEnabled ? 'bg-rose-600 hover:bg-rose-500' : 'bg-emerald-600 hover:bg-emerald-500'
          }`}
        >
          {musicEnabled ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          <span>{musicEnabled ? 'Matikan Lagu (OFF)' : 'Putar Lagu (ON)'}</span>
        </button>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Embedded Spotify / YouTube / TikTok Music Player */}
        <section className="liquid-glass space-y-4 rounded-2xl p-5">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Dengarkan Spotify, YouTube &amp; TikTok
            </h2>
            <p className="text-xs text-slate-300">
              Pilih platform streaming untuk memutar musik langsung di dalam Gojo X
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {STREAMING_EMBEDS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveEmbed(item)}
                className={`min-h-[40px] rounded-xl text-xs font-bold transition ${
                  activeEmbed.id === item.id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'border border-white/12 bg-black/30 text-slate-300 hover:text-white'
                }`}
              >
                {item.platform}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/15 bg-black/60">
            <iframe
              key={activeEmbed.id}
              title={activeEmbed.title}
              src={activeEmbed.embedUrl}
              className="h-56 w-full border-0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            />
          </div>

          <a
            href={activeEmbed.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-black/35 text-xs font-semibold text-white hover:border-[var(--accent-primary)]"
          >
            <span>Buka Langsung di {activeEmbed.platform}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </section>

        {/* Dynamic Equalizer + Gojo Video Clips */}
        <section className="liquid-glass space-y-4 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display flex items-center gap-2 text-lg font-bold text-white">
                <Volume2 className="h-5 w-5 text-[var(--accent-bright)]" aria-hidden="true" />
                <span>Pemutar Lagu &amp; Dynamic Equalizer</span>
              </h2>
              <p className="text-xs text-slate-300">Visualisasi dynamic &amp; klip video Gojo</p>
            </div>
            <span className="font-mono-num rounded-lg bg-[var(--accent-primary)]/20 px-2.5 py-1 text-xs font-semibold text-violet-200">
              {activeTrack.bpm} BPM
            </span>
          </div>

          <div className="flex h-24 items-end justify-center gap-2 rounded-2xl border border-white/10 bg-black/45 p-4">
            {bars.map((val, idx) => (
              <div
                key={idx}
                className="w-5 rounded-t-lg bg-gradient-to-t from-violet-600 via-fuchsia-500 to-cyan-300 transition-[height] duration-150"
                style={{ height: `${playingSynth || musicEnabled ? val : 18}%` }}
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {DYNAMIC_TRACKS.map((tr, i) => (
              <button
                key={tr.id}
                type="button"
                onClick={() => {
                  setTrackIndex(i);
                  setPlayingSynth(true);
                }}
                className={`rounded-xl border p-2.5 text-left text-[11px] transition ${
                  trackIndex === i
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/20 text-white'
                    : 'border-white/10 bg-black/25 text-slate-300'
                }`}
              >
                <div className="truncate font-bold">{tr.title}</div>
                <div className="text-[10px] text-[var(--accent-bright)]">{tr.bpm} BPM</div>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPlayingSynth((p) => !p)}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] text-xs font-bold text-white"
          >
            {playingSynth ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{playingSynth ? 'Jeda Beat Synth' : `Putar Beat: ${activeTrack.title}`}</span>
          </button>

          <div className="overflow-hidden rounded-2xl border border-white/15 bg-black">
            <video
              key={activeClip.src}
              controls
              playsInline
              poster="/assets/gojo-hero.png"
              className="aspect-video w-full object-cover"
            >
              <source src={activeClip.src} type="video/mp4" />
            </video>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {GOJO_VIDEO_CLIPS.map((clip, i) => (
              <button
                key={clip.id}
                type="button"
                onClick={() => setClipIndex(i)}
                className={`min-h-[36px] flex-1 rounded-xl border px-2.5 text-[11px] font-semibold ${
                  clipIndex === i
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/25 text-white'
                    : 'border-white/10 bg-black/25 text-slate-300'
                }`}
              >
                Klip {i + 1}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function WatchPartyMovieSection() {
  const [selectedMovie, setSelectedMovie] = useState(WATCH_PARTY_MOVIES[0]);
  const [customUrl, setCustomUrl] = useState('');
  const [roomChat, setRoomChat] = useState<Array<{ id: string; user: string; text: string }>>([
    { id: 'wp-1', user: 'Jacob (Host)', text: 'Gas nonton bareng squad! Tulis reaksi kalian di sini.' },
    { id: 'wp-2', user: 'Gojo', text: 'Scene Infinite Void emang paling keren sih!' },
  ]);
  const [chatDraft, setChatDraft] = useState('');

  const handleSendReaction = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = chatDraft.trim();
    if (!clean) return;
    setRoomChat((prev) => [...prev, { id: `wp-${Date.now()}`, user: 'Kamu', text: clean }]);
    setChatDraft('');
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
      <section className="liquid-glass space-y-4 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display flex items-center gap-2 text-lg font-bold text-white">
              <Film className="h-5 w-5 text-[var(--accent-bright)]" aria-hidden="true" />
              <span>Nonton Bareng &amp; Movie Room</span>
            </h2>
            <p className="text-xs text-slate-300">
              {selectedMovie.title} · {selectedMovie.genre}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Room Live · 4 Penonton</span>
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/15 bg-black">
          {selectedMovie.type === 'mp4' ? (
            <video
              key={selectedMovie.src}
              controls
              playsInline
              poster="/assets/gojo-hero.png"
              className="aspect-video w-full object-cover"
            >
              <source src={selectedMovie.src} type="video/mp4" />
            </video>
          ) : (
            <iframe
              key={selectedMovie.src}
              title={selectedMovie.title}
              src={selectedMovie.src}
              className="aspect-video w-full border-0"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          )}
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          {WATCH_PARTY_MOVIES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedMovie(m)}
              className={`rounded-xl border p-3 text-left text-xs transition ${
                selectedMovie.id === m.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/20 text-white'
                  : 'border-white/10 bg-black/30 text-slate-300 hover:border-white/25'
              }`}
            >
              <div className="truncate font-bold">{m.title}</div>
              <div className="mt-0.5 text-[10px] text-slate-400">
                {m.genre} · {m.duration}
              </div>
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="url"
            aria-label="Tempel link video YouTube embed atau MP4"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="Tempel link video MP4 / YouTube Embed untuk ditonton bareng..."
            className="min-h-[42px] flex-1 rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white"
          />
          <button
            type="button"
            onClick={() => {
              const trimmed = customUrl.trim();
              if (!trimmed) return;
              const isMp4 = trimmed.endsWith('.mp4');
              setSelectedMovie({
                id: 'custom',
                title: 'Stream Custom Squad',
                genre: isMp4 ? 'Video MP4' : 'Embed Stream',
                duration: 'Live',
                type: isMp4 ? 'mp4' : 'youtube',
                src: trimmed,
              } as typeof selectedMovie);
            }}
            className="min-h-[42px] rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white"
          >
            Putar
          </button>
        </div>
      </section>

      <section className="liquid-glass flex flex-col justify-between space-y-3 rounded-2xl p-4">
        <div>
          <h3 className="font-display text-sm font-bold text-white">Chat Nonton Bareng</h3>
          <p className="text-[11px] text-slate-400">Komentar langsung selama movie diputar</p>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto py-2" style={{ maxHeight: 310 }}>
          {roomChat.map((c) => (
            <div key={c.id} className="rounded-xl border border-white/10 bg-black/35 p-2.5 text-xs">
              <div className="font-bold text-[var(--accent-bright)]">{c.user}</div>
              <div className="mt-0.5 text-slate-200">{c.text}</div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSendReaction} className="flex gap-2">
          <input
            type="text"
            aria-label="Komentar nonton bareng"
            value={chatDraft}
            onChange={(e) => setChatDraft(e.target.value)}
            placeholder="Ketik reaksi..."
            className="min-h-[40px] min-w-0 flex-1 rounded-xl border border-white/15 bg-black/45 px-3 text-xs text-white"
          />
          <button
            type="submit"
            aria-label="Kirim komentar movie"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </section>
    </div>
  );
}

function IndonesiaNewsSection() {
  const [category, setCategory] = useState<'terkini' | 'teknologi' | 'olahraga'>('terkini');
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = async (cat: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/news?category=${encodeURIComponent(cat)}`);
      const data = (await res.json()) as { articles?: NewsArticle[]; error?: string };
      if (!res.ok || !data.articles?.length) {
        throw new Error(data.error || 'Gagal memuat berita Indonesia.');
      }
      setArticles(data.articles);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memuat berita.');
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews(category);
  }, [category]);

  return (
    <div className="space-y-4">
      <div className="liquid-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div>
          <h2 className="font-display flex items-center gap-2 text-lg font-bold text-white">
            <Newspaper className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <span>Berita Indonesia Terkini</span>
          </h2>
          <p className="text-xs text-slate-300">Kabar nasional, teknologi, dan olahraga langsung dari redaksi Indonesia</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'terkini', label: 'Terkini' },
              { id: 'teknologi', label: 'Teknologi' },
              { id: 'olahraga', label: 'Olahraga' },
            ] as const
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`min-h-[38px] rounded-xl px-3.5 text-xs font-semibold ${
                category === c.id
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'border border-white/12 bg-black/30 text-slate-300'
              }`}
            >
              {c.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => fetchNews(category)}
            aria-label="Muat ulang berita"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-black/30 text-slate-200 hover:text-white"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {loading && (
        <div className="liquid-glass flex items-center justify-center gap-2 rounded-2xl p-8 text-xs text-violet-200">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Mengambil berita Indonesia terbaru...</span>
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="liquid-glass flex items-center justify-between gap-3 rounded-2xl border-rose-500/40 p-5 text-xs text-rose-200"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </span>
          <button
            type="button"
            onClick={() => fetchNews(category)}
            className="min-h-[36px] rounded-xl bg-rose-600 px-3 text-xs font-bold text-white"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {!loading && articles.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((art) => (
            <a
              key={art.id}
              href={art.link}
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass flex flex-col justify-between gap-3 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-[var(--accent-primary)]"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] text-sky-300">
                  <span className="font-bold">{art.source}</span>
                  <span className="font-mono-num text-slate-400">{art.publishedAt}</span>
                </div>
                <h3 className="font-display text-sm font-bold leading-snug text-white">
                  {art.title}
                </h3>
                <p className="line-clamp-3 text-xs leading-relaxed text-slate-300">
                  {art.summary}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-bright)]">
                <span>Baca Selengkapnya</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function MiniGamesSection({
  soundEnabled,
}: {
  highScore?: number;
  soundEnabled: boolean;
  onUpdateHighScore?: (score: number) => void;
}) {
  const [gameTab, setGameTab] = useState<
    'tictactoe' | 'chess' | 'billiard' | 'suit' | 'racing' | 'mario-rpg'
  >('tictactoe');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'tictactoe', label: 'Tic-Tac-Toe' },
          { id: 'chess', label: 'Catur' },
          { id: 'billiard', label: 'Billiard' },
          { id: 'suit', label: 'Suit Battle' },
          { id: 'racing', label: 'Racing Battle' },
          { id: 'mario-rpg', label: 'Mario RPG Battle' },
        ].map((g) => (
          <button
            key={g.id}
            type="button"
            aria-pressed={gameTab === g.id}
            onClick={() => setGameTab(g.id as typeof gameTab)}
            className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold ${
              gameTab === g.id
                ? 'bg-[var(--accent-primary)] text-white shadow-md shadow-[var(--accent-glow)]'
                : 'liquid-glass text-slate-300 hover:text-white'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {gameTab === 'tictactoe' && <TicTacToeBotGame soundEnabled={soundEnabled} />}
      {gameTab === 'chess' && <MiniChessBotGame soundEnabled={soundEnabled} />}
      {gameTab === 'billiard' && <BilliardBotGame soundEnabled={soundEnabled} />}
      {gameTab === 'suit' && <SuitBattleBotGame soundEnabled={soundEnabled} />}
      {gameTab === 'racing' && <RacingBattleBotGame soundEnabled={soundEnabled} />}
      {gameTab === 'mario-rpg' && <MarioRpgBattleGame soundEnabled={soundEnabled} />}
    </div>
  );
}

function TicTacToeBotGame({ soundEnabled }: { soundEnabled: boolean }) {
  const [board, setBoard] = useState<TicCell[]>(Array(9).fill(null));
  const [score, setScore] = useState({ win: 0, draw: 0, lose: 0 });
  const winner = checkTicTacToeWinner(board);

  const handleCellClick = (idx: number) => {
    if (board[idx] || winner) return;
    const next = [...board];
    next[idx] = 'X';
    const afterPlayer = checkTicTacToeWinner(next);
    if (afterPlayer) {
      setBoard(next);
      if (afterPlayer === 'X') setScore((s) => ({ ...s, win: s.win + 1 }));
      else if (afterPlayer === 'draw') setScore((s) => ({ ...s, draw: s.draw + 1 }));
      playTone(soundEnabled, 660, 0.14, 'triangle', 0.06);
      return;
    }

    const botIdx = pickTicTacToeBotMove(next);
    if (botIdx !== null) {
      next[botIdx] = 'O';
      const afterBot = checkTicTacToeWinner(next);
      if (afterBot === 'O') setScore((s) => ({ ...s, lose: s.lose + 1 }));
      else if (afterBot === 'draw') setScore((s) => ({ ...s, draw: s.draw + 1 }));
    }
    setBoard(next);
    playTone(soundEnabled, 520, 0.08, 'sine', 0.05);
  };

  return (
    <div className="liquid-glass mx-auto max-w-md space-y-4 rounded-2xl p-5 text-center">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-bold text-white">Tic-Tac-Toe vs Gojo Bot</h2>
        <button
          type="button"
          onClick={() => setBoard(Array(9).fill(null))}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-white/15 bg-black/30 px-3 text-xs font-semibold text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="font-mono-num flex justify-center gap-4 text-xs text-slate-300">
        <span>Menang: {score.win}</span>
        <span>Seri: {score.draw}</span>
        <span>Bot: {score.lose}</span>
      </div>

      <div className="mx-auto grid max-w-[260px] grid-cols-3 gap-2.5">
        {board.map((cell, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handleCellClick(i)}
            aria-label={`Kotak ${i + 1} ${cell ?? 'kosong'}`}
            className="font-display flex h-20 items-center justify-center rounded-2xl border border-white/15 bg-black/40 text-3xl font-extrabold text-white transition hover:border-[var(--accent-primary)]"
          >
            <span className={cell === 'X' ? 'text-violet-300' : 'text-cyan-300'}>{cell}</span>
          </button>
        ))}
      </div>

      {winner && (
        <p className="text-sm font-bold text-[var(--accent-bright)]">
          {winner === 'draw' ? 'Hasil Seri!' : winner === 'X' ? 'Kamu Menang!' : 'Gojo Bot Menang!'}
        </p>
      )}
    </div>
  );
}

const PIECE_UNICODE: Record<ChessPiece['color'], Record<ChessPiece['type'], string>> = {
  w: { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙' },
  b: { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' },
};

function MiniChessBotGame({ soundEnabled }: { soundEnabled: boolean }) {
  const [board, setBoard] = useState<ChessBoard>(() => createInitialChessBoard());
  const [selected, setSelected] = useState<ChessPos | null>(null);
  const [status, setStatus] = useState('Giliran kamu (Putih)');

  const legalTargets = selected ? getLegalChessMoves(board, selected) : [];

  const handleSquareClick = (r: number, c: number) => {
    const piece = board[r][c];
    if (selected && legalTargets.some((m) => m.r === r && m.c === c)) {
      const { nextBoard, captured } = applyChessMove(board, selected, { r, c });
      setSelected(null);
      if (captured?.type === 'K') {
        setBoard(nextBoard);
        setStatus('Skakmat! Kamu menang atas Gojo Bot!');
        playTone(soundEnabled, 740, 0.2, 'triangle', 0.07);
        return;
      }

      const botMove = pickChessBotMove(nextBoard);
      if (!botMove) {
        setBoard(nextBoard);
        setStatus('Permainan selesai — Bot tidak punya langkah!');
        return;
      }
      const afterBot = applyChessMove(nextBoard, botMove.from, botMove.to);
      setBoard(afterBot.nextBoard);
      if (afterBot.captured?.type === 'K') {
        setStatus('Raja Putih tertangkap! Gojo Bot menang.');
      } else {
        setStatus('Giliran kamu (Putih)');
      }
      playTone(soundEnabled, 520, 0.08, 'sine', 0.05);
      return;
    }

    if (piece?.color === 'w') {
      setSelected({ r, c });
    } else {
      setSelected(null);
    }
  };

  const resetChess = () => {
    setBoard(createInitialChessBoard());
    setSelected(null);
    setStatus('Giliran kamu (Putih)');
  };

  return (
    <div className="liquid-glass mx-auto max-w-lg space-y-4 rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-white">Catur vs Gojo Bot</h2>
          <p className="text-xs text-violet-200">{status}</p>
        </div>
        <button
          type="button"
          onClick={resetChess}
          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-white/15 bg-black/30 px-3 text-xs font-semibold text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ulangi</span>
        </button>
      </div>

      <div className="mx-auto grid max-w-[360px] grid-cols-8 overflow-hidden rounded-xl border border-white/20">
        {board.map((row, r) =>
          row.map((cell, c) => {
            const isDark = (r + c) % 2 === 1;
            const isSelected = selected?.r === r && selected?.c === c;
            const isLegal = legalTargets.some((m) => m.r === r && m.c === c);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleSquareClick(r, c)}
                aria-label={`Petak ${r + 1},${c + 1}`}
                className={`relative flex aspect-square items-center justify-center text-2xl transition ${
                  isSelected
                    ? 'bg-violet-600'
                    : isDark
                      ? 'bg-[#1f1638]'
                      : 'bg-[#342659]'
                }`}
              >
                {cell && (
                  <span className={cell.color === 'w' ? 'text-white' : 'text-amber-300'}>
                    {PIECE_UNICODE[cell.color][cell.type]}
                  </span>
                )}
                {isLegal && (
                  <span
                    aria-hidden="true"
                    className="absolute h-3 w-3 rounded-full bg-emerald-400/80"
                  />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

function QuranSection() {
  const [selectedSurahId, setSelectedSurahId] = useState(QURAN_SURAHS[0].id);
  const [search, setSearch] = useState('');

  const filtered = QURAN_SURAHS.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.meaning.toLowerCase().includes(search.toLowerCase())
  );
  const activeSurah = QURAN_SURAHS.find((s) => s.id === selectedSurahId) ?? QURAN_SURAHS[0];

  return (
    <div className="grid gap-5 lg:grid-cols-[290px_1fr]">
      <div className="liquid-glass space-y-3 rounded-2xl p-4">
        <h2 className="font-display text-base font-bold text-white">Al-Qur&apos;an Digital</h2>
        <input
          type="search"
          aria-label="Cari surah Al-Qur'an"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari surah..."
          className="min-h-[40px] w-full rounded-xl border border-white/15 bg-black/40 px-3 text-xs text-white placeholder:text-slate-500"
        />
        <div className="space-y-1.5">
          {filtered.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedSurahId(s.id)}
              className={`flex min-h-[50px] w-full items-center justify-between rounded-xl px-3.5 text-left transition ${
                activeSurah.id === s.id
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'border border-white/10 bg-black/25 text-slate-200 hover:border-white/25'
              }`}
            >
              <div>
                <div className="text-xs font-bold">{s.name}</div>
                <div className="text-[11px] opacity-80">{s.meaning}</div>
              </div>
              <span className="text-base font-bold">{s.arabicName}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="liquid-glass space-y-4 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h3 className="font-display text-xl font-bold text-white">
              {activeSurah.name} ({activeSurah.meaning})
            </h3>
            <p className="text-xs text-slate-300">{activeSurah.revelation}</p>
          </div>
          <span className="text-2xl font-bold text-[var(--accent-bright)]">
            {activeSurah.arabicName}
          </span>
        </div>

        <div className="space-y-4">
          {activeSurah.verses.map((v) => (
            <div
              key={v.number}
              className="space-y-2 rounded-2xl border border-white/10 bg-black/35 p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)]/25 text-xs font-bold text-violet-200">
                  {v.number}
                </span>
                <p
                  dir="rtl"
                  lang="ar"
                  className="text-right text-xl leading-loose font-semibold text-white sm:text-2xl"
                >
                  {v.arabic}
                </p>
              </div>
              <p className="text-xs italic text-violet-200/90">{v.latin}</p>
              <p className="text-xs leading-relaxed text-slate-300">{v.translation}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
