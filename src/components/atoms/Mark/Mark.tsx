/* Custom: an 8×8 pixel sprite drawn as an SVG path with crisp edges. No library. */
import type { Mark as MarkType } from '../../../core/types';
import styles from './Mark.module.css';

export interface MarkProps {
  mark: MarkType;
  /** Width and height in pixels. */
  size?: number;
  label?: string;
}

const SPRITES: Record<MarkType, string> = {
  X: 'M0 0h2v1H0zM6 0h2v1H6zM0 1h3v1H0zM5 1h3v1H5zM1 2h6v1H1zM2 3h4v2H2zM1 5h6v1H1zM0 6h3v1H0zM5 6h3v1H5zM0 7h2v1H0zM6 7h2v1H6z',
  O: 'M2 0h4v1H2zM1 1h6v1H1zM0 2h3v1H0zM5 2h3v1H5zM0 3h2v2H0zM6 3h2v2H6zM0 5h3v1H0zM5 5h3v1H5zM1 6h6v1H1zM2 7h4v1H2z',
};

export function Mark({ mark, size = 32, label }: MarkProps) {
  return (
    <svg
      role="img"
      aria-label={label ?? mark}
      viewBox="0 0 8 8"
      width={size}
      height={size}
      className={mark === 'X' ? styles.x : styles.o}
      shapeRendering="crispEdges"
    >
      <path d={SPRITES[mark]} />
    </svg>
  );
}
