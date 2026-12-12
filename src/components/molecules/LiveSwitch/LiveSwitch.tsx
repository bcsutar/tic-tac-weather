/* Base UI: Switch. Turns live weather on or off. It handles the keyboard and the state; we style it. */
import { Switch } from '@base-ui/react/switch';
import styles from './LiveSwitch.module.css';

export interface LiveSwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export function LiveSwitch({ checked, onCheckedChange }: LiveSwitchProps) {
  return (
    <label className={styles.row}>
      <span className={styles.label}>Live weather</span>
      <Switch.Root className={styles.root} checked={checked} onCheckedChange={onCheckedChange}>
        <Switch.Thumb className={styles.thumb} />
      </Switch.Root>
    </label>
  );
}
