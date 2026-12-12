/* Custom: a quick-pick tile with a miniature of the board and its name. */
import styles from './PresetButton.module.css';

export interface PresetButtonProps {
  rows: number;
  cols: number;
  selected: boolean;
  onSelect: () => void;
}

export function PresetButton({ rows, cols, selected, onSelect }: PresetButtonProps) {
  const cells = Array.from({ length: rows * cols }, (_, index) => index);
  return (
    <button
      type="button"
      className={`${styles.preset} ${selected ? styles.selected : ''}`}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span
        className={styles.mini}
        aria-hidden="true"
        style={{
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }}
      >
        {cells.map((cell) => (
          <span key={cell} className={styles.miniCell} />
        ))}
      </span>
      <span className={styles.label}>
        {rows}×{cols}
      </span>
    </button>
  );
}
