import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Activity,
  AlertTriangle,
  Ban,
  BatteryCharging,
  Bug,
  Check,
  Copy,
  Cpu,
  DownloadCloud,
  Flashlight,
  Globe,
  Hourglass,
  Link2,
  Lock,
  Play,
  Radio,
  RotateCcw,
  Send,
  Shield,
  ShieldAlert,
  Smartphone,
  Square,
  Unlock,
  Vibrate,
  Wifi,
} from 'lucide-react';
import {
  analyzePhoneNumber,
  encodePayloadText,
  generateUnbanAppeal,
  getRatRoastMessage,
  PAYLOAD_CATALOG,
  validateBugTarget,
  validateTargetNumber,
  verifyRatUnlockCode,
  VPN_NODES,
} from '../utils/simulatorLogic';
import { playTone } from '../utils/soundFx';
import type {
  ActivityLog,
  BugTargetType,
  PayloadId,
  SenderSession,
  ToolId,
  VpnNode,
} from '../types';

interface ToolPanelsProps {
  activeTool: ToolId;
  senderSession: SenderSession;
  selectedBugPayload: PayloadId | null;
  onOpenMenuBug: () => void;
  onSelectBugPayload: (id: PayloadId) => void;
  onUpdateSender: (next: SenderSession) => void;
  onSelectTool: (tool: ToolId) => void;
  soundEnabled: boolean;
  defaultPrivateMode: boolean;
  onLogActivity: (entry: Omit<ActivityLog, 'id' | 'timestamp'>) => void;
}

export function ToolPanels({
  activeTool,
  senderSession,
  selectedBugPayload,
  onOpenMenuBug,
  onSelectBugPayload,
  onUpdateSender,
  onSelectTool,
  soundEnabled,
  defaultPrivateMode,
  onLogActivity,
}: ToolPanelsProps) {
  switch (activeTool) {
    case 'bug':
      return (
        <BugToolPanel
          senderSession={senderSession}
          selectedBugPayload={selectedBugPayload}
          onOpenMenuBug={onOpenMenuBug}
          onSelectBugPayload={onSelectBugPayload}
          onGoToSender={() => onSelectTool('sender')}
          soundEnabled={soundEnabled}
          defaultPrivateMode={defaultPrivateMode}
          onLogActivity={onLogActivity}
        />
      );
    case 'banned':
      return (
        <BannedAccountPanel
          senderSession={senderSession}
          onGoToSender={() => onSelectTool('sender')}
          soundEnabled={soundEnabled}
          onLogActivity={onLogActivity}
        />
      );
    case 'unban':
      return <UnbanWaPanel soundEnabled={soundEnabled} onLogActivity={onLogActivity} />;
    case 'sender':
      return (
        <SenderToolPanel
          senderSession={senderSession}
          onUpdateSender={onUpdateSender}
          soundEnabled={soundEnabled}
          onLogActivity={onLogActivity}
        />
      );
    case 'vpn':
      return <VpnToolPanel soundEnabled={soundEnabled} onLogActivity={onLogActivity} />;
    case 'remote':
      return <RemoteToolPanel soundEnabled={soundEnabled} onLogActivity={onLogActivity} />;
    case 'tracking':
      return <TrackingToolPanel soundEnabled={soundEnabled} onLogActivity={onLogActivity} />;
    case 'more':
      return <MoreToolPanel soundEnabled={soundEnabled} onLogActivity={onLogActivity} />;
  }
}

function SenderRequiredBanner({ onGoToSender }: { onGoToSender: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/45 bg-amber-500/15 p-3.5 text-xs text-amber-100"
    >
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
        <span>
          <strong>Sender belum terpasang!</strong> Pasang Sender dulu sebelum menjalankan modul ini.
        </span>
      </div>
      <button
        type="button"
        onClick={onGoToSender}
        className="min-h-[38px] rounded-xl bg-amber-500 px-3.5 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
      >
        Pasang Sender Sekarang
      </button>
    </div>
  );
}

