import { useEffect, useState } from 'react';
import { fetchRoom, pingRoom, subscribeToRoom } from '../services/rooms';
import type { RoomRecord } from '../services/rooms';

const PING_MS = 20_000;

/**
 * Watches a room while the players wait in it: who has joined, and whether the game has started.
 * Keeps the room alive with pings, so it does not expire while people are looking at it.
 */
export function useWaitingRoom(code: string | null): RoomRecord | null {
  const [room, setRoom] = useState<RoomRecord | null>(null);

  useEffect(() => {
    if (code === null) return;
    let active = true;
    const load = () => {
      fetchRoom(code).then(
        (next) => {
          if (active) setRoom(next);
        },
        () => undefined,
      );
    };
    const send = () => {
      void pingRoom(code).catch(() => undefined);
    };
    load();
    send();
    const stop = subscribeToRoom(code, load);
    const id = window.setInterval(send, PING_MS);
    return () => {
      active = false;
      stop();
      window.clearInterval(id);
    };
  }, [code]);

  return code === null ? null : room;
}
