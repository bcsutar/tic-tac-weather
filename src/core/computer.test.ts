import { describe, expect, it } from 'vitest';
import { createBoard } from './board.ts';
import { createGame, isFinished, playMove, restartGame } from './game.ts';
import type { GameState } from './game.ts';
import { chooseComputerMove, chooseEasy, chooseHard, chooseMedium } from './computer.ts';
import type { Board, Mark } from './types.ts';

/** Draws a board as text: "X", "O", and "." for an empty cell. */
function parseBoard(rows: string[]): Board {
  return rows.map((row) => [...row].map((ch) => (ch === 'X' || ch === 'O' ? ch : null)));
}

describe('chooseMedium', () => {
  it('takes a win when one is available', () => {
    // O can complete the top row at (0,2).
    const board = parseBoard(['OO.', 'XX.', '...']);
    expect(chooseMedium(board, 'O', 3)).toEqual({ row: 0, col: 2 });
  });

  it('blocks the opponent when there is no win', () => {
    // X threatens the top row at (0,2). O has no win, so it must block.
    const board = parseBoard(['XX.', 'O..', '...']);
    expect(chooseMedium(board, 'O', 3)).toEqual({ row: 0, col: 2 });
  });

  it('prefers its own win over blocking', () => {
    // Both players threaten a win. O must take its own win.
    const board = parseBoard(['XX.', 'OO.', 'X..']);
    expect(chooseMedium(board, 'O', 3)).toEqual({ row: 1, col: 2 });
  });

  it('picks an empty cell', () => {
    const board = parseBoard(['X..', '...', '...']);
    const move = chooseMedium(board, 'O', 3);
    expect(board[move.row][move.col]).toBeNull();
  });
});

describe('chooseEasy', () => {
  it('always picks an empty cell', () => {
    const board = parseBoard(['XOX', 'XO.', 'OX.']);
    for (let i = 0; i < 50; i += 1) {
      const move = chooseEasy(board);
      expect(board[move.row][move.col]).toBeNull();
    }
  });
});

describe('chooseHard on 3×3 with three in a row', () => {
  /**
   * Returns true if the human can force a win from this state.
   * The human tries every legal move. The computer always plays chooseHard.
   */
  function humanCanForceWin(state: GameState, computer: Mark): boolean {
    if (isFinished(state)) {
      return state.winner !== null && state.winner !== computer;
    }
    if (state.turn === computer) {
      const move = chooseHard(state.board, computer, state.settings.winLength);
      const result = playMove(state, move);
      if (!result.ok) throw new Error('computer chose an illegal move');
      return humanCanForceWin(result.state, computer);
    }
    for (let row = 0; row < state.settings.rows; row += 1) {
      for (let col = 0; col < state.settings.cols; col += 1) {
        const result = playMove(state, { row, col });
        if (result.ok && humanCanForceWin(result.state, computer)) {
          return true;
        }
      }
    }
    return false;
  }

  it('never loses when the computer opens', () => {
    const start = createGame({ rows: 3, cols: 3, winLength: 3 }, 'X');
    expect(humanCanForceWin(start, 'X')).toBe(false);
  });

  it('never loses when the human opens', () => {
    const start = createGame({ rows: 3, cols: 3, winLength: 3 }, 'X');
    expect(humanCanForceWin(start, 'O')).toBe(false);
  });

  it('never loses when it plays second in a restarted round', () => {
    const start = restartGame(createGame({ rows: 3, cols: 3, winLength: 3 }, 'X'));
    expect(humanCanForceWin(start, 'X')).toBe(false);
  });

  it('takes an immediate win', () => {
    const board = parseBoard(['XX.', 'OO.', '...']);
    expect(chooseHard(board, 'O', 3)).toEqual({ row: 1, col: 2 });
  });

  it('blocks an immediate threat', () => {
    const board = parseBoard(['XX.', 'O..', '..O']);
    expect(chooseHard(board, 'O', 3)).toEqual({ row: 0, col: 2 });
  });
});

