/* Custom: the top three, with the 1st place in the middle and taller. Empty slots show a dash. */
import { opponentLabel } from '../../../core/leaderboard';
import type { LeaderboardEntry } from '../../../core/leaderboard';
import styles from './Podium.module.css';

export interface PodiumProps {
  /** Up to three entries, best first. */
  entries: LeaderboardEntry[];
}

const SLOTS = [
  { rank: 1, tone: 'gold', height: 170 },
  { rank: 2, tone: 'silver', height: 124 },
  { rank: 3, tone: 'bronze', height: 96 },
] as const;

export function Podium({ entries }: PodiumProps) {
  // Display order: 2nd, 1st, 3rd, so the winner sits in the middle.
  const order = [1, 0, 2];
  return (
    <div className={styles.podium}>
      {order.map((slotIndex) => {
        const slot = SLOTS[slotIndex];
        const entry = entries[slotIndex];
        return (
          <div key={slot.rank} className={styles.column}>
            <div className={`${styles.medal} ${styles[slot.tone]}`}>{slot.rank}</div>
            <div className={styles.name}>{entry ? entry.name : '—'}</div>
            <div className={styles.block} style={{ height: slot.height }}>
              <div className={styles.score}>{entry ? entry.score : '—'}</div>
              {entry && (
                <>
                  <div className={styles.detail}>{`${entry.board} · ${entry.line} in a row`}</div>
                  <span className={styles.tag}>{opponentLabel(entry.opponent)}</span>
                </>
              )}
              {entry?.isNew && <span className={styles.new}>NEW</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
