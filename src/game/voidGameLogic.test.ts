import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyHitScoring,
  checkBugHit,
  spawnBug,
  stepBugs,
  triggerHollowPurple,
} from './voidGameLogic';

test('spawnBug keeps bug within horizontal canvas bounds', () => {
  const bug = spawnBug(320, 1, 1, () => 0.5);
  assert.ok(bug.x >= bug.radius && bug.x <= 320 - bug.radius);
  assert.equal(bug.id, 1);
});

test('stepBugs advances bugs and reports barrier breaches', () => {
  const bugs = [
    { id: 1, x: 100, y: 380, vy: 100, radius: 20, kind: 'glitch' as const, points: 10 },
    { id: 2, x: 150, y: 100, vy: 50, radius: 20, kind: 'freeze' as const, points: 15 },
  ];
  const res = stepBugs(bugs, 0.5, 420);
  assert.equal(res.breachedCount, 1);
  assert.equal(res.remaining.length, 1);
  assert.equal(res.remaining[0].y, 125);
});

test('checkBugHit detects taps inside hit radius', () => {
  const bug = { id: 1, x: 100, y: 100, vy: 80, radius: 20, kind: 'glitch' as const, points: 10 };
  assert.equal(checkBugHit(bug, 110, 105), true);
  assert.equal(checkBugHit(bug, 200, 200), false);
});

test('applyHitScoring and triggerHollowPurple update score, combo, and energy', () => {
  let state = { score: 0, lives: 3, combo: 4, energy: 90, level: 1 };
  state = applyHitScoring(state, 10);
  assert.equal(state.combo, 5);
  assert.equal(state.score, 20); // 2x multiplier at combo 5
  assert.equal(state.energy, 100);

  const cleared = triggerHollowPurple(state, [
    { id: 1, x: 50, y: 50, vy: 80, radius: 20, kind: 'glitch', points: 10 },
    { id: 2, x: 80, y: 80, vy: 80, radius: 20, kind: 'freeze', points: 15 },
  ]);
  assert.equal(cleared.clearedCount, 2);
  assert.equal(cleared.nextState.energy, 0);
  assert.equal(cleared.nextState.score, 60);
});
