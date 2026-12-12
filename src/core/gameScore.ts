import { countMovesBy, otherMark } from './game.ts';
import type { GameState } from './game.ts';
import { scoreBreakdown } from './score.ts';
import type { Opponent, ScoreBreakdown } from './score.ts';
import type { Mark } from './types.ts';

/**
 * Score for a finished game, or null if it does not count.
 * A win by the computer never counts. A human win counts, with the opponent factor.
 * `humanMark` is the human player's mark; the computer, if any, has the other mark.
 * `consecutiveWins` counts this win and the wins before it in a row (the streak factor).
 */
export function scoreGame(
  state: GameState,
  opponent: Opponent,
  humanMark: Mark = 'X',
  consecutiveWins = 1,
): ScoreBreakdown | null {
  const winner = state.winner;
  if (winner === null) return null;

  const computerMark = otherMark(humanMark);
  // Only a game against the computer has a computer to lose to.
  if (opponent !== 'human' && opponent !== 'local' && winner === computerMark) return null;

  return scoreBreakdown({
    rows: state.settings.rows,
    cols: state.settings.cols,
    winLength: state.settings.winLength,
    winnerMoves: countMovesBy(state, winner),
    consecutiveWins,
    opponent,
  });
}
