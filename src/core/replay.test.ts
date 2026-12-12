import { describe, expect, it } from 'vitest';
import { replayGame } from './replay.ts';
import type { Position } from './types.ts';

const settings = { rows: 3, cols: 3, winLength: 3 };

describe('replayGame', () => {
  it('accepts a finished game and reports the winner', () => {
    // X takes the top row.
    const moves: Position[] = [
      { row: 0, col: 0 },
      { row: 1, col: 0 },
      { row: 0, col: 1 },
      { row: 1, col: 1 },
      { row: 0, col: 2 },
    ];
    const result = replayGame(settings, 'X', moves);
    expect(result.ok && result.state.winner).toBe('X');
  });

  it('rejects an empty list of moves', () => {
    expect(replayGame(settings, 'X', [])).toEqual({ ok: false, reason: 'no-moves' });
  });

  it('rejects a move on an occupied cell', () => {
    const moves: Position[] = [
      { row: 0, col: 0 },
      { row: 0, col: 0 },
    ];
    expect(replayGame(settings, 'X', moves)).toEqual({ ok: false, reason: 'illegal-move' });
  });

  it('rejects a game that is still running', () => {
    expect(replayGame(settings, 'X', [{ row: 0, col: 0 }])).toEqual({
      ok: false,
      reason: 'not-finished',
    });
  });

  it('rejects moves after the game has already ended', () => {
    const moves: Position[] = [
      { row: 0, col: 0 },
      { row: 1, col: 0 },
      { row: 0, col: 1 },
      { row: 1, col: 1 },
      { row: 0, col: 2 },
      { row: 2, col: 2 },
    ];
    expect(replayGame(settings, 'X', moves)).toEqual({ ok: false, reason: 'moves-after-end' });
  });
});
