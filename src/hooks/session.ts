import { createContext, useContext } from 'react';
import type { Difficulty } from '../core/computer';
import type { GameSettings } from '../core/settings';
import type { Mark } from '../core/types';

export type GameMode = 'same-screen' | 'computer' | 'online';

/** The room this player is in. The mark is the player's own. */
export interface OnlineRoom {
  code: string;
  mark: Mark;
}

/** What the player has picked so far, while going through the setup screens. */
export interface Draft {
  mode: GameMode | null;
  /** The online room, once it exists (the host creates it, the friend joins it). */
  room: OnlineRoom | null;
  names: Record<Mark, string>;
  difficulty: Difficulty;
  settings: GameSettings;
}

/** A complete set of choices. Created when the game starts. */
export interface Session {
  mode: GameMode;
  names: Record<Mark, string>;
  /** Only used in computer mode. Online games set it to 'medium' and do not use it. */
  difficulty: Difficulty;
  settings: GameSettings;
  room: OnlineRoom | null;
}

export interface SessionValue {
  draft: Draft;
  updateDraft: (patch: Partial<Draft>) => void;
  session: Session | null;
  /** Turns the draft into a session. Returns false if the draft is not complete. */
  startGame: () => boolean;
  /** Starts an online game in a room that already exists on the server. */
  startOnline: (room: OnlineRoom, settings: GameSettings, names: Record<Mark, string>) => void;
}

export const SessionContext = createContext<SessionValue | null>(null);

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (value === null) {
    throw new Error('useSession must be used inside SessionProvider');
  }
  return value;
}
