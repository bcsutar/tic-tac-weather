/* Custom: a pixel loader of three blocks that light up in turn. Stops for reduced motion. */
import styles from './Spinner.module.css';

export interface SpinnerProps {
  label: string;
}

export function Spinner({ label }: SpinnerProps) {
  return (
    <span className={styles.spinner} role="status" aria-live="polite">
      <span className={styles.blocks} aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className={styles.label}>{label}</span>
    </span>
  );
}