function BugToolPanel({
  senderSession,
  selectedBugPayload,
  onOpenMenuBug,
  onSelectBugPayload,
  onGoToSender,
  soundEnabled,
  defaultPrivateMode,
  onLogActivity,
}: {
  senderSession: SenderSession;
  selectedBugPayload: PayloadId | null;
  onOpenMenuBug: () => void;
  onSelectBugPayload: (id: PayloadId) => void;
  onGoToSender: () => void;
  soundEnabled: boolean;
  defaultPrivateMode: boolean;
  onLogActivity: ToolPanelsProps['onLogActivity'];
}) {
  const [privateMode, setPrivateMode] = useState(defaultPrivateMode);
  const [targetType, setTargetType] = useState<BugTargetType>('nomor');
  const [targetInput, setTargetInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [simLogs, setSimLogs] = useState<string[]>([]);
  const [effectOverlayActive, setEffectOverlayActive] = useState(false);
  const [showTungguOverlay, setShowTungguOverlay] = useState(false);

  const activePayloadId: PayloadId = selectedBugPayload ?? 'force-close';
  const spec = PAYLOAD_CATALOG[activePayloadId];

  useEffect(() => {
    if (!isRunning) return;
    setEffectOverlayActive(false);
    setStageIndex(0);
    setSimLogs([`[SENDER ${senderSession.senderNumber}] Memulai ${spec.label} ke ${targetType}...`]);

    const timers: number[] = [];
    spec.stages.forEach((stageText, idx) => {
      const t = window.setTimeout(() => {
        setStageIndex(idx);
        setSimLogs((prev) => [...prev, `[TAHAP ${idx + 1}/${spec.stages.length}] ${stageText}`]);
        if (idx >= 1) {
          setEffectOverlayActive(true);
        }
        if (idx === spec.stages.length - 1) {
          setIsRunning(false);
          playTone(soundEnabled, 660, 0.16, 'triangle', 0.06);
        }
      }, (idx + 1) * 900);
      timers.push(t);
    });

    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [isRunning, activePayloadId, spec, soundEnabled, senderSession.senderNumber, targetType]);

  const handleStart = () => {
    if (!selectedBugPayload) {
      setValidationError('Buka Menu Bug terlebih dahulu untuk memilih jenis bug yang berbeda!');
      onOpenMenuBug();
      return;
    }

    if (!senderSession.connected) {
      setValidationError('Pasang Sender terlebih dahulu pada menu Pasang Sender sebelum menjalankan Bug!');
      playTone(soundEnabled, 180, 0.16, 'sawtooth', 0.06);
      return;
    }

    const check = validateBugTarget(targetInput, targetType);
    if (!check.valid) {
      setValidationError(check.error ?? 'Target tidak valid.');
      playTone(soundEnabled, 210, 0.15, 'sawtooth', 0.05);
      return;
    }

    setValidationError(null);
    playTone(soundEnabled, 540, 0.14, 'sine', 0.07);
    setShowTungguOverlay(true);
    setIsRunning(true);
    onLogActivity({
      tool: 'bug',
      title: `Bug ${spec.label} (${targetType})`,
      detail: `Sender ${senderSession.senderNumber} → ${privateMode ? check.masked : check.normalized}`,
      status: 'success',
    });
  };

  const handleStop = () => {
    setIsRunning(false);
    setShowTungguOverlay(false);
    setEffectOverlayActive(false);
    setSimLogs((prev) => [...prev, '[GOJO X] Proses dihentikan dan sesi dipulihkan.']);
  };

  const sampleForType: Record<BugTargetType, string> = {
    nomor: '+6281234567890',
    saluran: 'https://whatsapp.com/channel/0029VbA6nfo7dmegTlzs6q0N',
    komunitas: 'Komunitas_JJK_Official_01',
    grup: 'Grup_Squad_GojoX_99',
  };

  const progressPercent = Math.min(
    100,
    Math.round(((stageIndex + 1) / spec.stages.length) * 100)
  );

  return (
    <>
      <div className="animate-fade-slide-up grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="liquid-glass min-w-0 space-y-4 rounded-2xl p-5">
          {!senderSession.connected && <SenderRequiredBanner onGoToSender={onGoToSender} />}

          {/* Menu Bug Required Gate */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-400/35 bg-violet-500/12 p-3.5 text-xs">
            <div className="flex items-center gap-2.5">
              <Bug className="h-4 w-4 shrink-0 text-[var(--accent-bright)]" aria-hidden="true" />
              <div>
                <div className="font-bold text-white">
                  {selectedBugPayload
                    ? `Menu Bug Terpilih: ${spec.label} (${spec.category})`
                    : 'Pilih Bug dari Menu Utama Dulu'}
                </div>
                <p className="text-[11px] text-violet-200/80">
                  Klik Menu Bug untuk memilih kategori Crash, Media, atau Akun yang berbeda-beda.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenMenuBug}
              className="min-h-[38px] rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            >
              Buka Menu Bug
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Bug Tool</h2>
              <p className="text-xs text-slate-300">
                Target Nomor, Saluran, Komunitas, atau Grup langsung dari domain Gojo X.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPrivateMode((prev) => !prev)}
              aria-pressed={privateMode}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition ${
                privateMode
                  ? 'border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/20 text-white'
                  : 'border-white/12 bg-white/[0.04] text-slate-300'
              }`}
            >
              {privateMode ? (
                <Lock className="h-3.5 w-3.5 text-[var(--accent-bright)]" aria-hidden="true" />
              ) : (
                <Unlock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              )}
              <span>Private: {privateMode ? 'Aktif' : 'Off'}</span>
            </button>
          </div>

          {/* Target Type Selector */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-200">Jenis Target</span>
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  { id: 'nomor', label: 'Nomor' },
                  { id: 'saluran', label: 'Saluran' },
                  { id: 'komunitas', label: 'Komunitas' },
                  { id: 'grup', label: 'Grup' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTargetType(t.id);
                    setValidationError(null);
                  }}
                  className={`min-h-[40px] rounded-xl text-xs font-semibold transition ${
                    targetType === t.id
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'border border-white/12 bg-black/30 text-slate-300 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="bug-target-input" className="text-xs font-semibold text-slate-200">
                Target ({targetType.toUpperCase()})
              </label>
              <button
                type="button"
                onClick={() => {
                  setTargetInput(sampleForType[targetType]);
                  setValidationError(null);
                }}
                className="text-xs font-medium text-[var(--accent-bright)] hover:underline"
              >
                Isi Contoh
              </button>
            </div>
            <input
              id="bug-target-input"
              type="text"
              value={targetInput}
              onChange={(e) => {
                setTargetInput(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder={sampleForType[targetType]}
              className="font-mono-num min-h-[46px] w-full rounded-xl border border-white/15 bg-black/40 px-4 text-sm text-white placeholder:text-slate-500 focus:border-[var(--accent-primary)] focus:outline-none"
            />
            {validationError && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-rose-300">
                {validationError}
              </p>
            )}
          </div>

          <div>
            <span className="mb-2 block text-xs font-semibold text-slate-200">
              Select Payload (6 Mode Berbeda)
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {(Object.keys(PAYLOAD_CATALOG) as PayloadId[]).map((pid) => {
                const p = PAYLOAD_CATALOG[pid];
                const active = selectedBugPayload === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => onSelectBugPayload(pid)}
                    className={`min-h-[58px] rounded-xl border p-3 text-left transition ${
                      active
                        ? 'gojo-purple-aura border-[var(--accent-primary)] bg-[var(--accent-primary)]/22 text-white'
                        : 'border-white/10 bg-black/25 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <div className="text-xs font-bold sm:text-sm">{p.label}</div>
                    <div className="font-mono-num mt-0.5 text-[10px] text-slate-400">
                      {p.category} · {p.simulatedFps} FPS
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-white">{spec.label}</div>
              <p className="mt-0.5 text-xs text-slate-400">{spec.shortDesc}</p>
            </div>
            {isRunning ? (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-rose-600 px-5 text-sm font-semibold text-white transition hover:bg-rose-500"
              >
                <Square className="h-4 w-4" aria-hidden="true" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 text-sm font-semibold text-white shadow-lg shadow-[var(--accent-glow)] transition hover:opacity-95"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Start</span>
              </button>
            )}
          </div>

          {simLogs.length > 0 && (
            <div
              aria-live="polite"
              className="font-mono-num max-h-36 space-y-1 overflow-y-auto rounded-xl border border-white/10 bg-black/50 p-3 text-xs text-slate-300"
            >
              {simLogs.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          )}
        </div>

        {/* Live Virtual Target Device Preview */}
        <div className="liquid-glass flex min-w-0 flex-col rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-white">Pratinjau Perangkat Target</h3>
              <p className="text-xs text-slate-300">Menampilkan status layar target secara langsung</p>
            </div>
            <span className="font-mono-num shrink-0 text-xs font-semibold text-[var(--accent-bright)]">
              {isRunning ? `${spec.simulatedFps} FPS` : '60 FPS'}
            </span>
          </div>

          <div className="flex flex-1 items-center justify-center py-4">
            <div className="relative flex h-80 w-full max-w-[270px] flex-col justify-between overflow-hidden rounded-[26px] border-2 border-white/15 bg-[#07040e] p-4">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-mono-num">19:59</span>
                <span className="font-mono-num">
                  {isRunning ? `RAM ${spec.simulatedRamMb}MB` : targetType.toUpperCase()}
                </span>
              </div>

              <div className="my-auto space-y-2 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-primary)]/20 text-[var(--accent-bright)]">
                  <Smartphone className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold text-white">Target Messenger</p>
                <p className="text-xs text-slate-400">
                  {isRunning
                    ? `Menjalankan ${spec.label} (${stageIndex + 1}/${spec.stages.length})`
                    : 'Siap menerima payload'}
                </p>
              </div>

              <div className="font-mono-num rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px] text-slate-300">
                Status: {effectOverlayActive ? spec.label : 'Online · Siap'}
              </div>

              {effectOverlayActive && activePayloadId === 'freeze-blank' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 p-4 text-center">
                  <AlertTriangle className="h-8 w-8 text-slate-500" aria-hidden="true" />
                  <p className="mt-2 text-sm font-bold text-white">Freeze / Blank Screen</p>
                  <p className="mt-1 text-xs text-slate-400">Layar tidak merespons (0 FPS)</p>
                  <button
                    type="button"
                    onClick={() => setEffectOverlayActive(false)}
                    className="mt-4 rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Pulihkan Layar
                  </button>
                </div>
              )}

              {effectOverlayActive && activePayloadId === 'force-close' && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/75 p-4">
                  <div className="w-full rounded-2xl border border-white/15 bg-[#19132b] p-4 text-center shadow-xl">
                    <p className="text-sm font-bold text-white">Force Close</p>
                    <p className="mt-1 text-xs text-slate-300">
                      Sayangnya, aplikasi target terus berhenti.
                    </p>
                    <button
                      type="button"
                      onClick={() => setEffectOverlayActive(false)}
                      className="mt-3 min-h-[38px] w-full rounded-xl bg-[var(--accent-primary)] text-xs font-semibold text-white"
                    >
                      Tutup &amp; Pulihkan
                    </button>
                  </div>
                </div>
              )}

              {effectOverlayActive && activePayloadId === 'pending-media' && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/75 p-4">
                  <div className="w-full rounded-2xl border border-amber-400/35 bg-[#19132b] p-4 text-center">
                    <Hourglass className="mx-auto h-7 w-7 text-amber-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-bold text-white">Pending Media</p>
                    <p className="mt-1 text-xs text-slate-300">Menunggu media diunduh (99% tertahan)...</p>
                    <button
                      type="button"
                      onClick={() => setEffectOverlayActive(false)}
                      className="mt-3 min-h-[38px] w-full rounded-xl bg-amber-500 text-xs font-bold text-slate-950"
                    >
                      Reset Antrean
                    </button>
                  </div>
                </div>
              )}

              {effectOverlayActive && activePayloadId === 'failed-download' && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/75 p-4">
                  <div className="w-full rounded-2xl border border-rose-400/40 bg-[#19132b] p-4 text-center">
                    <DownloadCloud className="mx-auto h-7 w-7 text-rose-400" aria-hidden="true" />
                    <p className="mt-2 text-sm font-bold text-white">Failed to Download</p>
                    <p className="mt-1 text-xs text-slate-300">Unduhan gagal. File tidak dapat dimuat.</p>
                    <button
                      type="button"
                      onClick={() => setEffectOverlayActive(false)}
                      className="mt-3 min-h-[38px] w-full rounded-xl bg-rose-600 text-xs font-semibold text-white"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              )}

              {effectOverlayActive && activePayloadId === 'temp-ban' && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80 p-4">
                  <div className="w-full rounded-2xl border border-rose-500/45 bg-[#230e1c] p-4 text-center">
                    <ShieldAlert className="mx-auto h-7 w-7 text-rose-400" aria-hidden="true" />
                    <p className="mt-2 text-sm font-bold text-white">Akun Diblokir Sementara</p>
                    <p className="font-mono-num mt-1 text-xs text-rose-200">Sisa waktu: 04:59</p>
                    <button
                      type="button"
                      onClick={() => setEffectOverlayActive(false)}
                      className="mt-3 min-h-[38px] w-full rounded-xl bg-white/15 text-xs font-semibold text-white"
                    >
                      Akhiri
                    </button>
                  </div>
                </div>
              )}

              {effectOverlayActive && activePayloadId === 'session-expired' && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80 p-4">
                  <div className="w-full rounded-2xl border border-violet-400/45 bg-[#161029] p-4 text-center">
                    <Lock className="mx-auto h-7 w-7 text-violet-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-bold text-white">Session Expired</p>
                    <p className="mt-1 text-xs text-slate-300">Sesi perangkat telah kedaluwarsa.</p>
                    <button
                      type="button"
                      onClick={() => setEffectOverlayActive(false)}
                      className="mt-3 min-h-[38px] w-full rounded-xl bg-[var(--accent-primary)] text-xs font-semibold text-white"
                    >
                      Login Ulang
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Animated Liquid Glass Modal: TUNGGU BOSS LAGI DI BUG NIH */}
      {showTungguOverlay &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Proses Bug Sedang Berjalan"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <div className="liquid-glass gojo-purple-aura relative w-full max-w-md overflow-hidden rounded-3xl p-6 text-center shadow-2xl">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-violet-400 bg-violet-600/20">
                <div className="animate-spin-slow flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-violet-600 to-fuchsia-500 text-white shadow-lg">
                  <Bug className="h-7 w-7" aria-hidden="true" />
                </div>
              </div>

              <h2 className="font-display mt-5 text-2xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_18px_rgba(168,85,247,0.85)]">
                TUNGGU BOSS LAGI DI BUG NIH
              </h2>
              <p className="mt-2 text-xs text-violet-200">
                Payload: <strong>{spec.label}</strong> · Target:{' '}
                <span className="font-mono-num">{targetInput || sampleForType[targetType]}</span>
              </p>

              <div className="mt-5 space-y-2">
                <div className="h-3 w-full overflow-hidden rounded-full bg-white/10 p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-cyan-400 transition-[width] duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="font-mono-num text-xs text-slate-200">
                  {isRunning
                    ? `${spec.stages[stageIndex]} (${progressPercent}%)`
                    : 'Eksekusi Selesai! Efek aktif pada target.'}
                </p>
              </div>

              <div className="mt-6 flex gap-2.5">
                {isRunning ? (
                  <button
                    type="button"
                    onClick={handleStop}
                    className="min-h-[44px] flex-1 rounded-xl bg-rose-600 px-4 text-xs font-bold text-white hover:bg-rose-500"
                  >
                    Hentikan Proses
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowTungguOverlay(false)}
                    className="min-h-[44px] flex-1 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white"
                  >
                    Selesai · Lihat Hasil
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowTungguOverlay(false)}
                  className="min-h-[44px] rounded-xl border border-white/15 bg-black/45 px-4 text-xs font-semibold text-slate-200 hover:bg-black/65"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

function BannedAccountPanel({
  senderSession,
  onGoToSender,
  soundEnabled,
  onLogActivity,
}: {
  senderSession: SenderSession;
  onGoToSender: () => void;
  soundEnabled: boolean;
  onLogActivity: ToolPanelsProps['onLogActivity'];
}) {
  const [target, setTarget] = useState('');
  const [banReason, setBanReason] = useState<'spam' | 'impersonation' | 'security'>('spam');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ number: string; status: string; code: string } | null>(null);

  const handleRunBan = () => {
    if (!senderSession.connected) {
      setError('Pasang Sender terlebih dahulu sebelum menjalankan Banned Akun.');
      return;
    }
    const check = validateTargetNumber(target);
    if (!check.valid) {
      setError(check.error ?? 'Nomor tidak valid.');
      return;
    }
    setError(null);
    playTone(soundEnabled, 340, 0.18, 'triangle', 0.06);
    setResult({
      number: check.masked,
      status: 'Status Akun Diblokir Sementara berhasil diproses pada modul.',
      code: `BAN-${banReason.toUpperCase()}-403`,
    });
    onLogActivity({
      tool: 'banned',
      title: `Banned Akun (${banReason})`,
      detail: `Eksekusi modul blokir untuk ${check.masked} via ${senderSession.senderNumber}`,
      status: 'warning',
    });
  };

  return (
    <div className="liquid-glass animate-fade-slide-up space-y-4 rounded-2xl p-5">
      {!senderSession.connected && <SenderRequiredBanner onGoToSender={onGoToSender} />}

      <div>
        <h2 className="font-display text-lg font-bold text-white">Banned Akun</h2>
        <p className="text-xs text-slate-300">
          Alur moderasi &amp; pemblokiran sementara akun berdasarkan nomor telepon.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="ban-target-input" className="text-xs font-semibold text-slate-200">
              Nomor Akun Target
            </label>
            <button
              type="button"
              onClick={() => {
                setTarget('+6281998877665');
                setError(null);
              }}
              className="text-xs font-medium text-[var(--accent-bright)] hover:underline"
            >
              Isi Contoh
            </button>
          </div>
          <input
            id="ban-target-input"
            type="tel"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="+62xxxxxxxxxxx"
            className="font-mono-num min-h-[46px] w-full rounded-xl border border-white/15 bg-black/40 px-4 text-sm text-white placeholder:text-slate-500"
          />

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'spam', label: 'Laporan Spam' },
                { id: 'impersonation', label: 'Akun Palsu' },
                { id: 'security', label: 'Audit Keamanan' },
              ] as const
            ).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setBanReason(r.id)}
                className={`min-h-[40px] rounded-xl text-xs font-semibold ${
                  banReason === r.id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'border border-white/12 bg-black/30 text-slate-300'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-300">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleRunBan}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-sm font-bold text-white transition hover:bg-rose-500"
          >
            <Ban className="h-4 w-4" aria-hidden="true" />
            <span>Jalankan Banned Akun</span>
          </button>
        </div>

        <div className="rounded-2xl border border-white/12 bg-black/35 p-4">
          <h3 className="font-display text-sm font-bold text-white">Hasil Status Target</h3>
          {result ? (
            <div className="mt-3 space-y-2 text-xs">
              <div className="font-mono-num text-rose-300">{result.code}</div>
              <div className="text-sm font-semibold text-white">Target: {result.number}</div>
              <p className="text-slate-300">{result.status}</p>
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-400">
              Masukkan nomor dan pastikan Sender sudah terpasang untuk memproses status akun.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function UnbanWaPanel({
  soundEnabled,
  onLogActivity,
}: {
  soundEnabled: boolean;
  onLogActivity: ToolPanelsProps['onLogActivity'];
}) {
  const [phone, setPhone] = useState('');
  const [banType, setBanType] = useState<'permanen' | 'spam' | 'mod'>('permanen');
  const [error, setError] = useState<string | null>(null);
  const [appealText, setAppealText] = useState('');
  const [unbanStatus, setUnbanStatus] = useState<'idle' | 'processing' | 'unbanned'>('idle');
  const [copied, setCopied] = useState(false);

  const handleProcessUnban = () => {
    const check = validateTargetNumber(phone);
    if (!check.valid) {
      setError(check.error ?? 'Nomor WhatsApp tidak valid.');
      return;
    }
    setError(null);
    const letter = generateUnbanAppeal(check.normalized, banType);
    setAppealText(letter);
    setUnbanStatus('processing');
    playTone(soundEnabled, 560, 0.14, 'sine', 0.06);

    window.setTimeout(() => {
      setUnbanStatus('unbanned');
      playTone(soundEnabled, 740, 0.16, 'triangle', 0.06);
      onLogActivity({
        tool: 'unban',
        title: `Buka Banned WA (${check.masked})`,
        detail: `Pengajuan banding (${banType}) diproses & teks banding siap kirim`,
        status: 'success',
      });
    }, 1400);
  };

  const copyAppeal = async () => {
    if (!appealText) return;
    try {
      await navigator.clipboard.writeText(appealText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div className="liquid-glass animate-fade-slide-up grid gap-5 rounded-2xl p-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div>
          <h2 className="font-display flex items-center gap-2 text-lg font-bold text-white">
            <Unlock className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            <span>Buka Banned WA</span>
          </h2>
          <p className="text-xs text-slate-300">
            Ajukan pemulihan akun WhatsApp yang terkena blokir permanen, spam, atau aplikasi mod.
          </p>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="unban-phone" className="text-xs font-semibold text-slate-200">
              Nomor WhatsApp Terkena Banned
            </label>
            <button
              type="button"
              onClick={() => {
                setPhone('+6281299887766');
                setError(null);
              }}
              className="text-xs font-medium text-[var(--accent-bright)] hover:underline"
            >
              Isi Contoh
            </button>
          </div>
          <input
            id="unban-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+62812xxxxxxxx"
            className="font-mono-num min-h-[46px] w-full rounded-xl border border-white/15 bg-black/40 px-4 text-sm text-white"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'permanen', label: 'Banned Permanen' },
              { id: 'spam', label: 'Kena Spam' },
              { id: 'mod', label: 'WA Mod' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setBanType(item.id)}
              className={`min-h-[40px] rounded-xl text-xs font-semibold ${
                banType === item.id
                  ? 'bg-emerald-600 text-white'
                  : 'border border-white/12 bg-black/30 text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-rose-300">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleProcessUnban}
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white transition hover:bg-emerald-500"
        >
          <Unlock className="h-4 w-4" aria-hidden="true" />
          <span>Buka Banned WA Sekarang</span>
        </button>
      </div>

      <div className="space-y-3 rounded-2xl border border-white/12 bg-black/35 p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-white">Status Pemulihan &amp; Surat Banding</h3>
          <span
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
              unbanStatus === 'unbanned'
                ? 'bg-emerald-500/20 text-emerald-300'
                : unbanStatus === 'processing'
                  ? 'bg-amber-500/20 text-amber-200'
                  : 'bg-white/10 text-slate-300'
            }`}
          >
            {unbanStatus === 'unbanned'
              ? 'Akun Pulih / Dibuka'
              : unbanStatus === 'processing'
                ? 'Memproses Banding...'
                : 'Menunggu Nomor'}
          </span>
        </div>

        {appealText ? (
          <>
            <textarea
              readOnly
              rows={6}
              aria-label="Teks pengajuan buka banned WA"
              value={appealText}
              className="w-full rounded-xl border border-white/10 bg-black/45 p-3 text-xs leading-relaxed text-slate-200"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copyAppeal}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? 'Teks Banding Disalin!' : 'Salin Teks Banding'}</span>
              </button>
              <a
                href={`mailto:support@support.whatsapp.com?subject=${encodeURIComponent(`Permohonan Unban ${phone}`)}&body=${encodeURIComponent(appealText)}`}
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
              >
                Kirim ke Support WA
              </a>
            </div>
          </>
        ) : (
          <p className="text-xs text-slate-400">
            Masukkan nomor WhatsApp yang dibanned lalu klik tombol di samping untuk membuka status akun dan menyiapkan surat banding resmi ke support WhatsApp.
          </p>
        )}
      </div>
    </div>
  );
}

function SenderToolPanel({
  senderSession,
  onUpdateSender,
  soundEnabled,
  onLogActivity,
}: {
  senderSession: SenderSession;
  onUpdateSender: (next: SenderSession) => void;
  soundEnabled: boolean;
  onLogActivity: ToolPanelsProps['onLogActivity'];
}) {
  const [senderInput, setSenderInput] = useState(
    senderSession.senderNumber || '+628120000344'
  );
  const [deviceLabel, setDeviceLabel] = useState(
    senderSession.deviceName || 'Gojo-Sender-Node-01'
  );
  const [recipient, setRecipient] = useState('');
  const [message, setMessage] = useState('Pesan aktif dari Gojo X Sender.');
  const [error, setError] = useState<string | null>(null);
  const [deliveries, setDeliveries] = useState<Array<{ id: number; status: string; ms: number }>>([]);

  const handlePairSender = () => {
    const check = validateTargetNumber(senderInput);
    if (!check.valid) {
      setError(check.error ?? 'Nomor sender tidak valid.');
      return;
    }
    setError(null);
    const paired: SenderSession = {
      connected: true,
      senderNumber: check.normalized,
      deviceName: deviceLabel.trim() || 'Gojo-Sender-Node-01',
      pairedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };
    onUpdateSender(paired);
    playTone(soundEnabled, 660, 0.14, 'triangle', 0.06);
    onLogActivity({
      tool: 'sender',
      title: 'Sender Dipasang',
      detail: `${paired.deviceName} (${paired.senderNumber}) aktif`,
      status: 'success',
    });
  };

  const handleUnpairSender = () => {
    onUpdateSender({
      connected: false,
      senderNumber: '',
      deviceName: '',
      pairedAt: '',
    });
  };

  const handleSend = () => {
    if (!senderSession.connected) {
      setError('Pasang Sender dulu sebelum mengirim pesan.');
      return;
    }
    const check = validateTargetNumber(recipient);
    if (!check.valid) {
      setError(check.error ?? 'Nomor penerima tidak valid.');
      return;
    }
    setError(null);
    playTone(soundEnabled, 600, 0.12, 'triangle', 0.06);
    setDeliveries((prev) => [
      {
        id: Date.now(),
        status: `Dari ${senderSession.senderNumber} → ${check.masked}: "${message.slice(0, 32)}..."`,
        ms: 26,
      },
      ...prev.slice(0, 5),
    ]);
    onLogActivity({
      tool: 'sender',
      title: 'Sender Message Terkirim',
      detail: `Pesan dari ${senderSession.senderNumber} ke ${check.masked}`,
      status: 'success',
    });
  };

  return (
    <div className="animate-fade-slide-up grid gap-5 lg:grid-cols-2">
      <div className="liquid-glass space-y-4 rounded-2xl p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Pasang Sender</h2>
            <p className="text-xs text-slate-300">Wajib dipasang agar Bug Tool &amp; Banned Akun aktif</p>
          </div>
          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
              senderSession.connected
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-amber-500/20 text-amber-200'
            }`}
          >
            {senderSession.connected ? 'Terpasang' : 'Belum Pasang'}
          </span>
        </div>

        <div>
          <label htmlFor="sender-pair-number" className="mb-1 block text-xs font-semibold text-slate-200">
            Nomor Sender
          </label>
          <input
            id="sender-pair-number"
            type="tel"
            value={senderInput}
            onChange={(e) => setSenderInput(e.target.value)}
            className="font-mono-num min-h-[44px] w-full rounded-xl border border-white/15 bg-black/40 px-4 text-sm text-white"
          />
        </div>

        <div>
          <label htmlFor="sender-device-name" className="mb-1 block text-xs font-semibold text-slate-200">
            Nama Perangkat Sender
          </label>
          <input
            id="sender-device-name"
            type="text"
            value={deviceLabel}
            onChange={(e) => setDeviceLabel(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-white/15 bg-black/40 px-4 text-sm text-white"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handlePairSender}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white hover:bg-emerald-500"
          >
            <Link2 className="h-4 w-4" aria-hidden="true" />
            <span>{senderSession.connected ? 'Perbarui Sender' : 'Pasang Sender'}</span>
          </button>
          {senderSession.connected && (
            <button
              type="button"
              onClick={handleUnpairSender}
              className="min-h-[46px] rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 text-xs font-semibold text-rose-200"
            >
              Lepas
            </button>
          )}
        </div>
      </div>

      <div className="liquid-glass space-y-4 rounded-2xl p-5">
        <div>
          <h3 className="font-display text-base font-bold text-white">Sender Message Broadcast</h3>
          <p className="text-xs text-slate-300">Kirim pesan langsung dari Sender aktif</p>
        </div>

        <div className="flex items-center justify-between">
          <label htmlFor="sender-recipient" className="text-xs font-semibold text-slate-200">
            Nomor Penerima
          </label>
          <button
            type="button"
            onClick={() => setRecipient('+6285712345678')}
            className="text-xs font-medium text-[var(--accent-bright)] hover:underline"
          >
            Isi Contoh
          </button>
        </div>
        <input
          id="sender-recipient"
          type="tel"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          placeholder="+62xxxxxxxxxxx"
          className="font-mono-num min-h-[44px] w-full rounded-xl border border-white/15 bg-black/40 px-4 text-sm text-white"
        />

        <textarea
          aria-label="Isi pesan sender"
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-xl border border-white/15 bg-black/40 p-3 text-sm text-white"
        />

        {error && (
          <p role="alert" className="text-xs font-medium text-rose-300">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleSend}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-sm font-semibold text-white"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>Kirim Pesan</span>
        </button>

        {deliveries.length > 0 && (
          <div className="space-y-1.5">
            {deliveries.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-xs text-slate-200"
              >
                <span className="truncate">{d.status}</span>
                <span className="font-mono-num shrink-0 text-emerald-300">{d.ms}ms</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function VpnToolPanel({
  soundEnabled,
  onLogActivity,
}: {
  soundEnabled: boolean;
  onLogActivity: ToolPanelsProps['onLogActivity'];
}) {
  const [selectedNode, setSelectedNode] = useState<VpnNode>(VPN_NODES[0]);
  const [connected, setConnected] = useState(false);
  const [protocol, setProtocol] = useState<'WireGuard Gojo' | 'OpenVPN Void'>('WireGuard Gojo');
  const [pingMs, setPingMs] = useState<number>(VPN_NODES[0].baseLatencyMs);

  const handleToggleConnect = () => {
    const next = !connected;
    setConnected(next);
    setPingMs(Math.max(8, selectedNode.baseLatencyMs + Math.floor(Math.random() * 5) - 2));
    playTone(soundEnabled, next ? 580 : 320, 0.14, 'sine', 0.06);
    onLogActivity({
      tool: 'vpn',
      title: next ? `VPN Terhubung (${selectedNode.city})` : 'VPN Diputuskan',
      detail: next
        ? `${protocol} aktif di ${selectedNode.virtualIp} (${selectedNode.baseLatencyMs}ms)`
        : 'Tunnel VPN ditutup.',
      status: next ? 'success' : 'info',
    });
  };

  return (
    <div className="animate-fade-slide-up grid gap-5 lg:grid-cols-2">
      <div className="liquid-glass space-y-4 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-white">VPN Connect</h2>
            <p className="text-xs text-slate-300">Pilih server node &amp; protokol enkripsi</p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
              connected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-slate-300'
            }`}
          >
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{connected ? 'Terhubung' : 'Terputus'}</span>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(['WireGuard Gojo', 'OpenVPN Void'] as const).map((proto) => (
            <button
              key={proto}
              type="button"
              onClick={() => setProtocol(proto)}
              className={`min-h-[40px] rounded-xl text-xs font-semibold ${
                protocol === proto
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'border border-white/12 bg-black/30 text-slate-300'
              }`}
            >
              {proto}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {VPN_NODES.map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() => {
                setSelectedNode(node);
                setPingMs(node.baseLatencyMs);
              }}
              className={`flex min-h-[52px] w-full items-center justify-between rounded-xl border px-4 py-2 text-left transition ${
                selectedNode.id === node.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/20 text-white'
                  : 'border-white/10 bg-black/25 text-slate-300 hover:border-white/25'
              }`}
            >
              <div className="flex items-center gap-3">
                <Globe className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold">
                    {node.city}, {node.country}
                  </div>
                  <div className="font-mono-num text-xs text-slate-400">{node.virtualIp}</div>
                </div>
              </div>
              <span className="font-mono-num text-xs font-semibold text-emerald-300">
                {node.baseLatencyMs} ms
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="liquid-glass flex flex-col justify-between space-y-4 rounded-2xl p-5">
        <div className="space-y-4">
          <div className="rounded-xl border border-white/10 bg-black/35 p-4">
            <div className="text-xs text-slate-400">Protokol · Endpoint</div>
            <div className="font-display mt-1 text-xl font-bold text-white">
              {selectedNode.city} ({selectedNode.code})
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400">IP Tunnel</span>
                <p className="font-mono-num mt-0.5 font-semibold text-white">
                  {connected ? selectedNode.virtualIp : 'Offline'}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Latensi</span>
                <p className="font-mono-num mt-0.5 font-semibold text-emerald-300">{pingMs} ms</p>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleConnect}
          className={`min-h-[48px] w-full rounded-xl px-5 text-sm font-semibold text-white transition ${
            connected
              ? 'bg-rose-600 hover:bg-rose-500'
              : 'bg-[var(--accent-primary)] shadow-lg shadow-[var(--accent-glow)] hover:opacity-95'
          }`}
        >
          {connected ? 'Putuskan VPN' : `Hubungkan ke ${selectedNode.city}`}
        </button>
      </div>
    </div>
  );
}

const VIRTUAL_DEVICES = [
  { id: 'pixel', name: 'Pixel-9X Target', os: 'Android 15 · Terhubung' },
  { id: 's24', name: 'Galaxy S24 Ultra', os: 'OneUI 7 · Terhubung' },
  { id: 'redmi', name: 'Redmi Note 13', os: 'HyperOS · Terhubung' },
];

function SkullGlitchLogo({ angry }: { angry: boolean }) {
  return (
    <svg
      width="112"
      height="112"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={angry ? 'animate-device-shake' : 'animate-ui-glitch'}
    >
      {/* Chromatic RGB glitch shadow silhouettes */}
      <g transform="translate(-4, 1)" opacity="0.55">
        <path
          d="M60 14C34 14 18 31 18 54C18 68 24 78 33 84V98C33 102 36 105 40 105H80C84 105 87 102 87 98V84C96 78 102 68 102 54C102 31 86 14 60 14Z"
          fill="#a855f7"
        />
      </g>
      <g transform="translate(4, -1)" opacity="0.55">
        <path
          d="M60 14C34 14 18 31 18 54C18 68 24 78 33 84V98C33 102 36 105 40 105H80C84 105 87 102 87 98V84C96 78 102 68 102 54C102 31 86 14 60 14Z"
          fill="#f43f5e"
        />
      </g>
      {/* Main white skull */}
      <path
        d="M60 14C34 14 18 31 18 54C18 68 24 78 33 84V98C33 102 36 105 40 105H80C84 105 87 102 87 98V84C96 78 102 68 102 54C102 31 86 14 60 14Z"
        fill="#f4f4f5"
        stroke="#09090b"
        strokeWidth="3"
      />
      {/* Eye sockets + glowing eyes */}
      <ellipse cx="42" cy="54" rx="11" ry="12" fill="#09090b" />
      <ellipse cx="78" cy="54" rx="11" ry="12" fill="#09090b" />
      <circle cx="42" cy="54" r="4.5" fill={angry ? '#f43f5e' : '#c084fc'} />
      <circle cx="78" cy="54" r="4.5" fill={angry ? '#f43f5e' : '#c084fc'} />
      {/* Nose */}
      <path d="M60 64L53 76H67L60 64Z" fill="#09090b" />
      {/* Evil grin teeth */}
      <rect x="42" y="86" width="6" height="16" rx="2" fill="#09090b" />
      <rect x="52" y="86" width="6" height="16" rx="2" fill="#09090b" />
      <rect x="62" y="86" width="6" height="16" rx="2" fill="#09090b" />
      <rect x="72" y="86" width="6" height="16" rx="2" fill="#09090b" />
      {/* Glitch horizontal scan bars */}
      <rect x="12" y="42" width="96" height="3" fill="#c084fc" opacity="0.65" />
      <rect x="18" y="72" width="84" height="2.5" fill="#f43f5e" opacity="0.6" />
    </svg>
  );
}

function RemoteToolPanel({
  soundEnabled,
  onLogActivity,
}: {
  soundEnabled: boolean;
  onLogActivity: ToolPanelsProps['onLogActivity'];
}) {
  const [device, setDevice] = useState(VIRTUAL_DEVICES[0]);
  const [flashlight, setFlashlight] = useState(false);
  const [vibrating, setVibrating] = useState(false);
  const [locked, setLocked] = useState(false);
  const [lastCaptureTime, setLastCaptureTime] = useState<string | null>(null);

  // Self-test RAT simulation state
  const [customUnlockCode, setCustomUnlockCode] = useState('GOJO344');
  const [selfTestOpen, setSelfTestOpen] = useState(false);
  const [enteredCode, setEnteredCode] = useState('');
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [roastMessage, setRoastMessage] = useState(
    'HEHE KENA RAT LU! HP LU UDAH GUE KUNCI, MASUKIN KODE KALO BERANI!'
  );
  const [glitchFlash, setGlitchFlash] = useState(false);
  const [unlockSuccessMsg, setUnlockSuccessMsg] = useState<string | null>(null);

  const triggerVibrate = () => {
    setVibrating(true);
    playTone(soundEnabled, 140, 0.22, 'sawtooth', 0.05);
    setTimeout(() => setVibrating(false), 1100);
    onLogActivity({
      tool: 'remote',
      title: `RAT Vibrate (${device.name})`,
      detail: 'Memicu getaran pada perangkat target',
      status: 'info',
    });
  };

  const triggerPingAudio = () => {
    playTone(soundEnabled, 880, 0.25, 'sine', 0.09);
    onLogActivity({
      tool: 'remote',
      title: `RAT Ping Audio (${device.name})`,
      detail: 'Mengirim sinyal suara ke perangkat target',
      status: 'info',
    });
  };

  const triggerSnapshot = () => {
    const now = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setLastCaptureTime(now);
    playTone(soundEnabled, 740, 0.09, 'triangle', 0.06);
    onLogActivity({
      tool: 'remote',
      title: `RAT Screen Capture (${device.name})`,
      detail: `Snapshot layar diambil pukul ${now}`,
      status: 'success',
    });
  };

  const startSelfTestRat = () => {
    if (!customUnlockCode.trim()) return;
    setEnteredCode('');
    setWrongAttempts(0);
    setUnlockSuccessMsg(null);
    setRoastMessage('HEHE KENA RAT LU! HP LU UDAH GUE KUNCI, MASUKIN KODE KALO BERANI!');
    setSelfTestOpen(true);
    playTone(soundEnabled, 180, 0.25, 'sawtooth', 0.08);
    onLogActivity({
      tool: 'remote',
      title: 'Test RAT ke HP Sendiri',
      detail: 'Overlay glitch RAT aktif dengan kode kunci khusus',
      status: 'warning',
    });
  };

  const handleSubmitSelfTestCode = (e: React.FormEvent) => {
    e.preventDefault();
    const res = verifyRatUnlockCode(customUnlockCode, enteredCode);
    if (res.unlocked) {
      setUnlockSuccessMsg(res.message);
      playTone(soundEnabled, 780, 0.22, 'triangle', 0.08);
      onLogActivity({
        tool: 'remote',
        title: 'RAT Berhasil Dilepas',
        detail: 'Kode pembuka benar — akses perangkat pulih 100%',
        status: 'success',
      });
      setTimeout(() => {
        setSelfTestOpen(false);
        setUnlockSuccessMsg(null);
      }, 950);
    } else {
      const nextWrong = wrongAttempts + 1;
      setWrongAttempts(nextWrong);
      setRoastMessage(getRatRoastMessage(nextWrong));
      setGlitchFlash(true);
      playTone(soundEnabled, 120, 0.28, 'sawtooth', 0.09);
      setTimeout(() => setGlitchFlash(false), 650);
    }
  };

  return (
    <div className="animate-fade-slide-up space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
        <div className="liquid-glass space-y-4 rounded-2xl p-5">
          <div>
            <h2 className="font-display text-lg font-bold text-white">Rat HP (Remote)</h2>
            <p className="text-xs text-slate-300">
              Pilih perangkat target atau aktifkan test RAT ke HP sendiri.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {VIRTUAL_DEVICES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDevice(d)}
                className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold ${
                  device.id === d.id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'border border-white/12 bg-black/30 text-slate-300'
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setFlashlight((p) => !p);
                playTone(soundEnabled, 520, 0.08, 'sine', 0.05);
              }}
              aria-pressed={flashlight}
              className={`flex min-h-[50px] items-center gap-2.5 rounded-xl border px-4 text-xs font-semibold transition ${
                flashlight
                  ? 'border-amber-400/60 bg-amber-400/15 text-amber-200'
                  : 'border-white/10 bg-black/25 text-slate-200'
              }`}
            >
              <Flashlight className="h-4 w-4" aria-hidden="true" />
              <span>Senter: {flashlight ? 'Nyala' : 'Mati'}</span>
            </button>

            <button
              type="button"
              onClick={triggerVibrate}
              className="flex min-h-[50px] items-center gap-2.5 rounded-xl border border-white/10 bg-black/25 px-4 text-xs font-semibold text-slate-200"
            >
              <Vibrate className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
              <span>Uji Getar</span>
            </button>

            <button
              type="button"
              onClick={() => setLocked((p) => !p)}
              aria-pressed={locked}
              className={`flex min-h-[50px] items-center gap-2.5 rounded-xl border px-4 text-xs font-semibold transition ${
                locked
                  ? 'border-rose-400/60 bg-rose-500/15 text-rose-200'
                  : 'border-white/10 bg-black/25 text-slate-200'
              }`}
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>{locked ? 'Buka Kunci' : 'Kunci Layar'}</span>
            </button>

            <button
              type="button"
              onClick={triggerPingAudio}
              className="flex min-h-[50px] items-center gap-2.5 rounded-xl border border-white/10 bg-black/25 px-4 text-xs font-semibold text-slate-200"
            >
              <Radio className="h-4 w-4 text-[var(--accent-bright)]" aria-hidden="true" />
              <span>Ping Suara</span>
            </button>
          </div>

          <button
            type="button"
            onClick={triggerSnapshot}
            className="min-h-[46px] w-full rounded-xl bg-[var(--accent-primary)] px-4 text-sm font-semibold text-white transition hover:opacity-95"
          >
            Ambil Snapshot Telemetri
          </button>

          {lastCaptureTime && (
            <p className="font-mono-num text-xs text-emerald-300">
              Snapshot tersimpan pada {lastCaptureTime} · {device.name}
            </p>
          )}
        </div>

        <div className="liquid-glass flex items-center justify-center rounded-2xl p-5">
          <div
            className={`relative flex h-72 w-56 flex-col justify-between rounded-[26px] border-2 border-white/15 bg-[#06030d] p-4 transition ${
              vibrating ? 'animate-device-shake' : ''
            } ${flashlight ? 'ring-4 ring-amber-300/45' : ''}`}
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <Wifi className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>5G</span>
              </span>
              <span className="font-mono-num flex items-center gap-1">
                <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>87%</span>
              </span>
            </div>

            <div className="my-auto text-center">
              {locked ? (
                <>
                  <Lock className="mx-auto h-8 w-8 text-rose-400" aria-hidden="true" />
                  <p className="mt-2 text-sm font-bold text-white">Terkunci</p>
                  <p className="text-xs text-slate-400">{device.name}</p>
                </>
              ) : (
                <>
                  <Cpu className="mx-auto h-8 w-8 text-[var(--accent-bright)]" aria-hidden="true" />
                  <p className="mt-2 text-sm font-bold text-white">{device.name}</p>
                  <p className="font-mono-num mt-1 text-xs text-slate-400">
                    {device.os} · {flashlight ? 'Senter ON' : 'Standby'}
                  </p>
                </>
              )}
            </div>

            <div className="font-mono-num text-center text-[11px] text-slate-400">
              Sesi Aktif
            </div>
          </div>
        </div>
      </div>

      {/* Self-Test RAT Card */}
      <div className="liquid-glass gojo-purple-aura space-y-3 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-white">
              Test RAT ke HP Sendiri (Kode &amp; Glitch)
            </h3>
            <p className="text-xs text-slate-300">
              Pasang kode kunci lalu uji layar RAT tengkorak glitch di HP/layarmu sendiri. Salah kode bakal di-roasting!
            </p>
          </div>
          <span className="rounded-lg border border-rose-400/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold text-rose-200">
            RAT Test Mode
          </span>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1">
            <label htmlFor="rat-custom-code" className="mb-1 block text-xs font-semibold text-slate-200">
              Kode Kunci untuk Melepas RAT
            </label>
            <input
              id="rat-custom-code"
              type="text"
              value={customUnlockCode}
              onChange={(e) => setCustomUnlockCode(e.target.value)}
              placeholder="Contoh: GOJO344"
              className="font-mono-num min-h-[44px] w-full rounded-xl border border-white/15 bg-black/50 px-4 text-sm font-bold text-white"
            />
          </div>
          <button
            type="button"
            onClick={startSelfTestRat}
            disabled={!customUnlockCode.trim()}
            className="min-h-[44px] rounded-xl bg-gradient-to-r from-violet-600 to-rose-600 px-5 text-xs font-bold text-white shadow-lg transition hover:opacity-95 disabled:opacity-50"
          >
            Test RAT ke HP Sendiri
          </button>
        </div>
      </div>

      {/* Glitching Skull RAT Full-Screen Overlay */}
      {selfTestOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Test RAT Mengunci Layar"
            className={`fixed inset-0 z-[120] flex items-center justify-center bg-black/95 p-4 backdrop-blur-md ${
              glitchFlash ? 'animate-device-shake' : ''
            }`}
          >
            {/* Glitch scanline & comic background */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.03)_0px,rgba(255,255,255,0.03)_2px,transparent_2px,transparent_6px)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-radial from-rose-600/20 via-violet-700/10 to-transparent"
            />

            <div className="liquid-glass gojo-purple-aura relative z-10 w-full max-w-md space-y-4 overflow-hidden rounded-3xl border-rose-500/50 bg-[#08050b]/95 p-6 text-center shadow-2xl">
              <div className="flex items-center justify-between text-[11px] font-bold tracking-wider uppercase">
                <span className="animate-ui-glitch text-rose-400">SYSTEM LOCKED · RAT SELF-TEST</span>
                <span className="font-mono-num text-violet-300">Salah: {wrongAttempts}x</span>
              </div>

              <div className="flex justify-center py-1">
                <SkullGlitchLogo angry={glitchFlash || wrongAttempts > 0} />
              </div>

              <div
                className={`rounded-2xl border p-3.5 text-xs font-bold leading-relaxed ${
                  unlockSuccessMsg
                    ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                    : wrongAttempts > 0
                      ? 'animate-ui-glitch border-rose-500/60 bg-rose-600/25 text-rose-100'
                      : 'border-violet-400/40 bg-violet-600/20 text-violet-100'
                }`}
              >
                {unlockSuccessMsg ?? roastMessage}
              </div>

              <form onSubmit={handleSubmitSelfTestCode} className="space-y-3">
                <div>
                  <label htmlFor="rat-unlock-attempt" className="sr-only">
                    Masukkan Kode Pembuka RAT
                  </label>
                  <input
                    id="rat-unlock-attempt"
                    type="text"
                    value={enteredCode}
                    onChange={(e) => setEnteredCode(e.target.value)}
                    placeholder="Masukin kode biar RAT lepas..."
                    className="font-mono-num min-h-[46px] w-full rounded-xl border border-rose-400/40 bg-black/70 px-4 text-center text-sm font-bold text-white placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[46px] w-full rounded-xl bg-gradient-to-r from-rose-600 to-violet-600 px-5 text-sm font-extrabold text-white shadow-lg transition hover:opacity-95"
                >
                  Buka Kunci RAT
                </button>
              </form>

              <p className="font-mono-num text-[11px] text-slate-400">
                Petunjuk kode test kamu: <span className="text-violet-300">{customUnlockCode}</span>
              </p>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

function TrackingToolPanel({
  soundEnabled,
  onLogActivity,
}: {
  soundEnabled: boolean;
  onLogActivity: ToolPanelsProps['onLogActivity'];
}) {
  const [phoneInput, setPhoneInput] = useState('');
  const [result, setResult] = useState<ReturnType<typeof analyzePhoneNumber> | null>(null);

  const handleAnalyze = (customValue?: string) => {
    const value = customValue ?? phoneInput;
    const analysis = analyzePhoneNumber(value);
    setResult(analysis);
    if (analysis.valid) {
      playTone(soundEnabled, 620, 0.12, 'sine', 0.06);
      onLogActivity({
        tool: 'tracking',
        title: `Tracking Prefix ${analysis.carrier}`,
        detail: `${analysis.normalized} · ${analysis.country} (${analysis.regionHint})`,
        status: 'success',
      });
    }
  };

  return (
    <div className="animate-fade-slide-up grid gap-5 lg:grid-cols-2">
      <div className="liquid-glass space-y-4 rounded-2xl p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">Tracking Number (Prefix &amp; Operator)</h2>
          <p className="text-xs text-slate-300">
            Lacak kode negara, operator seluler Indonesia/internasional, area HLR &amp; zona waktu.
          </p>
        </div>

        <input
          type="tel"
          aria-label="Masukkan nomor telepon"
          value={phoneInput}
          onChange={(e) => setPhoneInput(e.target.value)}
          placeholder="081234567890 atau +62857..."
          className="font-mono-num min-h-[46px] w-full rounded-xl border border-white/15 bg-black/40 px-4 text-sm text-white placeholder:text-slate-500"
        />

        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Telkomsel', sample: '081234567890' },
            { label: 'Indosat', sample: '+6285711223344' },
            { label: 'XL Axiata', sample: '081788990011' },
            { label: 'Singapura', sample: '+6591234567' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setPhoneInput(preset.sample);
                handleAnalyze(preset.sample);
              }}
              className="min-h-[38px] rounded-lg border border-white/12 bg-black/30 px-3 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => handleAnalyze()}
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-sm font-semibold text-white"
        >
          <Activity className="h-4 w-4" aria-hidden="true" />
          <span>Lacak Prefix Nomor</span>
        </button>
      </div>

      <div className="liquid-glass rounded-2xl p-5">
        <h3 className="font-display text-sm font-bold text-white">Hasil Analisis Operator</h3>
        {!result ? (
          <p className="mt-4 text-xs text-slate-400">
            Masukkan nomor atau pilih preset operator untuk melihat detail operator, area HLR, dan zona waktu.
          </p>
        ) : !result.valid ? (
          <p role="alert" className="mt-4 text-xs font-medium text-rose-300">
            {result.error}
          </p>
        ) : (
          <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-white/10 bg-black/35 p-3">
              <dt className="text-slate-400">Format Normalisasi</dt>
              <dd className="font-mono-num mt-1 font-semibold text-white">{result.normalized}</dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/35 p-3">
              <dt className="text-slate-400">Operator</dt>
              <dd className="mt-1 font-semibold text-[var(--accent-bright)]">{result.carrier}</dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/35 p-3">
              <dt className="text-slate-400">Negara</dt>
              <dd className="mt-1 font-semibold text-white">
                {result.country} ({result.countryCode})
              </dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/35 p-3">
              <dt className="text-slate-400">Jaringan</dt>
              <dd className="mt-1 font-semibold text-white">{result.networkType}</dd>
            </div>
            <div className="col-span-2 rounded-xl border border-white/10 bg-black/35 p-3">
              <dt className="text-slate-400">Area HLR / Zona Waktu</dt>
              <dd className="mt-1 font-semibold text-white">
                {result.regionHint} · {result.timezone}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
}

function MoreToolPanel({
  soundEnabled,
  onLogActivity,
}: {
  soundEnabled: boolean;
  onLogActivity: ToolPanelsProps['onLogActivity'];
}) {
  const [rawText, setRawText] = useState('Gojo X Infinite Void');
  const [mode, setMode] = useState<'base64' | 'hex' | 'reverse' | 'url'>('base64');
  const [sha256, setSha256] = useState<string>('');

  const encoded = encodePayloadText(rawText, mode);

  const computeSha = async () => {
    if (!rawText || typeof crypto === 'undefined' || !crypto.subtle) return;
    const bytes = new TextEncoder().encode(rawText);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    setSha256(hex);
    playTone(soundEnabled, 660, 0.1, 'sine', 0.05);
    onLogActivity({
      tool: 'more',
      title: 'SHA-256 & Encoder',
      detail: `Menghasilkan hash & encoding (${mode.toUpperCase()})`,
      status: 'info',
    });
  };

  return (
    <div className="animate-fade-slide-up grid gap-5 lg:grid-cols-2">
      <div className="liquid-glass space-y-4 rounded-2xl p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">Payload Encoder &amp; SHA-256</h2>
          <p className="text-xs text-slate-300">Utilitas transformasi teks dan hashing kriptografi browser</p>
        </div>

        <input
          type="text"
          aria-label="Teks untuk di-encode"
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-white/15 bg-black/40 px-4 text-sm text-white"
        />

        <div className="flex flex-wrap gap-2">
          {(['base64', 'hex', 'reverse', 'url'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`min-h-[38px] rounded-lg px-3 text-xs font-semibold uppercase ${
                mode === m
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'border border-white/12 bg-black/30 text-slate-300'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="font-mono-num break-all rounded-xl border border-white/10 bg-black/40 p-3 text-xs text-emerald-300">
          {encoded || 'Ketik teks di atas...'}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={computeSha}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white"
          >
            <span>Hitung SHA-256</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRawText('');
              setSha256('');
            }}
            aria-label="Reset input encoder"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/12 bg-black/30 px-3 text-slate-300 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {sha256 && (
          <div className="font-mono-num break-all rounded-xl border border-white/10 bg-black/40 p-3 text-[11px] text-violet-200">
            SHA-256: {sha256}
          </div>
        )}
      </div>

      <div className="liquid-glass space-y-3 rounded-2xl p-5">
        <h3 className="font-display text-sm font-bold text-white">Inspektor Perangkat Lokal</h3>
        <dl className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-white/10 bg-black/35 p-3">
            <dt className="text-slate-400">Resolusi Layar</dt>
            <dd className="font-mono-num mt-1 font-semibold text-white">
              {typeof window !== 'undefined' ? `${window.innerWidth} × ${window.innerHeight}` : '-'}
            </dd>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/35 p-3">
            <dt className="text-slate-400">Logical CPU</dt>
            <dd className="font-mono-num mt-1 font-semibold text-white">
              {typeof navigator !== 'undefined' ? `${navigator.hardwareConcurrency || 4} Cores` : '-'}
            </dd>
          </div>
          <div className="col-span-2 rounded-xl border border-white/10 bg-black/35 p-3">
            <dt className="text-slate-400">User Agent Browser</dt>
            <dd className="font-mono-num mt-1 break-all text-[11px] text-slate-300">
              {typeof navigator !== 'undefined' ? navigator.userAgent : '-'}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
