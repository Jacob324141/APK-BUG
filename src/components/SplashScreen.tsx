import { useEffect, useState } from 'react';
import { SkipForward } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [progress, setProgress] = useState(14);

  useEffect(() => {
    const start = performance.now();
    const duration = 2600;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round(14 + (elapsed / duration) * 86));
      setProgress(pct);
      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      } else {
        onFinish();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onFinish]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#050505] text-white"
      data-testid="splash-screen"
    >
      <video
        autoPlay
        loop
        muted
        playsInline
        poster="/assets/gojo-hero.png"
        onLoadedMetadata={(e) => {
          if (e.currentTarget.currentTime < 1.5) e.currentTarget.currentTime = 1.5;
        }}
        className="absolute inset-0 h-full w-full object-cover opacity-55 grayscale contrast-125"
      >
        <source
          src="/assets/aistudio/vidssave.com_GOJO_4K_CLIPS_720P_fad422ca.mp4"
          type="video/mp4"
        />
      </video>

      <div
        className="comic-panel-bg absolute inset-0 bg-gradient-to-b from-black/75 via-zinc-950/60 to-black/95"
        aria-hidden="true"
      />

      <div className="relative z-10 flex items-center justify-between px-6 pt-6">
        <span className="liquid-glass font-mono-num rounded-full px-3.5 py-1.5 text-xs font-semibold text-violet-100">
          Gojo X · Domain Expansion
        </span>
        <button
          type="button"
          onClick={onFinish}
          className="liquid-glass inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-white transition hover:bg-violet-600/60 focus-visible:outline-2 focus-visible:outline-violet-400"
        >
          <SkipForward className="h-4 w-4" aria-hidden="true" />
          <span>Skip</span>
        </button>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center px-6 pb-12 text-center">
        <p className="font-display text-2xl font-medium tracking-wide text-violet-100 sm:text-3xl">
          You must go...
        </p>

        <h1 className="font-display mt-8 text-5xl font-extrabold italic tracking-tight text-white drop-shadow-[0_4px_28px_rgba(168,85,247,0.85)] sm:text-6xl">
          GOJO X
        </h1>

        <p className="mt-2 text-xs font-semibold tracking-[0.28em] text-violet-200 uppercase">
          Powered by Jacob
        </p>

        <div className="mt-8 w-full max-w-xs">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15 p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-violet-300 transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="font-mono-num mt-2 text-xs text-violet-200/85">
            Memuat Unlimited Void... {progress}%
          </p>
        </div>
      </div>
    </div>
  );
}
