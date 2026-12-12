import { SEARCH_MAX_SIZE } from './computer.ts';
/** 'local' is two people on one screen: it pays less, because one person can farm it alone. */
export type Opponent = 'local' | 'easy' | 'medium' | 'hard';

const OPPONENT_FACTOR: Record<Opponent, number> = {
  local: 1,
  easy: 0.6,
  medium: 1,
  hard: 1,
};

/**
 * Hard looks two moves ahead on boards from 4×4 to SEARCH_MAX_SIZE, so beating it there pays ×1.5.
 * On 3×3 it cannot be beaten, and above SEARCH_MAX_SIZE it plays like medium: both pay ×1.
 */
function opponentFactor(opponent: Opponent, rows: number, cols: number): number {
  if (opponent !== 'hard') return OPPONENT_FACTOR[opponent];
  const size = Math.max(rows, cols);
  return size > 3 && size <= SEARCH_MAX_SIZE ? 1.5 : 1;
}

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
  const opponent = opponentFactor(input.opponent, input.rows, input.cols);
  const total = Math.round(100 * grid * line * speed * streak * opponent);
  return { grid, line, speed, streak, opponent, total };
}

export function calculateScore(input: ScoreInput): number {
  return scoreBreakdown(input).total;
}
