/* Custom: the setup steps as chips with numbered squares. The current step is white. */
import styles from './StepIndicator.module.css';

export interface StepIndicatorProps {
  steps: string[];
  /** Index of the current step, starting at 0. */
  current: number;
}

export function StepIndicator({ steps, current }: StepIndicatorProps) {
  return (
    <ol className={styles.list} aria-label="Setup progress">
      {steps.map((step, index) => {
        const reached = index <= current;
        const isCurrent = index === current;
        return (
          <li
            key={step}
            aria-current={isCurrent ? 'step' : undefined}
            className={isCurrent ? styles.current : styles.step}
          >
            <span className={reached ? styles.dotOn : styles.dotOff}>{index + 1}</span>
            {step}
          </li>
        );
      })}
    </ol>
  );
}
