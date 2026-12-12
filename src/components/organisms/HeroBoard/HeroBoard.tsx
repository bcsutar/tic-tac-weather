/* Custom: the decorative board on the title screen. Not a game; it only shows the look. */
import { Mark } from '../../atoms/Mark';
import type { Mark as MarkType } from '../../../core/types';
import styles from './HeroBoard.module.css';

const PATTERN: (MarkType | null)[] = ['X', 'O', 'X', null, 'X', 'O', 'O', null, 'X'];

export function HeroBoard() {
  return (
    <div className={styles.frame}>
      <div className={styles.grid}>
        {PATTERN.map((mark, index) => (
          <div key={index} className={index % 4 === 0 ? styles.accent : styles.tile}>
            {mark && (
              <div
                className={styles.pop}
                style={{ animationDelay: `${(0.2 + index * 0.12).toFixed(2)}s` }}
              >
                <Mark mark={mark} size={60} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
