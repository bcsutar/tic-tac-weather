/* Base UI: Toggle. It handles the pressed state and keyboard use. We only style it.
   Sound itself is not built yet; this only stores the setting. */
import { Toggle } from '@base-ui/react/toggle';
import { PixelIcon } from '../../atoms/PixelIcon';
import styles from './SoundToggle.module.css';

export interface SoundToggleProps {
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
}

export function SoundToggle({ pressed, onPressedChange }: SoundToggleProps) {
  return (
    <Toggle
      aria-label="Sound"
      title="Sound on or off"
      pressed={pressed}
      onPressedChange={onPressedChange}
      className={styles.toggle}
    >
      <PixelIcon name={pressed ? 'soundOn' : 'soundOff'} size={20} />
    </Toggle>
  );
}
