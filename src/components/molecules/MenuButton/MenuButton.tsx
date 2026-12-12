/* Custom: the menu button on phones. Icon only, so it has an aria-label. */
import { PixelIcon } from '../../atoms/PixelIcon';
import styles from './MenuButton.module.css';

export interface MenuButtonProps {
  open: boolean;
  onClick: () => void;
}

export function MenuButton({ open, onClick }: MenuButtonProps) {
  return (
    <button
      type="button"
      className={styles.button}
      aria-label="Open menu"
      aria-expanded={open}
      onClick={onClick}
    >
      <PixelIcon name="menu" size={24} />
    </button>
  );
}
