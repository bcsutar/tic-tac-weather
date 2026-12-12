/* Base UI: Number Field. It handles keyboard input, min/max and the +/- buttons. We only style it. */
import { useId } from 'react';
import { NumberField } from '@base-ui/react/number-field';
import styles from './Stepper.module.css';

export interface StepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onValueChange: (value: number) => void;
}

export function Stepper({ label, value, min, max, onValueChange }: StepperProps) {
  const id = useId();
  return (
    <NumberField.Root
      id={id}
      value={value}
      min={min}
      max={max}
      step={1}
      className={styles.root}
      // Commits on blur, Enter or the +/- buttons, so typing 13 is not applied digit by digit.
      onValueCommitted={(next) => {
        if (next !== null) onValueChange(next);
      }}
    >
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <NumberField.Group className={styles.group}>
        <NumberField.Decrement className={styles.step} aria-label={`Decrease ${label}`}>
          −
        </NumberField.Decrement>
        <NumberField.Input className={styles.input} />
        <NumberField.Increment className={styles.step} aria-label={`Increase ${label}`}>
          +
        </NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  );
}
