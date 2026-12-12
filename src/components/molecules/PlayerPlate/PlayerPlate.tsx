/* Custom: a player's card on the game screen: mark tile, name, the score line and a turn arrow.
   Not Base UI Avatar: we only show a mark, not an image. */
import type { Mark as MarkType } from '../../../core/types';
import { Mark } from '../../atoms/Mark';
import { PixelIcon } from '../../atoms/PixelIcon';
import styles from './PlayerPlate.module.css';

export interface PlayerPlateProps {
  mark: MarkType;
  name: string;
  stats: string;
  active: boolean;
}

export function PlayerPlate({ mark, name, stats, active }: PlayerPlateProps) {
  return (
    <div className={`${styles.plate} ${active ? styles.active : ''}`}>
      <span className={mark === 'X' ? styles.tileX : styles.tileO}>
        <Mark mark={mark} size={26} label={mark} />
      </span>
      <span className={styles.text}>
        <span className={styles.name}>{name}</span>
        <span className={styles.stats}>{stats}</span>
      </span>
      {active && (
        <span className={styles.arrow} aria-hidden="true">
          <PixelIcon name="play" size={14} />
        </span>
      )}
    </div>
  );
}
