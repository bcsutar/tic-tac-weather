/* Custom: the row of small facts under the game board (board size, win length, weather, opponent). */
import styles from './InfoPanel.module.css';

export interface InfoItem {
  label: string;
  value: string;
}

export interface InfoPanelProps {
  items: InfoItem[];
}

export function InfoPanel({ items }: InfoPanelProps) {
  return (
    <dl className={styles.panel}>
      {items.map((item) => (
        <div key={item.label} className={styles.item}>
          <dt className={styles.label}>{item.label}</dt>
          <dd className={styles.value}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
