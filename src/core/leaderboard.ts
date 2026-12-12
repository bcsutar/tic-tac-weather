import type { Opponent } from './score.ts';

/** One saved score. `board` is a label such as "4×4"; `line` is the win length. */
export interface LeaderboardEntry {
  id: string;
  name: string;
  board: string;
  line: number;
  score: number;
  opponent: Opponent;
  isNew: boolean;
}

const DIFFICULTY_NAME: Record<Exclude<Opponent, 'human' | 'local'>, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

/** The tag shown on a Top 10 entry: who the game was against. */
export function opponentLabel(opponent: Opponent): string {
  if (opponent === 'human') return 'Online';
  if (opponent === 'local') return 'Couch co-op';
  return `CPU · ${DIFFICULTY_NAME[opponent]}`;
}

export const TOP_COUNT = 10;

/** Highest score first. Entries with the same score keep their original order. */
export function rankEntries(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => b.score - a.score).slice(0, TOP_COUNT);
}
