/* Custom: ranks 4 to 10 in a real table. The index bar is drawn relative to the best score. */
import { opponentLabel } from '../../../core/leaderboard';
import type { LeaderboardEntry } from '../../../core/leaderboard';
import styles from './LeaderboardTable.module.css';

export interface LeaderboardTableProps {
  /** Entries from rank 4 on, best first. */
  entries: LeaderboardEntry[];
  /** Rank of the first entry in this table. */
  firstRank: number;
  /** The best score overall, used to scale the bars. */
  bestScore: number;
}

export function LeaderboardTable({ entries, firstRank, bestScore }: LeaderboardTableProps) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <caption className={styles.caption}>Places {firstRank} to 10</caption>
        <thead>
          <tr>
            <th scope="col">Rank</th>
            <th scope="col">Player</th>
            <th scope="col">Board</th>
            <th scope="col">Line</th>
            <th scope="col">Played</th>
            <th scope="col">Index</th>
          </tr>
        </thead>
        <tbody>
          {entries.length === 0 && (
            <tr>
              <td colSpan={6} className={styles.empty}>
                No scores yet.
              </td>
            </tr>
          )}
          {entries.map((entry, index) => (
            <tr key={entry.id} className={entry.isNew ? styles.isNew : undefined}>
              <td className={styles.rank}>{firstRank + index}</td>
              <th scope="row">
                {entry.name}
                {entry.isNew && <span className={styles.new}>NEW</span>}
              </th>
              <td>{entry.board}</td>
              <td>{entry.line}</td>
              <td>
                <span className={styles.tag}>{opponentLabel(entry.opponent)}</span>
              </td>
              <td>
                <span className={styles.indexCell}>
                  <span className={styles.barTrack}>
                    <span
                      className={styles.bar}
                      style={{ width: `${bestScore > 0 ? (entry.score / bestScore) * 100 : 0}%` }}
                    />
                  </span>
                  <b>{entry.score}</b>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
