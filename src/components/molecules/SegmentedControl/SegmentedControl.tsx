/* Base UI: Toggle Group + Toggle. Gives one pressed option at a time, with arrow-key navigation. */
import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import styles from './SegmentedControl.module.css';

export interface SegmentedOption {
  value: string;
  label: string;
}

export interface SegmentedControlProps {
  label: string;
  options: SegmentedOption[];
  value: string;
  onValueChange: (value: string) => void;
}

export function SegmentedControl({ label, options, value, onValueChange }: SegmentedControlProps) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      className={styles.group}
      onValueChange={(pressed) => {
        const next = pressed[0];
        if (next !== undefined && next !== value) onValueChange(next);
      }}
    >
      {options.map((option) => (
        <Toggle key={option.value} value={option.value} className={styles.option}>
          {option.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
