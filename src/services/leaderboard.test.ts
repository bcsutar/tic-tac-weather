import { describe, expect, it } from 'vitest';
import { toLeaderboardEntries } from './leaderboard';

describe('toLeaderboardEntries', () => {
  it('maps a database row to what the Leaderboard shows', () => {
    const [entry] = toLeaderboardEntries([
      {
        player_name: 'Ada',
        rows: 4,
        cols: 4,
        win_length: 4,
        opponent: 'hard',
        score: 187,
        created_at: '2026-12-12T10:00:00Z',
      },
    ]);
    expect(entry).toEqual({
      id: '2026-12-12T10:00:00Z-0',
      name: 'Ada',
      board: '4×4',
      line: 4,
      score: 187,
      opponent: 'hard',
      isNew: false,
    });
  });

  it('gives an empty list when there are no rows', () => {
    expect(toLeaderboardEntries([])).toEqual([]);
  });
});
