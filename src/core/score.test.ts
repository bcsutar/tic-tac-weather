import { describe, expect, it } from 'vitest';
import { calculateScore, scoreBreakdown } from './score.ts';

const base = {
  rows: 3,
  cols: 3,
  winLength: 3,
  winnerMoves: 3,
  consecutiveWins: 1,
  opponent: 'hard' as const,
};

describe('calculateScore', () => {
  it('gives 150 for a three-move win on 3×3 against hard (100 × 1.5 speed)', () => {
    expect(calculateScore(base)).toBe(150);
  });

  it('gives 150 for the same win on one screen (couch co-op ×1)', () => {
    expect(calculateScore({ ...base, opponent: 'local' })).toBe(150);
  });

  it('gives 90 for the same win against the easy computer (×0.6)', () => {
    expect(calculateScore({ ...base, opponent: 'easy' })).toBe(90);
  });

  it('gives a bigger board a bigger score', () => {
    // 4×4, win length 3, a 4-move win against hard: grid 1.33, speed 1.4, opponent 1 -> 187
    expect(calculateScore({ ...base, rows: 4, cols: 4, winnerMoves: 4 })).toBe(187);
  });

  it('lowers the score for slow wins, but not below the floor', () => {
    // 12 moves on 3×3: speed is clamped to 0.7, so 100 × 0.7 × 1 (hard) -> 70
    expect(calculateScore({ ...base, winnerMoves: 12 })).toBe(70);
  });

  it('raises the score for a streak, up to a cap of 2×', () => {
    expect(calculateScore({ ...base, consecutiveWins: 3 })).toBe(225); // 150 × 1.5 streak
    expect(calculateScore({ ...base, consecutiveWins: 10 })).toBe(300); // streak capped at 2
  });
});

describe('scoreBreakdown', () => {
  it('returns each factor so the result screen can show the working', () => {
    const b = scoreBreakdown(base);
    expect(b).toEqual({
      grid: 1,
      line: 1,
      speed: 1.5,
      streak: 1,
      opponent: 1,
      total: 150,
    });
  });
});

describe('grid cap', () => {
  it('does not pay more than ×2 for the grid, however big the board', () => {
    // 20×20 would be sqrt(400/9) = 6.67 without the cap; with it, grid is 2.
    const b = scoreBreakdown({ ...base, rows: 20, cols: 20 });
    expect(b.grid).toBe(2);
    expect(b.total).toBe(300); // 100 × 2 × 1.5 (quick win) × 1 (hard)
  });
});

describe('hard computer factor', () => {
  it('pays ×1 for hard on 3×3', () => {
    expect(scoreBreakdown(base).opponent).toBe(1);
  });

  it('pays ×1 for hard on a bigger board too', () => {
    expect(scoreBreakdown({ ...base, rows: 4, cols: 4 }).opponent).toBe(1);
  });
});
