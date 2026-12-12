import { useEffect, useRef, useState } from 'react';
import {
  Flame,
  Gauge,
  Heart,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  createInitialBilliardBalls,
  resolveMarioRpgTurn,
  resolveSuitRound,
  stepBilliardBalls,
  stepRaceProgress,
  type MarioAction,
  type PoolBall,
  type SuitMove,
} from '../game/boardGamesLogic';
import { playTone } from '../utils/soundFx';

// ---------------------------------------------------------------------------
// 1. Billiard vs Bot (Interactive Canvas Pool Table)
// ---------------------------------------------------------------------------
export function BilliardBotGame({ soundEnabled }: { soundEnabled: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ballsRef = useRef<PoolBall[]>(createInitialBilliardBalls(480, 250));
  const turnRef = useRef<'player' | 'bot'>('player');
  const [turn, setTurn] = useState<'player' | 'bot'>('player');
  const [scores, setScores] = useState({ player: 0, bot: 0 });
  const [aimAngle, setAimAngle] = useState(0);
  const [power, setPower] = useState(72);
  const [isMoving, setIsMoving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('Arahkan stik & tembak bola putih!');

  const resetTable = () => {
    ballsRef.current = createInitialBilliardBalls(480, 250);
    turnRef.current = 'player';
    setTurn('player');
    setScores({ player: 0, bot: 0 });
    setIsMoving(false);
    setStatusMsg('Meja direset! Giliran kamu menembak.');
  };

  const fireShot = (angleRad: number, pct: number, shooter: 'player' | 'bot') => {
    const cue = ballsRef.current.find((b) => b.isCue);
    if (!cue) return;
    const speed = 3 + (pct / 100) * 9.5;
    cue.vx = Math.cos(angleRad) * speed;
    cue.vy = Math.sin(angleRad) * speed;
    turnRef.current = shooter;
    setTurn(shooter);
    setIsMoving(true);
    setStatusMsg(shooter === 'player' ? 'Bola meluncur...' : 'Gojo Bot menembak!');
    playTone(soundEnabled, shooter === 'player' ? 420 : 310, 0.1, 'triangle', 0.06);
  };

  const triggerBotShot = () => {
    const cue = ballsRef.current.find((b) => b.isCue);
    const target = ballsRef.current.find((b) => !b.isCue && !b.pocketed);
    if (!cue || !target) return;
    const dx = target.x - cue.x;
    const dy = target.y - cue.y;
    const jitter = (Math.random() - 0.5) * 0.25;
    fireShot(Math.atan2(dy, dx) + jitter, 75, 'bot');
  };

  useEffect(() => {
    let rafId = 0;
    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { balls, newlyPocketedIds, moving } = stepBilliardBalls(ballsRef.current, 480, 250);
      ballsRef.current = balls;

      if (newlyPocketedIds.length > 0) {
        playTone(soundEnabled, 740, 0.14, 'sine', 0.07);
        const pts = newlyPocketedIds.length;
        setScores((prev) => ({
          player: turnRef.current === 'player' ? prev.player + pts : prev.player,
          bot: turnRef.current === 'bot' ? prev.bot + pts : prev.bot,
        }));
      }

      const remaining = balls.filter((b) => !b.isCue && !b.pocketed);
      if (isMoving && !moving) {
        setIsMoving(false);
        if (remaining.length === 0) {
          setStatusMsg('Semua bola masuk! Klik Reset untuk main lagi.');
        } else if (turnRef.current === 'player') {
          turnRef.current = 'bot';
          setTurn('bot');
          setStatusMsg('Giliran Gojo Bot membidik...');
          setTimeout(() => {
            triggerBotShot();
          }, 550);
        } else {
          turnRef.current = 'player';
          setTurn('player');
          setStatusMsg('Giliran kamu! Klik kanvas atau atur sudut lalu Tembak.');
        }
      }

      // Draw Table (Monochrome Slate + Purple Cushion Trim)
      ctx.fillStyle = '#0c0c10';
      ctx.fillRect(0, 0, 480, 250);
      ctx.strokeStyle = '#8b5cf6';
      ctx.lineWidth = 6;
      ctx.strokeRect(5, 5, 470, 240);

      // Felt lines
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(110, 10);
      ctx.lineTo(110, 240);
      ctx.stroke();

      // 6 Pockets
      const pockets = [
        [12, 12],
        [240, 8],
        [468, 12],
        [12, 238],
        [240, 242],
        [468, 238],
      ];
      for (const [px, py] of pockets) {
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.fillStyle = '#000000';
        ctx.fill();
        ctx.strokeStyle = 'rgba(192,132,252,0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Aiming guide line for player
      const cue = balls.find((b) => b.isCue);
      if (cue && !moving && turnRef.current === 'player' && remaining.length > 0) {
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(192,132,252,0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cue.x, cue.y);
        ctx.lineTo(cue.x + Math.cos(aimAngle) * 95, cue.y + Math.sin(aimAngle) * 95);
        ctx.stroke();
        ctx.restore();
      }

      // Balls
      for (const b of balls) {
        if (b.pocketed) continue;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.strokeStyle = b.isCue ? '#c084fc' : 'rgba(0,0,0,0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  });

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isMoving || turn !== 'player') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 480;
    const y = ((e.clientY - rect.top) / rect.height) * 250;
    const cue = ballsRef.current.find((b) => b.isCue);
    if (!cue) return;
    const angle = Math.atan2(y - cue.y, x - cue.x);
    setAimAngle(angle);
    fireShot(angle, power, 'player');
  };

  return (
    <div className="liquid-glass mx-auto max-w-2xl space-y-4 rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-white">Billiard vs Gojo Bot</h2>
          <p className="text-xs text-violet-200">{statusMsg}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono-num text-xs font-bold text-white">
            Kamu: {scores.player} · Bot: {scores.bot}
          </span>
          <button
            type="button"
            onClick={resetTable}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-white/15 bg-black/40 px-3 text-xs font-semibold text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={480}
        height={250}
        onClick={handleCanvasClick}
        aria-label="Meja Billiard Interaktif"
        className="w-full cursor-crosshair rounded-xl border border-white/15 bg-black"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="pool-angle" className="mb-1 block text-[11px] font-semibold text-slate-300">
            Sudut Bidik ({Math.round((aimAngle * 180) / Math.PI)}°)
          </label>
          <input
            id="pool-angle"
            type="range"
            min={-Math.PI}
            max={Math.PI}
            step={0.05}
            value={aimAngle}
            onChange={(e) => setAimAngle(Number(e.target.value))}
            className="w-full accent-violet-500"
          />
        </div>
        <div>
          <label htmlFor="pool-power" className="mb-1 block text-[11px] font-semibold text-slate-300">
            Power Stik ({power}%)
          </label>
          <input
            id="pool-power"
            type="range"
            min={25}
            max={100}
            value={power}
            onChange={(e) => setPower(Number(e.target.value))}
            className="w-full accent-violet-500"
          />
        </div>
        <button
          type="button"
          disabled={isMoving || turn !== 'player'}
          onClick={() => fireShot(aimAngle, power, 'player')}
          className="min-h-[42px] self-end rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white disabled:opacity-50"
        >
          Tembak Bola Putih
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. Suit Battle vs Bot
// ---------------------------------------------------------------------------
const SUIT_OPTIONS: Array<{ id: SuitMove; label: string; emoji: string }> = [
  { id: 'batu', label: 'Batu', emoji: '✊' },
  { id: 'gunting', label: 'Gunting', emoji: '✌️' },
  { id: 'kertas', label: 'Kertas', emoji: '🖐️' },
];

export function SuitBattleBotGame({ soundEnabled }: { soundEnabled: boolean }) {
  const [playerHp, setPlayerHp] = useState(100);
  const [botHp, setBotHp] = useState(100);
  const [streak, setStreak] = useState(0);
  const [lastClash, setLastClash] = useState<{
    player: SuitMove;
    bot: SuitMove;
    text: string;
  } | null>(null);

  const playRound = (move: SuitMove) => {
    if (playerHp <= 0 || botHp <= 0) return;
    const moves: SuitMove[] = ['batu', 'gunting', 'kertas'];
    const botMove = moves[Math.floor(Math.random() * moves.length)];
    const res = resolveSuitRound(move, botMove, streak);

    setPlayerHp((hp) => Math.max(0, hp - res.damageToPlayer));
    setBotHp((hp) => Math.max(0, hp - res.damageToBot));
    setStreak(res.nextStreak);
    setLastClash({
      player: move,
      bot: botMove,
      text:
        res.outcome === 'win'
          ? `MENANG! Combo ${res.nextStreak}x · Gojo Bot kena -${res.damageToBot} HP!`
          : res.outcome === 'lose'
            ? `KALAH! Kamu kena -${res.damageToPlayer} HP!`
            : 'SERI! Kedua petarung kena -5 HP.',
    });
    playTone(soundEnabled, res.outcome === 'win' ? 720 : 280, 0.14, 'triangle', 0.06);
  };

  const resetSuit = () => {
    setPlayerHp(100);
    setBotHp(100);
    setStreak(0);
    setLastClash(null);
  };

  return (
    <div className="liquid-glass mx-auto max-w-xl space-y-4 rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-base font-bold text-white">Suit Battle vs Gojo Bot</h2>
          <p className="text-xs text-slate-300">Kalahkan HP Bot pakai combo Batu, Gunting, Kertas!</p>
        </div>
        <button
          type="button"
          onClick={resetSuit}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-white/15 bg-black/40 px-3 text-xs font-semibold text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-white/10 bg-black/40 p-3">
          <div className="flex items-center justify-between text-xs font-bold text-white">
            <span>HP Kamu</span>
            <span className="font-mono-num text-emerald-300">{playerHp}/100</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-emerald-500 transition-[width]"
              style={{ width: `${playerHp}%` }}
            />
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/40 p-3">
          <div className="flex items-center justify-between text-xs font-bold text-white">
            <span>HP Gojo Bot</span>
            <span className="font-mono-num text-rose-300">{botHp}/100</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-rose-500 transition-[width]"
              style={{ width: `${botHp}%` }}
            />
          </div>
        </div>
      </div>

      {lastClash && (
        <div className="rounded-2xl border border-violet-400/35 bg-violet-600/15 p-3.5 text-center">
          <div className="text-2xl">
            {SUIT_OPTIONS.find((s) => s.id === lastClash.player)?.emoji} vs{' '}
            {SUIT_OPTIONS.find((s) => s.id === lastClash.bot)?.emoji}
          </div>
          <p className="mt-1 text-xs font-bold text-violet-100">{lastClash.text}</p>
        </div>
      )}

      {(playerHp === 0 || botHp === 0) && (
        <div className="rounded-xl bg-[var(--accent-primary)]/25 p-3 text-center text-sm font-extrabold text-white">
          {botHp === 0 ? 'KAMU MENANG SUIT BATTLE!' : 'GOJO BOT MENANG! Coba lagi!'}
        </div>
      )}

      <div className="grid grid-cols-3 gap-3">
        {SUIT_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            disabled={playerHp <= 0 || botHp <= 0}
            onClick={() => playRound(opt.id)}
            className="flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-2xl border border-white/15 bg-black/45 p-3 text-white transition hover:border-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/20 disabled:opacity-45"
          >
            <span className="text-2xl">{opt.emoji}</span>
            <span className="text-xs font-bold">{opt.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. Racing Battle vs Bot (Live Lane & Nitro Turbo Race)
// ---------------------------------------------------------------------------
export function RacingBattleBotGame({ soundEnabled }: { soundEnabled: boolean }) {
  const [running, setRunning] = useState(false);
  const [lane, setLane] = useState<0 | 1 | 2>(1);
  const [obstacleLane, setObstacleLane] = useState<0 | 1 | 2>(0);
  const [playerProgress, setPlayerProgress] = useState(0);
  const [botProgress, setBotProgress] = useState(0);
  const [nitro, setNitro] = useState(100);
  const [boost, setBoost] = useState(false);
  const [winner, setWinner] = useState<'player' | 'bot' | null>(null);

  useEffect(() => {
    if (!running || winner) return;
    const timer = setInterval(() => {
      const hit = Math.random() < 0.16 && lane === obstacleLane;
      if (Math.random() < 0.25) {
        setObstacleLane(Math.floor(Math.random() * 3) as 0 | 1 | 2);
      }
      const nextBoost = boost && nitro > 0;
      if (nextBoost) {
        setNitro((n) => Math.max(0, n - 8));
      } else {
        setBoost(false);
        setNitro((n) => Math.min(100, n + 4));
      }

      setPlayerProgress((pProg) => {
        let resolvedWinner: 'player' | 'bot' | null = null;
        setBotProgress((bProg) => {
          const step = stepRaceProgress(pProg, bProg, nextBoost, hit);
          resolvedWinner = step.winner;
          if (step.winner) {
            setWinner(step.winner);
            setRunning(false);
            playTone(soundEnabled, step.winner === 'player' ? 820 : 220, 0.2, 'triangle', 0.07);
          }
          return step.botProgress;
        });
        const stepP = stepRaceProgress(pProg, botProgress, nextBoost, hit);
        return resolvedWinner ? 100 : stepP.playerProgress;
      });
    }, 180);
    return () => clearInterval(timer);
  }, [running, winner, lane, obstacleLane, boost, nitro, botProgress, soundEnabled]);

  const startOrResetRace = () => {
    setPlayerProgress(0);
    setBotProgress(0);
    setNitro(100);
    setBoost(false);
    setWinner(null);
    setRunning(true);
    playTone(soundEnabled, 600, 0.12, 'triangle', 0.06);
  };

  return (
    <div className="liquid-glass mx-auto max-w-xl space-y-4 rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-white">Racing Battle vs Bot</h2>
          <p className="text-xs text-slate-300">Pindah jalur &amp; aktifkan Nitro Purple untuk menyalip!</p>
        </div>
        <button
          type="button"
          onClick={startOrResetRace}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white"
        >
          <Gauge className="h-4 w-4" aria-hidden="true" />
          <span>{running ? 'Ulangi Balapan' : 'Mulai Balapan'}</span>
        </button>
      </div>

      {/* Track Progress Bars */}
      <div className="space-y-2.5 rounded-xl border border-white/12 bg-black/45 p-3.5">
        <div>
          <div className="flex justify-between text-xs font-bold text-violet-200">
            <span>Mobil Kamu (Purple Turbo)</span>
            <span className="font-mono-num">{Math.round(playerProgress)}%</span>
          </div>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-[width]"
              style={{ width: `${playerProgress}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs font-bold text-zinc-300">
            <span>Mobil Bot (Monochrome Rival)</span>
            <span className="font-mono-num">{Math.round(botProgress)}%</span>
          </div>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-zinc-300 transition-[width]"
              style={{ width: `${botProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* 3-Lane Road Preview */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/15 bg-zinc-950 p-3 text-center">
        {[0, 1, 2].map((l) => (
          <div
            key={l}
            className={`flex h-24 flex-col items-center justify-between rounded-xl border p-2 ${
              lane === l ? 'border-violet-400 bg-violet-600/20' : 'border-white/10 bg-black/50'
            }`}
          >
            <span className="text-[10px] font-bold text-slate-400">Jalur {l + 1}</span>
            <span className="text-lg">{obstacleLane === l ? '🚧' : '·'}</span>
            <span className="text-xl">{lane === l ? '🏎️' : ''}</span>
          </div>
        ))}
      </div>

      {winner && (
        <div className="rounded-xl bg-[var(--accent-primary)]/25 p-3 text-center text-sm font-extrabold text-white">
          {winner === 'player' ? 'FINISH #1! KAMU MENANG RACING BATTLE!' : 'BOT FINISH DULUAN! Gas ulang!'}
        </div>
      )}

      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => setLane((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : l))}
          className="min-h-[44px] rounded-xl border border-white/15 bg-black/40 text-xs font-bold text-white"
        >
          ◀ Kiri
        </button>
        <button
          type="button"
          onClick={() => setBoost((b) => !b)}
          disabled={nitro <= 0}
          className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl text-xs font-bold text-white ${
            boost ? 'bg-fuchsia-600 shadow-lg' : 'bg-violet-600'
          }`}
        >
          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Nitro ({nitro}%)</span>
        </button>
        <button
          type="button"
          onClick={() => setLane((l) => (l < 2 ? ((l + 1) as 0 | 1 | 2) : l))}
          className="min-h-[44px] rounded-xl border border-white/15 bg-black/40 text-xs font-bold text-white"
        >
          Kanan ▶
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. Mario RPG Battle vs Void Koopa Boss Bot
// ---------------------------------------------------------------------------
export function MarioRpgBattleGame({ soundEnabled }: { soundEnabled: boolean }) {
  const [playerHp, setPlayerHp] = useState(100);
  const [playerFp, setPlayerFp] = useState(15);
  const [bossHp, setBossHp] = useState(120);
  const [battleLog, setBattleLog] = useState<string[]>([
    'Void Koopa muncul! Pilih serangan atau Timed Hit!',
  ]);
  const [winner, setWinner] = useState<'player' | 'boss' | null>(null);
  const [timedPhase, setTimedPhase] = useState(0);

  useEffect(() => {
    if (winner) return;
    const t = setInterval(() => {
      setTimedPhase((p) => (p + 1) % 10);
    }, 160);
    return () => clearInterval(t);
  }, [winner]);

  const handleAction = (action: MarioAction) => {
    if (winner) return;
    const timedBonus = timedPhase >= 4 && timedPhase <= 6;
    const res = resolveMarioRpgTurn(action, playerHp, playerFp, bossHp, timedBonus);
    setPlayerHp(res.nextPlayerHp);
    setPlayerFp(res.nextPlayerFp);
    setBossHp(res.nextBossHp);
    setWinner(res.winner);
    setBattleLog((prev) => [res.bossLog, res.playerLog, ...prev].slice(0, 5));
    playTone(soundEnabled, res.winner === 'player' ? 840 : timedBonus ? 680 : 420, 0.14, 'triangle', 0.06);
  };

  const resetRpg = () => {
    setPlayerHp(100);
    setPlayerFp(15);
    setBossHp(120);
    setWinner(null);
    setBattleLog(['Void Koopa muncul! Pilih aksi RPG-mu!']);
  };

  const timedSweetSpot = timedPhase >= 4 && timedPhase <= 6;

  return (
    <div className="liquid-glass mx-auto max-w-xl space-y-4 rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-base font-bold text-white">Mario RPG Battle vs Bot</h2>
          <p className="text-xs text-slate-300">Tekan aksi saat Bar Timed Hit menyala ungu untuk Critical!</p>
        </div>
        <button
          type="button"
          onClick={resetRpg}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-white/15 bg-black/40 px-3 text-xs font-semibold text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Fighters & Bars */}
      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/12 bg-black/45 p-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <span>🍄</span>
            <span>Mario Gojo</span>
          </div>
          <div className="font-mono-num text-[11px] text-emerald-300">
            HP: {playerHp}/100 · FP: {playerFp}/20
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-emerald-500 transition-[width]" style={{ width: `${playerHp}%` }} />
          </div>
        </div>

        <div className="space-y-1.5 text-right">
          <div className="flex items-center justify-end gap-2 text-sm font-bold text-white">
            <span>Void Koopa</span>
            <span>🦖</span>
          </div>
          <div className="font-mono-num text-[11px] text-rose-300">Boss HP: {bossHp}/120</div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-rose-500 transition-[width]"
              style={{ width: `${Math.round((bossHp / 120) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Timed Hit Meter */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
          <span>Timed Hit Gauge</span>
          <span className={timedSweetSpot ? 'text-violet-300 font-bold' : 'text-slate-400'}>
            {timedSweetSpot ? 'TEKAN SEKARANG! (CRIT!)' : 'Tunggu zona tengah...'}
          </span>
        </div>
        <div className="grid grid-cols-10 gap-1">
          {Array.from({ length: 10 }, (_, i) => {
            const isSweet = i >= 4 && i <= 6;
            const isCursor = i === timedPhase;
            return (
              <div
                key={i}
                className={`h-3 rounded ${
                  isCursor
                    ? 'bg-white shadow-[0_0_10px_#fff]'
                    : isSweet
                      ? 'bg-violet-500/60'
                      : 'bg-white/10'
                }`}
              />
            );
          })}
        </div>
      </div>

      {winner && (
        <div className="rounded-xl bg-[var(--accent-primary)]/25 p-3 text-center text-sm font-extrabold text-white">
          {winner === 'player' ? 'VICTORY! Void Koopa Dikalahkan!' : 'GAME OVER! Coba serang lagi!'}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <button
          type="button"
          disabled={Boolean(winner)}
          onClick={() => handleAction('jump')}
          className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-3 text-xs font-bold text-white disabled:opacity-45"
        >
          <Swords className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Super Jump</span>
        </button>
        <button
          type="button"
          disabled={Boolean(winner)}
          onClick={() => handleAction('fireball')}
          className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 text-xs font-bold text-white disabled:opacity-45"
        >
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Fireball (5 FP)</span>
        </button>
        <button
          type="button"
          disabled={Boolean(winner)}
          onClick={() => handleAction('heal')}
          className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white disabled:opacity-45"
        >
          <Heart className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Mushroom</span>
        </button>
        <button
          type="button"
          disabled={Boolean(winner)}
          onClick={() => handleAction('guard')}
          className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-black/50 px-3 text-xs font-bold text-white disabled:opacity-45"
        >
          <Shield className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
          <span>Star Guard</span>
        </button>
      </div>

      <div className="space-y-1 rounded-xl border border-white/10 bg-black/50 p-3 text-xs text-slate-300">
        {battleLog.map((line, i) => (
          <div key={i} className={i === 0 ? 'font-semibold text-white' : 'opacity-80'}>
            <Sparkles className="mr-1 inline h-3 w-3 text-violet-300" aria-hidden="true" />
            {line}
          </div>
        ))}
      </div>
    </div>
  );
}
