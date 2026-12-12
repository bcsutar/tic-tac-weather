/** 'human' is an online game against a person. 'local' is two people on one screen: it pays less, because
    one person can farm it alone. */
export type Opponent = 'human' | 'local' | 'easy' | 'medium' | 'hard';

const OPPONENT_FACTOR: Record<Opponent, number> = {
  // Online games against a person pay the most, so farming the computer is not worth it.
  human: 1.5,
  local: 1,
  easy: 0.6,
  medium: 1,
  hard: 1.5,
};

/** The grid factor stops growing here. Boards bigger than about 6×6 all pay ×2. */
export const GRID_CAP = 2;

export interface ScoreInput {
  rows: number;
  cols: number;
  winLength: number;
  /** Number of moves the winner made. */
  winnerMoves: number;
  /** Wins in a row by this player, including this game. */
  consecutiveWins: number;
  opponent: Opponent;
}

/** Each factor of the score, so the result screen can show the working. */
export interface ScoreBreakdown {
  grid: number;
  line: number;
  speed: number;
  streak: number;
  opponent: number;
  total: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * score = round(100 × grid × line × speed × streak × opponent)
 *
 * Weather is not a factor on purpose: players cannot control it.
 */
export function scoreBreakdown(input: ScoreInput): ScoreBreakdown {
  // Capped at ×2: a huge board with an easy 3 in a row must not pay more than a real challenge.
  const grid = Math.min(GRID_CAP, Math.sqrt((input.rows * input.cols) / 9));
  const line = input.winLength / 3;
  const speed = clamp(1.5 - 0.1 * (input.winnerMoves - input.winLength), 0.7, 1.5);
  const streak = Math.min(2, 1 + 0.25 * (input.consecutiveWins - 1));
  const opponent = OPPONENT_FACTOR[input.opponent];
  const total = Math.round(100 * grid * line * speed * streak * opponent);
  return { grid, line, speed, streak, opponent, total };
}

export function calculateScore(input: ScoreInput): number {
  return scoreBreakdown(input).total;
}
