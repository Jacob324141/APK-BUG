export type BugKind = 'glitch' | 'freeze' | 'void-orb';

export interface BugEntity {
  id: number;
  x: number;
  y: number;
  vy: number;
  radius: number;
  kind: BugKind;
  points: number;
}

export interface GameStateSnapshot {
  score: number;
  lives: number;
  combo: number;
  energy: number;
  level: number;
}

export function spawnBug(
  width: number,
  level: number,
  nextId: number,
  rand: () => number = Math.random
): BugEntity {
  const roll = rand();
  const kind: BugKind = roll > 0.82 ? 'void-orb' : roll > 0.45 ? 'freeze' : 'glitch';
  const radius = kind === 'void-orb' ? 20 : kind === 'freeze' ? 24 : 22;
  const padding = radius + 12;
  const usableWidth = Math.max(40, width - padding * 2);
  const x = padding + rand() * usableWidth;
  const baseSpeed = kind === 'void-orb' ? 115 : kind === 'freeze' ? 88 : 98;
  const vy = baseSpeed + (level - 1) * 14 + rand() * 24;
  const points = kind === 'void-orb' ? 25 : kind === 'freeze' ? 15 : 10;

  return {
    id: nextId,
    x,
    y: -radius,
    vy,
    radius,
    kind,
    points,
  };
}

export function stepBugs(
  bugs: BugEntity[],
  dtSec: number,
  barrierY: number
): { remaining: BugEntity[]; breachedCount: number } {
  const remaining: BugEntity[] = [];
  let breachedCount = 0;

  for (const bug of bugs) {
    const nextY = bug.y + bug.vy * dtSec;
    if (nextY + bug.radius >= barrierY) {
      breachedCount += 1;
    } else {
      remaining.push({ ...bug, y: nextY });
    }
  }

  return { remaining, breachedCount };
}

export function checkBugHit(
  bug: BugEntity,
  tapX: number,
  tapY: number,
  hitPadding = 12
): boolean {
  const dx = bug.x - tapX;
  const dy = bug.y - tapY;
  const r = bug.radius + hitPadding;
  return dx * dx + dy * dy <= r * r;
}

export function applyHitScoring(
  state: GameStateSnapshot,
  basePoints: number
): GameStateSnapshot {
  const nextCombo = state.combo + 1;
  const multiplier = Math.min(4, 1 + Math.floor(nextCombo / 5));
  const nextScore = state.score + basePoints * multiplier;
  const nextEnergy = Math.min(100, state.energy + 14);
  const nextLevel = 1 + Math.floor(nextScore / 200);

  return {
    ...state,
    score: nextScore,
    combo: nextCombo,
    energy: nextEnergy,
    level: nextLevel,
  };
}

export function triggerHollowPurple(
  state: GameStateSnapshot,
  bugsOnScreen: BugEntity[]
): { nextState: GameStateSnapshot; clearedCount: number } {
  if (state.energy < 100) {
    return { nextState: state, clearedCount: 0 };
  }
  const clearedCount = bugsOnScreen.length;
  const bonus = clearedCount * 20;
  const nextScore = state.score + bonus;
  return {
    clearedCount,
    nextState: {
      ...state,
      score: nextScore,
      energy: 0,
      combo: state.combo + clearedCount,
      level: 1 + Math.floor(nextScore / 200),
    },
  };
}
