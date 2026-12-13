/* Reads the Leaderboard from the public view `top_scores` (see supabase/migrations). */
import type { LeaderboardEntry } from '../core/leaderboard';
import type { Opponent } from '../core/score';
import { supabase } from './supabase';

/** One row of the `top_scores` view, as the database returns it. */
export interface TopScoreRow {
  player_name: string;
  rows: number;
  cols: number;
  win_length: number;
  opponent: Opponent;
  score: number;
  created_at: string;
}

/** Turns database rows into the entries the UI shows. The view is already ranked. */
export function toLeaderboardEntries(rows: TopScoreRow[]): LeaderboardEntry[] {
  return rows.map((row, index) => ({
    id: `${row.created_at}-${index}`,
    name: row.player_name,
    board: `${row.rows}×${row.cols}`,
    line: row.win_length,
    score: row.score,
    opponent: row.opponent,
    isNew: false,
  }));
}

export async function fetchTopScores(): Promise<LeaderboardEntry[]> {
  if (supabase === null) throw new Error('Supabase is not configured');
  const { data, error } = await supabase
    .from('top_scores')
    .select('player_name, rows, cols, win_length, opponent, score, created_at')
    .order('score', { ascending: false });
  if (error) throw new Error(error.message);
  return toLeaderboardEntries((data ?? []) as TopScoreRow[]);
}
