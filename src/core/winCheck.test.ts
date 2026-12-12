import { describe, expect, it } from 'vitest';
import { createBoard, isBoardFull } from './board.ts';
import { hasWinAt } from './winCheck.ts';
import type { Board, Cell, Position } from './types.ts';

/** Draws a board as text: "X", "O", and "." for an empty cell. */
function parseBoard(rows: string[]): Board {
  return rows.map((row) => [...row].map((ch): Cell => (ch === 'X' || ch === 'O' ? ch : null)));
}

/**
 * Slow, obviously correct check used to test hasWinAt: is there a segment of
 * `winLength` cells, all with the same mark, that contains `pos`?
 */
function bruteForceWinThrough(board: Board, pos: Position, winLength: number): boolean {
  const mark = board[pos.row][pos.col];
  if (mark === null) {
    return false;
  }
  const directions = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let row = 0; row < board.length; row += 1) {
    for (let col = 0; col < board[0].length; col += 1) {
      for (const [rowStep, colStep] of directions) {
        const segment: Position[] = [];
        for (let k = 0; k < winLength; k += 1) {
          segment.push({ row: row + rowStep * k, col: col + colStep * k });
        }
        const inside = segment.every(
          (p) => p.row >= 0 && p.row < board.length && p.col >= 0 && p.col < board[0].length,
        );
        if (!inside) {
          continue;
        }
        const sameMark = segment.every((p) => board[p.row][p.col] === mark);
        const containsPos = segment.some((p) => p.row === pos.row && p.col === pos.col);
        if (sameMark && containsPos) {
          return true;
        }
      }
    }
  }
  return false;
}

/** Small seeded random generator, so the randomised test is the same on every run. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('hasWinAt: straight lines', () => {
  it('finds a horizontal line', () => {
    const board = parseBoard(['XXX', '...', '...']);
    expect(hasWinAt(board, { row: 0, col: 2 }, 3)).toBe(true);
  });

  it('finds a vertical line', () => {
    const board = parseBoard(['X..', 'X..', 'X..']);
    expect(hasWinAt(board, { row: 2, col: 0 }, 3)).toBe(true);
  });

  it('finds a diagonal going down-right', () => {
    const board = parseBoard(['X..', '.X.', '..X']);
    expect(hasWinAt(board, { row: 2, col: 2 }, 3)).toBe(true);
  });

  it('finds a diagonal going down-left', () => {
    const board = parseBoard(['..X', '.X.', 'X..']);
    expect(hasWinAt(board, { row: 2, col: 0 }, 3)).toBe(true);
  });

  it('finds the line when the last move is in the middle', () => {
    const board = parseBoard(['...', 'XXX', '...']);
    expect(hasWinAt(board, { row: 1, col: 1 }, 3)).toBe(true);
  });
});

describe('hasWinAt: no false wins', () => {
  it('does not win with two in a row when three are needed', () => {
    const board = parseBoard(['XX.', '...', '...']);
    expect(hasWinAt(board, { row: 0, col: 1 }, 3)).toBe(false);
  });

  it('does not count the other player marks', () => {
    const board = parseBoard(['XOX', '...', '...']);
    expect(hasWinAt(board, { row: 0, col: 2 }, 3)).toBe(false);
  });

  it('does not wrap from the end of one row to the start of the next', () => {
    // Flat index 2 and 3 are neighbours, but they are not on one line.
    const board = parseBoard(['.XX', 'X..']);
    expect(hasWinAt(board, { row: 1, col: 0 }, 3)).toBe(false);
  });

  it('returns false when the last cell is empty', () => {
    const board = parseBoard(['XXX', '...', '...']);
    expect(hasWinAt(board, { row: 1, col: 0 }, 3)).toBe(false);
  });
});

describe('hasWinAt: win lengths and board sizes', () => {
  it('needs four in a row when the win length is four', () => {
    const board = parseBoard(['XXX..', '.....', '.....', '.....', '.....']);
    expect(hasWinAt(board, { row: 0, col: 2 }, 4)).toBe(false);
  });

  it('wins with four in a row when the win length is four', () => {
    const board = parseBoard(['XXXX.', '.....', '.....', '.....', '.....']);
    expect(hasWinAt(board, { row: 0, col: 3 }, 4)).toBe(true);
  });

  it('counts a longer line as a win', () => {
    const board = parseBoard(['XXXX']);
    expect(hasWinAt(board, { row: 0, col: 3 }, 3)).toBe(true);
  });

  it('works on a 4 by 8 board', () => {
    const board = parseBoard(['........', '.....XXX', '........', '........']);
    expect(hasWinAt(board, { row: 1, col: 7 }, 3)).toBe(true);
  });

  it('works on an empty 5 by 5 board with no win yet', () => {
    const board = createBoard(5, 5);
    board[2][2] = 'X';
    expect(hasWinAt(board, { row: 2, col: 2 }, 3)).toBe(false);
  });
});

describe('draws', () => {
  it('a full board with no line is a draw', () => {
    const board = parseBoard(['XOX', 'XOO', 'OXX']);
    expect(isBoardFull(board)).toBe(true);
    for (let row = 0; row < board.length; row += 1) {
      for (let col = 0; col < board[0].length; col += 1) {
        expect(hasWinAt(board, { row, col }, 3)).toBe(false);
      }
    }
  });

  it('a board with an empty cell is not full', () => {
    const board = parseBoard(['XOX', 'XO.', 'OXX']);
    expect(isBoardFull(board)).toBe(false);
  });
});

describe('hasWinAt matches a brute-force check on random boards', () => {
  const cases: [rows: number, cols: number, winLength: number][] = [
    [3, 3, 3],
    [4, 8, 3],
    [4, 8, 4],
    [5, 5, 4],
  ];

  it.each(cases)('%i by %i with win length %i', (rows, cols, winLength) => {
    const random = seededRandom(rows * 100 + cols * 10 + winLength);
    for (let game = 0; game < 200; game += 1) {
      const board = createBoard(rows, cols);
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const roll = random();
          board[row][col] = roll < 0.4 ? 'X' : roll < 0.8 ? 'O' : null;
        }
      }
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const pos = { row, col };
          expect(hasWinAt(board, pos, winLength)).toBe(bruteForceWinThrough(board, pos, winLength));
        }
      }
    }
  });
});
