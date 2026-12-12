/* Custom: the weather segment of the header. Shows the live temperature and the condition. */
import { Badge } from '../../atoms/Badge';
import { PixelIcon } from '../../atoms/PixelIcon';
import type { WeatherInfo } from '../../../theme/weather';
import styles from './WeatherChip.module.css';

export interface WeatherChipProps {
  info: WeatherInfo;
}

export function WeatherChip({ info }: WeatherChipProps) {
  return (
    <span className={styles.chip}>
      <PixelIcon name={info.icon} size={20} />
      <span className={styles.text}>Eindhoven {info.temp}</span>
      <Badge>{info.label}</Badge>
    </span>
  );
}
