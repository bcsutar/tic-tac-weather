import { useEffect, useReducer } from 'react';
import { chooseComputerMove } from '../core/computer';
import { createGame, isFinished, playMove, restartGame } from '../core/game';
import type { GameState } from '../core/game';
import { scoreGame } from '../core/gameScore';
import type { Opponent } from '../core/score';
import type { GameSettings } from '../core/settings';
import type { Mark, Position } from '../core/types';
import type { Session } from './session';

/** How long the computer "thinks", so its move does not appear instantly. */
export const COMPUTER_THINK_MS = 600;

export interface Tally {
  wins: Record<Mark, number>;
  points: Record<Mark, number>;
}

interface Match {
  game: GameState;
  tally: Tally;
}

type Action = { type: 'play'; pos: Position; opponent: Opponent } | { type: 'restart' };

function reducer(match: Match, action: Action): Match {
  switch (action.type) {
    case 'play': {
      const result = playMove(match.game, action.pos);
      if (!result.ok) return match;
      const next = result.state;
      if (!isFinished(next) || next.winner === null) {
        return { ...match, game: next };
      }
      const winner = next.winner;
      const scored = scoreGame(next, action.opponent)?.total ?? 0;
      return {
        game: next,
        tally: {
          wins: { ...match.tally.wins, [winner]: match.tally.wins[winner] + 1 },
          points: { ...match.tally.points, [winner]: match.tally.points[winner] + scored },
        },
      };
    }
    case 'restart':
      return { ...match, game: restartGame(match.game) };
  }
}

export interface UseGame {
  state: GameState;
  tally: Tally;
  /** Set when the computer plays; null for a game of two people. */
  computerMark: Mark | null;
  isComputerTurn: boolean;
  play: (pos: Position) => void;
  restart: () => void;
}

/**
 * Holds the state of one session: the current round plus the wins and points so far.
 * The human is always X. In computer mode the computer is O and plays after a short delay.
 * The rules themselves live in src/core.
 */
export function useGame(session: Session): UseGame {
  const [match, dispatch] = useReducer(
    reducer,
    session.settings,
    (settings: GameSettings): Match => ({
      game: createGame(settings),
      tally: { wins: { X: 0, O: 0 }, points: { X: 0, O: 0 } },
    }),
  );

  const { game: state, tally } = match;
  const computerMark: Mark | null = session.mode === 'computer' ? 'O' : null;
  const isComputerTurn = computerMark !== null && !isFinished(state) && state.turn === computerMark;
  const opponent: Opponent = session.mode === 'computer' ? session.difficulty : 'local';

  useEffect(() => {
    if (computerMark === null || !isComputerTurn) return;
    const timer = window.setTimeout(() => {
      const move = chooseComputerMove(
        session.difficulty,
        state.board,
        computerMark,
        session.settings.winLength,
      );
      dispatch({ type: 'play', pos: move, opponent });
    }, COMPUTER_THINK_MS);
    return () => window.clearTimeout(timer);
  }, [
    computerMark,
    isComputerTurn,
    state.board,
    session.difficulty,
    session.settings.winLength,
    opponent,
  ]);

  return {
    state,
    tally,
    computerMark,
    isComputerTurn,
    play: (pos) => dispatch({ type: 'play', pos, opponent }),
    restart: () => dispatch({ type: 'restart' }),
  };
}
