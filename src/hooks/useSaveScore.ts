import { useEffect, useRef, useState } from 'react';
import type { GameState } from '../core/game';
import { submitScore } from '../services/scores';
import type { Session } from './session';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'failed';

/**
 * Saves a finished computer game or same-screen game once. Online games are saved by the room server.
 * The status is derived from the finished game, so starting a new round resets it.
 */
export function useSaveScore(session: Session, state: GameState): SaveStatus {
  const finished = state.winner !== null || state.isDraw;
  const applies = finished && session.mode !== 'online';
  // The outcome is tied to this game's move list, so a new round never shows an old result.
  const [outcome, setOutcome] = useState<{ moves: GameState['moves']; status: SaveStatus } | null>(
    null,
  );

  // The move list this hook has already sent. Strict Mode runs effects twice in development,
  // so the ref stops one finished game from being sent twice.
  const sentMoves = useRef<GameState['moves'] | null>(null);

  useEffect(() => {
    if (!applies) return;
    if (sentMoves.current === state.moves) return;
    sentMoves.current = state.moves;
    const moves = state.moves;
    submitScore({
      rows: session.settings.rows,
      cols: session.settings.cols,
      winLength: session.settings.winLength,
      starter: state.starter,
      difficulty: session.mode === 'same-screen' ? 'local' : session.difficulty,
      playerName: session.names.X,
      opponentName: session.names.O,
      moves,
    }).then(
      () => setOutcome({ moves, status: 'saved' }),
      () => setOutcome({ moves, status: 'failed' }),
    );
    // Runs once per finished game: the move list does not change after the game ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applies, state.moves]);

  if (!applies) return 'idle';
  if (outcome === null || outcome.moves !== state.moves) return 'saving';
  return outcome.status;
}
