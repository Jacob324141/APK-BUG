import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface ClickBurst {
  id: number;
  x: number;
  y: number;
}

export function PurpleClickEffect() {
  const [bursts, setBursts] = useState<ClickBurst[]>([]);

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      const id = Date.now() + Math.random();
      setBursts((prev) => [...prev.slice(-6), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 600);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  if (typeof document === 'undefined' || bursts.length === 0) return null;

  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[200] overflow-hidden"
    >
      {bursts.map((b) => (
        <div
          key={b.id}
          style={{ left: b.x, top: b.y }}
          className="animate-gojo-ripple absolute h-20 w-20 rounded-full border-2 border-violet-400/90 bg-radial from-fuchsia-500/45 via-violet-600/25 to-transparent shadow-[0_0_26px_rgba(168,85,247,0.85)]"
        />
      ))}
    </div>,
    document.body
  );
}
