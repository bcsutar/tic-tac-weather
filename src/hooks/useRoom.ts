/* The only place the room pages talk to the room services. Pages call these actions and show
   the result; they never import services themselves (CLAUDE.md layer rules). */
import { createRoom, fetchRoom, joinRoom, setBoard } from '../services/rooms';
import type { JoinedRoom } from '../services/rooms';

export interface UseRoom {
  /** Starts a room as the host. The host gets the code to share. */
  createRoom: (playerName: string) => Promise<JoinedRoom>;
  /** Joins a friend's room, then reads it back to be sure the server lets us in. */
  joinRoom: (code: string, playerName: string) => Promise<JoinedRoom>;
  /** The host sends the board; the server then starts the game. */
  setBoard: (code: string, rows: number, cols: number, winLength: number) => Promise<void>;
}

export function useRoom(): UseRoom {
  return {
    createRoom,
    joinRoom: async (code, playerName) => {
      const joined = await joinRoom(code, playerName);
      const details = await fetchRoom(joined.code);
      if (details === null) throw new Error('The room could not be opened');
      return joined;
    },
    setBoard,
  };
}
