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
