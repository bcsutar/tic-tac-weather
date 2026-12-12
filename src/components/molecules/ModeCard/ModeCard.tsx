/* Custom: a big choice card. The page decides what happens on select, so this stays presentational. */
import { PixelIcon } from '../../atoms/PixelIcon';
import type { PixelIconName } from '../../atoms/PixelIcon';
import styles from './ModeCard.module.css';

export interface ModeCardProps {
  title: string;
  description: string;
  tag: string;
  /** Whether games in this mode go into the Top 10. */
  inTop10: boolean;
  icon: PixelIconName;
  tone: 'local' | 'online' | 'cpu';
  selected?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export function ModeCard({
  title,
  description,
  tag,
  inTop10,
  icon,
  tone,
  selected = false,
  disabled = false,
  onSelect,
}: ModeCardProps) {
  const classes = [styles.card, selected ? styles.selected : ''].join(' ');
  return (
    <button type="button" className={classes} disabled={disabled} onClick={onSelect}>
      {inTop10 && <span className={styles.top}>Ranked</span>}
      <span className={`${styles.tile} ${styles[tone]}`}>
        <PixelIcon name={icon} size={44} />
      </span>
      <span className={styles.title}>{title}</span>
      <span className={styles.description}>{description}</span>
      <span className={styles.tag}>{tag}</span>
    </button>
  );
}
