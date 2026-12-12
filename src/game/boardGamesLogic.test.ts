import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyChessMove,
  checkTicTacToeWinner,
  createInitialBilliardBalls,
  createInitialChessBoard,
  getLegalChessMoves,
  pickChessBotMove,
  pickTicTacToeBotMove,
  resolveMarioRpgTurn,
  resolveSuitRound,
  stepBilliardBalls,
  stepRaceProgress,
} from './boardGamesLogic';

test('Tic-Tac-Toe winner detection and tactical bot blocking', () => {
  assert.equal(checkTicTacToeWinner(['X', 'X', 'X', null, 'O', null, null, 'O', null]), 'X');
  const block = pickTicTacToeBotMove(['X', 'X', null, null, 'O', null, null, null, null]);
  assert.equal(block, 2);
});

test('Mini Chess initial board allows pawn opening moves and bot responds', () => {
  const board = createInitialChessBoard();
  const pawnMoves = getLegalChessMoves(board, { r: 6, c: 4 });
  assert.equal(pawnMoves.length, 2);
  const { nextBoard } = applyChessMove(board, { r: 6, c: 4 }, { r: 4, c: 4 });
  assert.equal(nextBoard[4][4]?.type, 'P');
  const botMove = pickChessBotMove(nextBoard);
  assert.ok(botMove !== null);
});

test('Billiard, Suit Battle, Racing Battle, and Mario RPG Battle rules resolve correctly', () => {
  const balls = createInitialBilliardBalls();
  assert.equal(balls.length, 7);
  balls[0].vx = 8;
  const stepped = stepBilliardBalls(balls);
  assert.equal(stepped.moving, true);
  assert.ok(stepped.balls[0].x > 110);

  const suitWin = resolveSuitRound('batu', 'gunting', 1);
  assert.equal(suitWin.outcome, 'win');
  assert.equal(suitWin.nextStreak, 2);
  assert.ok(suitWin.damageToBot >= 27);

  const race = stepRaceProgress(98.5, 97, true, false);
  assert.equal(race.winner, 'player');

  const rpg = resolveMarioRpgTurn('fireball', 100, 15, 30, true);
  assert.equal(rpg.nextBossHp, 0);
  assert.equal(rpg.winner, 'player');
});
