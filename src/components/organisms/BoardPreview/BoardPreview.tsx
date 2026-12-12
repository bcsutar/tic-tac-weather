/* Custom: a small picture of the chosen board. The first row of the win length is highlighted. */
import type { CSSProperties } from 'react';
import styles from './BoardPreview.module.css';

export interface BoardPreviewProps {
  rows: number;
  cols: number;
  winLength: number;
}

export function BoardPreview({ rows, cols, winLength }: BoardPreviewProps) {
  const middle = Math.floor(rows / 2);
  const cells = Array.from({ length: rows * cols }, (_, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    return row === middle && col < winLength;
  });
  const style = { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } as CSSProperties;

  return (
    <div className={styles.frame}>
      <div className={styles.grid} style={style}>
        {cells.map((highlight, index) => (
          <span key={index} className={highlight ? styles.line : styles.cell} />
        ))}
      </div>
    </div>
  );
}
