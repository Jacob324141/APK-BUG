export type TicCell = 'X' | 'O' | null;

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function checkTicTacToeWinner(board: TicCell[]): 'X' | 'O' | 'draw' | null {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return board.every((cell) => cell !== null) ? 'draw' : null;
}

export function pickTicTacToeBotMove(board: TicCell[]): number | null {
  const empty = board
    .map((v, i) => (v === null ? i : -1))
    .filter((i) => i !== -1);
  if (empty.length === 0) return null;

  // Win if possible
  for (const idx of empty) {
    const test = [...board];
    test[idx] = 'O';
    if (checkTicTacToeWinner(test) === 'O') return idx;
  }

  // Block player X win
  for (const idx of empty) {
    const test = [...board];
    test[idx] = 'X';
    if (checkTicTacToeWinner(test) === 'X') return idx;
  }

  if (board[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((c) => board[c] === null);
  if (corners.length > 0) return corners[0];
  return empty[0];
}

// --- Mini Chess vs Bot ---
export type ChessColor = 'w' | 'b';
export type ChessPieceType = 'P' | 'R' | 'N' | 'B' | 'Q' | 'K';

export interface ChessPiece {
  color: ChessColor;
  type: ChessPieceType;
}

export type ChessBoard = (ChessPiece | null)[][]; // 8x8 [row][col], row 0 = Black back rank, row 7 = White back rank

export interface ChessPos {
  r: number;
  c: number;
}

export function createInitialChessBoard(): ChessBoard {
  const back: ChessPieceType[] = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
  const board: ChessBoard = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => null)
  );
  for (let c = 0; c < 8; c++) {
    board[0][c] = { color: 'b', type: back[c] };
    board[1][c] = { color: 'b', type: 'P' };
    board[6][c] = { color: 'w', type: 'P' };
    board[7][c] = { color: 'w', type: back[c] };
  }
  return board;
}

export function getLegalChessMoves(board: ChessBoard, from: ChessPos): ChessPos[] {
  const piece = board[from.r]?.[from.c];
  if (!piece) return [];

  const moves: ChessPos[] = [];
  const inBounds = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;

  const pushSlide = (dr: number, dc: number) => {
    let r = from.r + dr;
    let c = from.c + dc;
    while (inBounds(r, c)) {
      const target = board[r][c];
      if (!target) {
        moves.push({ r, c });
      } else {
        if (target.color !== piece.color) moves.push({ r, c });
        break;
      }
      r += dr;
      c += dc;
    }
  };

  if (piece.type === 'P') {
    const dir = piece.color === 'w' ? -1 : 1;
    const startRow = piece.color === 'w' ? 6 : 1;
    const r1 = from.r + dir;
    if (inBounds(r1, from.c) && !board[r1][from.c]) {
      moves.push({ r: r1, c: from.c });
      const r2 = from.r + dir * 2;
      if (from.r === startRow && inBounds(r2, from.c) && !board[r2][from.c]) {
        moves.push({ r: r2, c: from.c });
      }
    }
    for (const dc of [-1, 1]) {
      const nc = from.c + dc;
      if (inBounds(r1, nc)) {
        const target = board[r1][nc];
        if (target && target.color !== piece.color) {
          moves.push({ r: r1, c: nc });
        }
      }
    }
  } else if (piece.type === 'N') {
    const jumps = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [dr, dc] of jumps) {
      const nr = from.r + dr;
      const nc = from.c + dc;
      if (inBounds(nr, nc) && board[nr][nc]?.color !== piece.color) {
        moves.push({ r: nr, c: nc });
      }
    }
  } else if (piece.type === 'B') {
    pushSlide(-1, -1); pushSlide(-1, 1); pushSlide(1, -1); pushSlide(1, 1);
  } else if (piece.type === 'R') {
    pushSlide(-1, 0); pushSlide(1, 0); pushSlide(0, -1); pushSlide(0, 1);
  } else if (piece.type === 'Q') {
    pushSlide(-1, -1); pushSlide(-1, 1); pushSlide(1, -1); pushSlide(1, 1);
    pushSlide(-1, 0); pushSlide(1, 0); pushSlide(0, -1); pushSlide(0, 1);
  } else if (piece.type === 'K') {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = from.r + dr;
        const nc = from.c + dc;
        if (inBounds(nr, nc) && board[nr][nc]?.color !== piece.color) {
          moves.push({ r: nr, c: nc });
        }
      }
    }
  }

  return moves;
}

export function applyChessMove(
  board: ChessBoard,
  from: ChessPos,
  to: ChessPos
): { nextBoard: ChessBoard; captured: ChessPiece | null } {
  const nextBoard = board.map((row) => row.slice());
  const moving = nextBoard[from.r][from.c];
  const captured = nextBoard[to.r][to.c];
  nextBoard[to.r][to.c] =
    moving && moving.type === 'P' && (to.r === 0 || to.r === 7)
      ? { color: moving.color, type: 'Q' }
      : moving;
  nextBoard[from.r][from.c] = null;
  return { nextBoard, captured };
}

