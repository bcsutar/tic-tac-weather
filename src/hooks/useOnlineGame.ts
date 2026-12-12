import { useCallback, useEffect, useMemo, useState } from 'react';
import { createGame, playMove as applyMove } from '../core/game';
import type { GameState } from '../core/game';
import type { GameSettings } from '../core/settings';
import type { Mark, Position } from '../core/types';
import {
  claimTimeout,
  fetchMoves,
  fetchRoom,
  pingRoom,
  playMove,
  subscribeToRoom,
} from '../services/rooms';
import type { MoveRecord, RoomRecord } from '../services/rooms';

/** Same as the server: a player who has been away this long loses the game. */
const RECONNECT_MS = 120_000;
const PING_MS = 20_000;
const CLOCK_MS = 5_000;

export interface OnlineGame {
  loading: boolean;
  error: string | null;
  room: RoomRecord | null;
  /** The board and turn, rebuilt from the saved moves. Null until the room has loaded. */
  state: GameState | null;
  mark: Mark;
  opponentJoined: boolean;
  opponentGone: boolean;
  play: (pos: Position) => Promise<void>;
}

/**
 * One online game, seen from one player's browser. The server is the judge: it decides the
 * winner, and this hook shows what the server saved. It keeps the room alive with pings and
 * asks the server to award the win if the other player has been away too long.
 */
export function useOnlineGame(code: string, mark: Mark, settings: GameSettings): OnlineGame {
  const [room, setRoom] = useState<RoomRecord | null>(null);
  const [moves, setMoves] = useState<MoveRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const refresh = useCallback(async () => {
    try {
      const [nextRoom, nextMoves] = await Promise.all([fetchRoom(code), fetchMoves(code)]);
      setRoom(nextRoom);
      setMoves(nextMoves);
      setLoaded(true);
      if (nextRoom === null) setError('This room no longer exists');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load the game');
      setLoaded(true);
    }
  }, [code]);

  // Load the room, then reload whenever it changes.
  useEffect(() => {
    // refresh() only sets state after its network calls finish, never during this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
    return subscribeToRoom(code, () => {
      void refresh();
    });
  }, [code, refresh]);

  // "I am still here", every 20 seconds.
  useEffect(() => {
    const send = () => {
      void pingRoom(code).catch(() => undefined);
    };
    send();
    const id = window.setInterval(send, PING_MS);
    return () => window.clearInterval(id);
  }, [code]);

  // A clock, so "gone for two minutes" is noticed without a new event.
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), CLOCK_MS);
    return () => window.clearInterval(id);
  }, []);

  const opponentJoined = room !== null && room.o_user !== null;
  const opponentSeen = mark === 'X' ? (room?.o_seen ?? null) : (room?.x_seen ?? null);
  const opponentGone =
    room !== null &&
    room.status === 'playing' &&
    opponentJoined &&
    (opponentSeen === null || now - Date.parse(opponentSeen) > RECONNECT_MS);

  // If the other player is gone, ask the server to award this player the win. The server checks.
  useEffect(() => {
    if (!opponentGone) return;
    const ask = () => {
      void claimTimeout(code)
        .then(refresh)
        .catch(() => undefined);
    };
    ask();
    const id = window.setInterval(ask, 15_000);
    return () => window.clearInterval(id);
  }, [opponentGone, code, refresh]);

  // The board, rebuilt from the saved moves. The winner and turn come from the room, which the
  // server keeps up to date.
  const state = useMemo<GameState | null>(() => {
    if (room === null) return null;
    let game = createGame(settings, 'X');
    for (const move of moves) {
      const result = applyMove(game, { row: move.row, col: move.col });
      if (result.ok) game = result.state;
    }
    return { ...game, turn: room.turn, winner: room.winner, isDraw: room.is_draw };
  }, [room, moves, settings]);

  const play = useCallback(
    async (pos: Position) => {
      try {
        await playMove(code, pos);
        setError(null);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'That move was not accepted');
      }
    },
    [code],
  );

  return {
    loading: !loaded,
    error,
    room,
    state,
    mark,
    opponentJoined,
    opponentGone,
    play,
  };
}
