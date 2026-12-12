import { describe, expect, it } from 'vitest';
import { opponentLabel, rankEntries, TOP_COUNT } from './leaderboard.ts';
import type { LeaderboardEntry } from './leaderboard.ts';

function entry(id: string, score: number): LeaderboardEntry {
  return { id, name: id, board: '3×3', line: 3, score, opponent: 'local', isNew: false };
}

describe('rankEntries', () => {
  it('sorts the highest score first', () => {
    const ranked = rankEntries([entry('a', 100), entry('b', 300), entry('c', 200)]);
    expect(ranked.map((e) => e.id)).toEqual(['b', 'c', 'a']);
  });

  it('keeps only the top ten', () => {
    const many = Array.from({ length: 15 }, (_, i) => entry(`p${i}`, i * 10));
    const ranked = rankEntries(many);
    expect(ranked).toHaveLength(TOP_COUNT);
    expect(ranked[0].score).toBe(140);
    expect(ranked[9].score).toBe(50);
  });

  it('does not change the list it was given', () => {
    const input = [entry('a', 1), entry('b', 2)];
    rankEntries(input);
    expect(input.map((e) => e.id)).toEqual(['a', 'b']);
  });
});

describe('opponentLabel', () => {
  it('tags couch co-op and the computer levels', () => {
    expect(opponentLabel('local')).toBe('Couch co-op');
    expect(opponentLabel('easy')).toBe('CPU · Easy');
    expect(opponentLabel('hard')).toBe('CPU · Hard');
  });
});