const PIECE_VALUES: Record<ChessPieceType, number> = {
  P: 1,
  N: 3,
  B: 3,
  R: 5,
  Q: 9,
  K: 100,
};

export function pickChessBotMove(
  board: ChessBoard
): { from: ChessPos; to: ChessPos } | null {
  const candidates: Array<{ from: ChessPos; to: ChessPos; score: number }> = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p?.color !== 'b') continue;
      const from = { r, c };
      const legal = getLegalChessMoves(board, from);
      for (const to of legal) {
        const target = board[to.r][to.c];
        const captureScore = target ? PIECE_VALUES[target.type] * 10 : 0;
        const centerBonus = to.r >= 2 && to.r <= 5 && to.c >= 2 && to.c <= 5 ? 1 : 0;
        candidates.push({ from, to, score: captureScore + centerBonus });
      }
    }
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.score - a.score);
  const topScore = candidates[0].score;
  const best = candidates.filter((m) => m.score === topScore);
  return best[Math.floor(Math.random() * best.length)];
}

// --- Suit Battle vs Bot ---
export type SuitMove = 'batu' | 'gunting' | 'kertas';

export function resolveSuitRound(
  player: SuitMove,
  bot: SuitMove,
  playerStreak: number
): {
  outcome: 'win' | 'lose' | 'draw';
  damageToBot: number;
  damageToPlayer: number;
  nextStreak: number;
} {
  if (player === bot) {
    return { outcome: 'draw', damageToBot: 5, damageToPlayer: 5, nextStreak: 0 };
  }
  const playerWins =
    (player === 'batu' && bot === 'gunting') ||
    (player === 'gunting' && bot === 'kertas') ||
    (player === 'kertas' && bot === 'batu');

  if (playerWins) {
    const nextStreak = playerStreak + 1;
    const bonus = Math.min(15, (nextStreak - 1) * 5);
    return { outcome: 'win', damageToBot: 22 + bonus, damageToPlayer: 0, nextStreak };
  }
  return { outcome: 'lose', damageToBot: 0, damageToPlayer: 20, nextStreak: 0 };
}

// --- Billiard Physics vs Bot ---
export interface PoolBall {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  pocketed: boolean;
  isCue?: boolean;
}

export function createInitialBilliardBalls(width = 480, height = 250): PoolBall[] {
  const cy = height / 2;
  const colors = ['#facc15', '#38bdf8', '#f43f5e', '#c084fc', '#fb923c', '#34d399'];
  const balls: PoolBall[] = [
    { id: 0, x: 110, y: cy, vx: 0, vy: 0, color: '#ffffff', pocketed: false, isCue: true },
  ];
  let idx = 1;
  const startX = width - 150;
  for (let col = 0; col < 3; col++) {
    for (let row = 0; row <= col; row++) {
      balls.push({
        id: idx,
        x: startX + col * 21,
        y: cy + (row - col / 2) * 22,
        vx: 0,
        vy: 0,
        color: colors[(idx - 1) % colors.length],
        pocketed: false,
      });
      idx++;
    }
  }
  return balls;
}

export function stepBilliardBalls(
  balls: PoolBall[],
  width = 480,
  height = 250
): { balls: PoolBall[]; newlyPocketedIds: number[]; moving: boolean } {
  const r = 10;
  const pockets = [
    [12, 12],
    [width / 2, 8],
    [width - 12, 12],
    [12, height - 12],
    [width / 2, height - 8],
    [width - 12, height - 12],
  ];

  const next = balls.map((b) => ({ ...b }));
  const newlyPocketedIds: number[] = [];

  for (const b of next) {
    if (b.pocketed) continue;
    b.x += b.vx;
    b.y += b.vy;
    b.vx *= 0.982;
    b.vy *= 0.982;
    if (Math.hypot(b.vx, b.vy) < 0.08) {
      b.vx = 0;
      b.vy = 0;
    }

    if (b.x - r < 10) {
      b.x = 10 + r;
      b.vx = Math.abs(b.vx) * 0.9;
    } else if (b.x + r > width - 10) {
      b.x = width - 10 - r;
      b.vx = -Math.abs(b.vx) * 0.9;
    }
    if (b.y - r < 10) {
      b.y = 10 + r;
      b.vy = Math.abs(b.vy) * 0.9;
    } else if (b.y + r > height - 10) {
      b.y = height - 10 - r;
      b.vy = -Math.abs(b.vy) * 0.9;
    }

    for (const [px, py] of pockets) {
      if (Math.hypot(b.x - px, b.y - py) < 16) {
        if (b.isCue) {
          b.x = 110;
          b.y = height / 2;
          b.vx = 0;
          b.vy = 0;
        } else {
          b.pocketed = true;
          b.vx = 0;
          b.vy = 0;
          newlyPocketedIds.push(b.id);
        }
      }
    }
  }

  for (let i = 0; i < next.length; i++) {
    for (let j = i + 1; j < next.length; j++) {
      const a = next[i];
      const b = next[j];
      if (a.pocketed || b.pocketed) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0 && dist < r * 2) {
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = r * 2 - dist;
        a.x -= nx * (overlap / 2);
        a.y -= ny * (overlap / 2);
        b.x += nx * (overlap / 2);
        b.y += ny * (overlap / 2);

        const dvx = a.vx - b.vx;
        const dvy = a.vy - b.vy;
        const dot = dvx * nx + dvy * ny;
        if (dot > 0) {
          a.vx -= dot * nx * 0.95;
          a.vy -= dot * ny * 0.95;
          b.vx += dot * nx * 0.95;
          b.vy += dot * ny * 0.95;
        }
      }
    }
  }

  const moving = next.some((b) => !b.pocketed && (b.vx !== 0 || b.vy !== 0));
  return { balls: next, newlyPocketedIds, moving };
}

