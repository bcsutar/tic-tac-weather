import { useEffect, useState } from 'react';
import type { LeaderboardEntry } from '../core/leaderboard';
import { fetchTopScores } from '../services/leaderboard';
import { supabase } from '../services/supabase';

export interface UseLeaderboard {
  entries: LeaderboardEntry[];
  loading: boolean;
  /** True once the Leaderboard has been read from Supabase. */
  connected: boolean;
  error: string | null;
}

/** Reads the Leaderboard once when the page opens. Only hooks call services, as CLAUDE.md says. */
export function useLeaderboard(): UseLeaderboard {
  const [state, setState] = useState<UseLeaderboard>({
    entries: [],
    loading: supabase !== null,
    connected: false,
    error: null,
  });

  useEffect(() => {
    if (supabase === null) return;
    let cancelled = false;
    fetchTopScores().then(
      (entries) => {
        if (!cancelled) setState({ entries, loading: false, connected: true, error: null });
      },
      (error: unknown) => {
        if (!cancelled) {
          setState({
            entries: [],
            loading: false,
            connected: false,
            error: error instanceof Error ? error.message : 'Could not load the Leaderboard',
          });
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
