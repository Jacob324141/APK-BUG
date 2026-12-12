import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import {
  applyHitScoring,
  checkBugHit,
  spawnBug,
  stepBugs,
  triggerHollowPurple,
  type BugEntity,
  type GameStateSnapshot,
} from '../game/voidGameLogic';
import { playInfiniteVoidChime, playTone } from '../utils/soundFx';

interface GameViewProps {
  highScore: number;
  soundEnabled: boolean;
  onUpdateHighScore: (score: number) => void;
}

const INITIAL_GAME_STATE: GameStateSnapshot = {
  score: 0,
  lives: 5,
  combo: 0,
  energy: 0,
  level: 1,
};

export function GameView({
  highScore,
  soundEnabled,
  onUpdateHighScore,
}: GameViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused' | 'gameover'>('ready');
  const [hud, setHud] = useState<GameStateSnapshot>(INITIAL_GAME_STATE);

  const stateRef = useRef<GameStateSnapshot>(INITIAL_GAME_STATE);
  const bugsRef = useRef<BugEntity[]>([]);
  const nextIdRef = useRef(1);
  const spawnAccumRef = useRef(0);
  const phaseRef = useRef(phase);
  const soundRef = useRef(soundEnabled);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    if (hud.score > highScore) {
      onUpdateHighScore(hud.score);
    }
  }, [hud.score, highScore, onUpdateHighScore]);

  const startGame = () => {
    stateRef.current = { ...INITIAL_GAME_STATE };
    bugsRef.current = [];
    spawnAccumRef.current = 0;
    setHud({ ...INITIAL_GAME_STATE });
    setPhase('playing');
    playInfiniteVoidChime(soundRef.current);
  };

  const handleHollowPurple = () => {
    if (phaseRef.current !== 'playing') return;
    const { nextState, clearedCount } = triggerHollowPurple(
      stateRef.current,
      bugsRef.current
    );
    if (clearedCount > 0 || stateRef.current.energy >= 100) {
      stateRef.current = nextState;
      bugsRef.current = [];
      setHud({ ...nextState });
      playInfiniteVoidChime(soundRef.current);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && phaseRef.current === 'playing') {
        e.preventDefault();
        handleHollowPurple();
      } else if ((e.key === 'p' || e.key === 'P') && (phaseRef.current === 'playing' || phaseRef.current === 'paused')) {
        setPhase((prev) => (prev === 'playing' ? 'paused' : 'playing'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const width = canvas.width;
      const height = canvas.height;
      const barrierY = height - 28;

      if (phaseRef.current === 'playing') {
        spawnAccumRef.current += dt;
        const spawnInterval = Math.max(0.45, 1.15 - (stateRef.current.level - 1) * 0.08);
        if (spawnAccumRef.current >= spawnInterval) {
          spawnAccumRef.current = 0;
          bugsRef.current.push(
            spawnBug(width, stateRef.current.level, nextIdRef.current++)
          );
        }

        const stepped = stepBugs(bugsRef.current, dt, barrierY);
        bugsRef.current = stepped.remaining;
        if (stepped.breachedCount > 0) {
          const nextLives = Math.max(0, stateRef.current.lives - stepped.breachedCount);
          stateRef.current = {
            ...stateRef.current,
            lives: nextLives,
            combo: 0,
          };
          setHud({ ...stateRef.current });
          playTone(soundRef.current, 180, 0.14, 'sawtooth', 0.05);
          if (nextLives <= 0) {
            setPhase('gameover');
          }
        }
      }

      // Draw cosmic Infinite Void arena
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#090414');
      grad.addColorStop(1, '#180c34');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Subtle domain ring
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(width / 2, height / 2 - 12, 96, 0, Math.PI * 2);
      ctx.stroke();

      // Barrier line
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, barrierY);
      ctx.lineTo(width, barrierY);
      ctx.stroke();

      // Bugs
      for (const bug of bugsRef.current) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(bug.x, bug.y, bug.radius, 0, Math.PI * 2);
        ctx.fillStyle =
          bug.kind === 'void-orb'
            ? '#c084fc'
            : bug.kind === 'freeze'
              ? '#38bdf8'
              : '#fb7185';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        ctx.fillStyle = '#090612';
        ctx.font = 'bold 11px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          bug.kind === 'void-orb' ? 'VOID' : bug.kind === 'freeze' ? 'FRZ' : 'BUG',
          bug.x,
          bug.y
        );
        ctx.restore();
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const tapX = (e.clientX - rect.left) * scaleX;
    const tapY = (e.clientY - rect.top) * scaleY;

    const hitIndex = bugsRef.current.findIndex((b) => checkBugHit(b, tapX, tapY));
    if (hitIndex !== -1) {
      const target = bugsRef.current[hitIndex];
      bugsRef.current = bugsRef.current.filter((_, idx) => idx !== hitIndex);
      stateRef.current = applyHitScoring(stateRef.current, target.points);
      setHud({ ...stateRef.current });
      playTone(soundRef.current, 640 + stateRef.current.combo * 18, 0.09, 'triangle', 0.06);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4" data-game-state={phase}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[var(--surface-card)] p-4">
        <div>
          <h1 className="font-display text-lg font-bold text-white">
            Infinite Void: Bug Buster
          </h1>
          <p className="text-xs text-slate-400">
            Ketuk bug yang jatuh sebelum melewati garis barrier. Isi energi 100% untuk Hollow Purple!
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs">
            <Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <span className="font-mono-num font-bold text-white">Best: {highScore}</span>
          </div>
          {phase === 'playing' ? (
            <button
              type="button"
              onClick={() => setPhase('paused')}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 text-xs font-semibold text-white"
            >
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>Jeda</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={phase === 'paused' ? () => setPhase('playing') : startGame}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>{phase === 'paused' ? 'Lanjutkan' : 'Mulai Game'}</span>
            </button>
          )}
        </div>
      </div>

      {/* HUD */}
      <div className="grid grid-cols-4 gap-2.5">
        <div className="rounded-xl border border-white/10 bg-[var(--surface-card)] p-3 text-center">
          <div className="text-[11px] text-slate-400">Skor</div>
          <div className="font-mono-num text-lg font-bold text-white">{hud.score}</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[var(--surface-card)] p-3 text-center">
          <div className="text-[11px] text-slate-400">Nyawa</div>
          <div className="font-mono-num text-lg font-bold text-rose-300">{hud.lives}</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[var(--surface-card)] p-3 text-center">
          <div className="text-[11px] text-slate-400">Combo</div>
          <div className="font-mono-num text-lg font-bold text-[var(--accent-bright)]">
            {hud.combo}x
          </div>
        </div>
        <button
          type="button"
          onClick={handleHollowPurple}
          disabled={hud.energy < 100 || phase !== 'playing'}
          className={`flex flex-col items-center justify-center rounded-xl border p-2 text-center transition ${
            hud.energy >= 100 && phase === 'playing'
              ? 'border-fuchsia-400 bg-fuchsia-600/35 text-white shadow-lg'
              : 'border-white/10 bg-[var(--surface-card)] text-slate-400'
          }`}
        >
          <span className="flex items-center gap-1 text-[11px] font-semibold">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hollow Purple</span>
          </span>
          <span className="font-mono-num text-sm font-bold text-white">{hud.energy}%</span>
        </button>
      </div>

      {/* Arena Canvas */}
      <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#090414]">
        <canvas
          ref={canvasRef}
          width={640}
          height={380}
          data-testid="infinite-void-canvas"
          onPointerDown={handleCanvasPointer}
          className="block h-auto w-full cursor-crosshair touch-none"
        />

        {phase !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 p-6 text-center backdrop-blur-xs">
            <h2 className="font-display text-2xl font-extrabold text-white">
              {phase === 'gameover'
                ? 'Barrier Jebol!'
                : phase === 'paused'
                  ? 'Permainan Dijeda'
                  : 'Pertahankan Infinite Void'}
            </h2>
            <p className="mt-2 max-w-sm text-xs text-slate-300">
              {phase === 'gameover'
                ? `Skor akhir kamu: ${hud.score} · Level ${hud.level}`
                : 'Klik atau sentuh orb bug yang jatuh untuk menetralkannya.'}
            </p>
            <button
              type="button"
              onClick={phase === 'paused' ? () => setPhase('playing') : startGame}
              className="mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 text-sm font-semibold text-white"
            >
              {phase === 'gameover' ? (
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {phase === 'gameover'
                  ? 'Main Lagi'
                  : phase === 'paused'
                    ? 'Lanjutkan'
                    : 'Mulai Bermain'}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
