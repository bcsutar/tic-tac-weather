/* Custom: one square of the board. A real button, so keyboard and screen readers work.
   Hovering an empty cell shows a faint ghost of the mark that would go there. */
import type { Cell as CellValue, Mark as MarkType } from '../../../core/types';
import { Mark } from '../../atoms/Mark';
import styles from './Cell.module.css';

export interface CellProps {
  value: CellValue;
  /** Human-readable position, for example "row 1, column 2". */
  label: string;
  disabled: boolean;
  /** The mark that would go here, shown as a ghost on hover. */
  ghostMark?: MarkType;
  onSelect: () => void;
}

export function Cell({ value, label, disabled, ghostMark, onSelect }: CellProps) {
  const canGhost = !disabled && value === null && ghostMark !== undefined;
  return (
    <button
      type="button"
      className={styles.cell}
      aria-label={value ? `${label}, ${value}` : `${label}, empty`}
      disabled={disabled || value !== null}
      onClick={onSelect}
    >
      {value && <Mark mark={value} size={40} />}
      {canGhost && (
        <span className={styles.ghost} aria-hidden="true">
          <Mark mark={ghostMark} size={40} />
        </span>
      )}
    </button>
  );
}
