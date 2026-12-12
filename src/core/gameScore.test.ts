import { describe, expect, it } from 'vitest';
import { createGame, playMove } from './game.ts';
import type { GameState } from './game.ts';
import { scoreGame } from './gameScore.ts';
import type { Position } from './types.ts';

const settings = { rows: 3, cols: 3, winLength: 3 };

function playAll(moves: Position[]): GameState {
  return moves.reduce((state, pos) => {
    const result = playMove(state, pos);
    if (!result.ok) throw new Error(result.reason);
    return result.state;
  }, createGame(settings));
}

// X wins the top row in three moves. O plays the middle row.
const xWinsTopRow = playAll([
  { row: 0, col: 0 },
  { row: 1, col: 0 },
  { row: 0, col: 1 },
  { row: 1, col: 1 },
  { row: 0, col: 2 },
]);

describe('scoreGame', () => {
  it('returns null while the game is still running', () => {
    expect(scoreGame(createGame(settings), 'human')).toBeNull();
  });

  it('scores a human win against a person as 225 on 3×3', () => {
    expect(scoreGame(xWinsTopRow, 'human')?.total).toBe(225);
  });

  it('scores a human win against the hard computer as 225', () => {
    expect(scoreGame(xWinsTopRow, 'hard')?.total).toBe(225);
  });

  it('does not score a win by the computer', () => {
    // O wins: X plays the corners and O gets the middle row.
    const oWins = playAll([
      { row: 0, col: 0 },
      { row: 1, col: 0 },
      { row: 0, col: 2 },
      { row: 1, col: 1 },
      { row: 2, col: 2 },
      { row: 1, col: 2 },
    ]);
    expect(oWins.winner).toBe('O');
    expect(scoreGame(oWins, 'hard')).toBeNull();
  });
});

describe('scoreGame streak', () => {
  it('raises the score for a streak of wins', () => {
    // Streak 3 gives ×1.5: 225 × 1.5 = 337.5, rounded to 338.
    expect(scoreGame(xWinsTopRow, 'human', 'X', 3)?.total).toBe(338);
  });
});