// --- Racing Battle vs Bot ---
export function stepRaceProgress(
  playerProgress: number,
  botProgress: number,
  boostActive: boolean,
  hitObstacle: boolean
): { playerProgress: number; botProgress: number; winner: 'player' | 'bot' | null } {
  const pDelta = hitObstacle ? -2.2 : boostActive ? 2.4 : 1.35;
  const bDelta = 1.42;
  const nextPlayer = Math.max(0, Math.min(100, playerProgress + pDelta));
  const nextBot = Math.max(0, Math.min(100, botProgress + bDelta));
  let winner: 'player' | 'bot' | null = null;
  if (nextPlayer >= 100 && nextPlayer >= nextBot) winner = 'player';
  else if (nextBot >= 100) winner = 'bot';
  return { playerProgress: nextPlayer, botProgress: nextBot, winner };
}

// --- Mario RPG Battle vs Boss Bot ---
export type MarioAction = 'jump' | 'fireball' | 'heal' | 'guard';

export function resolveMarioRpgTurn(
  action: MarioAction,
  playerHp: number,
  playerFp: number,
  bossHp: number,
  timedBonus: boolean
): {
  nextPlayerHp: number;
  nextPlayerFp: number;
  nextBossHp: number;
  playerLog: string;
  bossLog: string;
  winner: 'player' | 'boss' | null;
} {
  let pHp = playerHp;
  let pFp = playerFp;
  let bHp = bossHp;
  let playerLog = '';
  let guarded = false;

  switch (action) {
    case 'jump': {
      const dmg = timedBonus ? 24 : 15;
      bHp = Math.max(0, bHp - dmg);
      pFp = Math.min(20, pFp + 2);
      playerLog = timedBonus
        ? `Super Jump! Timed Hit mendarat (-${dmg} HP Boss)!`
        : `Jump Attack mengenai Boss (-${dmg} HP)!`;
      break;
    }
    case 'fireball': {
      if (pFp >= 5) {
        const dmg = timedBonus ? 34 : 24;
        pFp -= 5;
        bHp = Math.max(0, bHp - dmg);
        playerLog = `Fire Flower Blast! (-${dmg} HP Boss)`;
      } else {
        const dmg = 12;
        bHp = Math.max(0, bHp - dmg);
        playerLog = `FP kurang, serang pakai Pukulan Biasa (-${dmg} HP)!`;
      }
      break;
    }
    case 'heal': {
      if (pFp >= 4) {
        pFp -= 4;
        pHp = Math.min(100, pHp + 30);
        playerLog = 'Super Mushroom! HP pulih +30.';
      } else {
        pHp = Math.min(100, pHp + 10);
        playerLog = 'FP tipis, istirahat memulihkan +10 HP.';
      }
      break;
    }
    case 'guard': {
      guarded = true;
      pFp = Math.min(20, pFp + 5);
      playerLog = 'Star Shield Aktif! Defense naik & FP +5.';
      break;
    }
  }

  if (bHp <= 0) {
    return {
      nextPlayerHp: pHp,
      nextPlayerFp: pFp,
      nextBossHp: 0,
      playerLog,
      bossLog: 'Boss Void Koopa K.O.!',
      winner: 'player',
    };
  }

  const rawBossDmg = timedBonus ? 14 : 18;
  const finalBossDmg = guarded ? Math.max(4, Math.floor(rawBossDmg * 0.35)) : rawBossDmg;
  pHp = Math.max(0, pHp - finalBossDmg);
  const bossLog = guarded
    ? `Void Koopa menyerang, tapi tertahan Guard (-${finalBossDmg} HP).`
    : `Void Koopa menembakkan Cursed Flame (-${finalBossDmg} HP)!`;

  return {
    nextPlayerHp: pHp,
    nextPlayerFp: pFp,
    nextBossHp: bHp,
    playerLog,
    bossLog,
    winner: pHp <= 0 ? 'boss' : null,
  };
}