describe('chooseComputerMove', () => {
  it('uses the chosen difficulty', () => {
    const board = createBoard(3, 3);
    const move = chooseComputerMove('hard', board, 'O', 3, () => 0);
    expect(board[move.row][move.col]).toBeNull();
  });
});

/** A small seeded random number generator, so the test games are the same on every run. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Plays one game on a board from a random opening. Returns the winner, or null for a draw. */
function playSeededGame(
  seed: number,
  hardMark: Mark,
  size: number,
  winLength: number,
): Mark | null {
  const random = seededRandom(seed);
  let state: GameState = createGame({ rows: size, cols: size, winLength }, 'X');
  for (let i = 0; i < 4; i += 1) {
    const empty = state.board.flatMap((row, r) =>
      row.flatMap((cell, c) => (cell === null ? [{ row: r, col: c }] : [])),
    );
    const result = playMove(state, empty[Math.floor(random() * empty.length)]);
    if (!result.ok) throw new Error(result.reason);
    state = result.state;
  }
  while (!isFinished(state)) {
    const difficulty = state.turn === hardMark ? 'hard' : 'medium';
    const move = chooseComputerMove(difficulty, state.board, state.turn, winLength);
    const result = playMove(state, move);
    if (!result.ok) throw new Error(result.reason);
    state = result.state;
  }
  return state.winner;
}

describe('chooseHard on bigger boards', () => {
  it('beats medium more often than it loses, over 200 seeded games on 5×5', () => {
    let hardWins = 0;
    let mediumWins = 0;
    for (let game = 0; game < 200; game += 1) {
      // Hard plays X in half the games and O in the other half.
      const hardMark: Mark = game % 2 === 0 ? 'X' : 'O';
      const winner = playSeededGame(game + 1, hardMark, 5, 3);
      if (winner === hardMark) hardWins += 1;
      else if (winner !== null) mediumWins += 1;
    }
    console.log('hard', hardWins, 'medium', mediumWins);
    expect(hardWins).toBeGreaterThan(mediumWins);
  });

  it('blocks a line of two that is open on both sides, when medium would not see the threat', () => {
    // O has two in a row with room on both sides. It is not an immediate win for O, so the
    // medium rules do not block it; the search must see that O's next move would make three.
    const board = parseBoard(['.....', '.....', '.OO..', '.....', '.....']);
    const move = chooseHard(board, 'X', 3);
    expect([
      { row: 2, col: 0 },
      { row: 2, col: 3 },
    ]).toContainEqual(move);
  });

  it('picks the same move every time for the same position', () => {
    const board = parseBoard(['.....', '..X..', '.....', '..O..', '.....']);
    const first = chooseHard(board, 'X', 3);
    for (let i = 0; i < 3; i += 1) {
      expect(chooseHard(board, 'X', 3)).toEqual(first);
    }
  });

  it('searches one move on a busy 20×20 board in under 500 ms', () => {
    // 40 marks spread at random (seeded, so the same board every run). Win length 6 means no
    // line is close to finished, so there is no instant win or block: the two-move search runs.
    const random = seededRandom(40);
    const board: Board = Array.from({ length: 20 }, () => Array(20).fill(null));
    let placed = 0;
    while (placed < 40) {
      const row = Math.floor(random() * 20);
      const col = Math.floor(random() * 20);
      if (board[row][col] === null) {
        board[row][col] = placed % 2 === 0 ? 'X' : 'O';
        placed += 1;
      }
    }
    const start = performance.now();
    chooseHard(board, 'X', 6);
    const ms = performance.now() - start;
    console.log('20x20 search ms', ms);
    // The game waits 600 ms before the computer moves anyway, so 500 ms is the real budget.
    expect(ms).toBeLessThan(500);
  });

  it('takes one move on a 30×30 board in under 200 ms', () => {
    const rows = Array.from({ length: 30 }, () => '.'.repeat(30));
    rows[14] = '.'.repeat(13) + 'XO' + '.'.repeat(15);
    const board = parseBoard(rows);
    const start = performance.now();
    chooseHard(board, 'X', 3);
    expect(performance.now() - start).toBeLessThan(200);
  });
});
