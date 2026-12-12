/* Base UI: Field. It connects the label, the input and the error message for accessibility. */
import { Field } from '@base-ui/react/field';
import styles from './TextField.module.css';

export interface TextFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  maxLength?: number;
  onValueChange: (value: string) => void;
}

export function TextField({ label, value, placeholder, maxLength, onValueChange }: TextFieldProps) {
  return (
    <Field.Root className={styles.field}>
      <Field.Label className={styles.label}>{label}</Field.Label>
      <Field.Control
        className={styles.input}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(event) => onValueChange(event.target.value)}
      />
    </Field.Root>
  );
}
