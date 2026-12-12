/* Custom: the score and each factor, so a player can see how it was made. */
import type { ScoreBreakdown as Breakdown } from '../../../core/score';
import styles from './ScoreBreakdown.module.css';

export interface ScoreBreakdownProps {
  breakdown: Breakdown;
}

export function ScoreBreakdown({ breakdown }: ScoreBreakdownProps) {
  const rows: [string, number][] = [
    ['Grid', breakdown.grid],
    ['Line', breakdown.line],
    ['Speed', breakdown.speed],
    ['Streak', breakdown.streak],
    ['Opponent', breakdown.opponent],
  ];
  return (
    <div className={styles.wrapper}>
      <p className={styles.total}>
        Score <strong>{breakdown.total}</strong>
      </p>
      <dl className={styles.list}>
        {rows.map(([name, value]) => (
          <div key={name} className={styles.row}>
            <dt>{name}</dt>
            <dd>×{value.toFixed(2)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
