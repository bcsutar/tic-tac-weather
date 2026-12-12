/* Custom: a factor tag. Inline ("Grid ×1.00") on the setup screen, or stacked (label above
   value) in the result popup. */
import styles from './ValueChip.module.css';

export interface ValueChipProps {
  label: string;
  text: string;
  stacked?: boolean;
}

export function ValueChip({ label, text, stacked = false }: ValueChipProps) {
  return (
    <span className={stacked ? styles.stacked : styles.chip}>
      <span className={styles.label}>{label}</span>
      <strong className={styles.value}>{text}</strong>
    </span>
  );
}
