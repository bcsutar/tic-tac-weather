import { describe, expect, it } from 'vitest';
import { createGame, countMovesBy, playMove, restartGame } from './game.ts';
import type { GameState } from './game.ts';
import type { Position } from './types.ts';

const settings = { rows: 3, cols: 3, winLength: 3 };

/** Plays a list of moves in order. Fails the test if any move is illegal. */
function playAll(state: GameState, moves: Position[]): GameState {
  return moves.reduce((current, pos) => {
    const result = playMove(current, pos);
    if (!result.ok) throw new Error(`illegal move ${JSON.stringify(pos)}: ${result.reason}`);
    return result.state;
  }, state);
}

describe('createGame', () => {
  it('starts with an empty board and X to move', () => {
    const state = createGame(settings);
    expect(state.board).toHaveLength(3);
    expect(state.board.flat().every((cell) => cell === null)).toBe(true);
    expect(state.turn).toBe('X');
    expect(state.winner).toBeNull();
    expect(state.isDraw).toBe(false);
  });
});

describe('playMove', () => {
  it('places the current mark and passes the turn', () => {
    const result = playMove(createGame(settings), { row: 1, col: 1 });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.board[1][1]).toBe('X');
    expect(result.state.turn).toBe('O');
  });

  it('does not change the old state', () => {
    const before = createGame(settings);
    playMove(before, { row: 0, col: 0 });
    expect(before.board[0][0]).toBeNull();
    expect(before.moves).toHaveLength(0);
  });

  it('rejects a cell that is already taken', () => {
    const state = playAll(createGame(settings), [{ row: 0, col: 0 }]);
    expect(playMove(state, { row: 0, col: 0 })).toEqual({ ok: false, reason: 'occupied' });
  });

  it('rejects a cell outside the board', () => {
    expect(playMove(createGame(settings), { row: 3, col: 0 })).toEqual({
      ok: false,
      reason: 'out-of-bounds',
    });
    expect(playMove(createGame(settings), { row: -1, col: 0 })).toEqual({
      ok: false,
      reason: 'out-of-bounds',
    });
  });

  it('declares X the winner after X makes three in a row', () => {
    // X: top row. O: middle row, so O never wins first.
    const state = playAll(createGame(settings), [
      { row: 0, col: 0 },
      { row: 1, col: 0 },
      { row: 0, col: 1 },
      { row: 1, col: 1 },
      { row: 0, col: 2 },
    ]);
    expect(state.winner).toBe('X');
    expect(state.isDraw).toBe(false);
  });

  it('refuses moves after the game is over', () => {
    const state = playAll(createGame(settings), [
      { row: 0, col: 0 },
      { row: 1, col: 0 },
      { row: 0, col: 1 },
      { row: 1, col: 1 },
      { row: 0, col: 2 },
    ]);
    expect(playMove(state, { row: 2, col: 2 })).toEqual({ ok: false, reason: 'finished' });
  });

  it('declares a draw when the board fills with no line', () => {
    // Final board:
    // X O X
    // X O O
    // O X X
    const moves: Position[] = [
      { row: 0, col: 0 }, // X
      { row: 0, col: 1 }, // O
      { row: 0, col: 2 }, // X
      { row: 1, col: 1 }, // O
      { row: 1, col: 0 }, // X
      { row: 1, col: 2 }, // O
      { row: 2, col: 1 }, // X
      { row: 2, col: 0 }, // O
      { row: 2, col: 2 }, // X
    ];
    const state = playAll(createGame(settings), moves);
    expect(state.winner).toBeNull();
    expect(state.isDraw).toBe(true);
  });

  it('records the moves in order', () => {
    const state = playAll(createGame(settings), [
      { row: 2, col: 0 },
      { row: 0, col: 2 },
    ]);
    expect(state.moves).toEqual([
      { row: 2, col: 0 },
      { row: 0, col: 2 },
    ]);
  });
});

describe('countMovesBy', () => {
  it('counts each player moves', () => {
    const state = playAll(createGame(settings), [
      { row: 0, col: 0 },
      { row: 1, col: 1 },
      { row: 2, col: 2 },
    ]);
    expect(countMovesBy(state, 'X')).toBe(2);
    expect(countMovesBy(state, 'O')).toBe(1);
  });
});

describe('restartGame', () => {
  it('keeps the settings and clears the board', () => {
    const finished = playAll(createGame(settings), [{ row: 0, col: 0 }]);
    const next = restartGame(finished);
    expect(next.settings).toEqual(settings);
    expect(next.board.flat().every((cell) => cell === null)).toBe(true);
    expect(next.winner).toBeNull();
  });

  it('alternates the starter each round', () => {
    const first = createGame(settings, 'X');
    const second = restartGame(first);
    const third = restartGame(second);
    expect(second.starter).toBe('O');
    expect(second.turn).toBe('O');
    expect(third.starter).toBe('X');
    expect(third.turn).toBe('X');
  });
});
