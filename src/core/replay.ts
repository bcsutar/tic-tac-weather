import { createGame, isFinished, playMove } from './game.ts';
import type { GameState } from './game.ts';
import type { GameSettings } from './settings.ts';
import type { Mark, Position } from './types.ts';

export type ReplayResult =
  | { ok: true; state: GameState }
  | { ok: false; reason: 'no-moves' | 'illegal-move' | 'moves-after-end' | 'not-finished' };

/**
 * Replays a list of moves from the start and checks that they make a legal, finished game.
 * The server uses this: it never trusts a claimed winner or score, only the moves.
 * Every move must be legal, and the game must end exactly on the last move.
 */
export function replayGame(settings: GameSettings, starter: Mark, moves: Position[]): ReplayResult {
  if (moves.length === 0) return { ok: false, reason: 'no-moves' };

  let state = createGame(settings, starter);
  for (let index = 0; index < moves.length; index += 1) {
    if (isFinished(state)) return { ok: false, reason: 'moves-after-end' };
    const result = playMove(state, moves[index]);
    if (!result.ok) return { ok: false, reason: 'illegal-move' };
    state = result.state;
  }

  if (!isFinished(state)) return { ok: false, reason: 'not-finished' };
  return { ok: true, state };
}
