/* Custom: the "Eindhoven right now" card on the title screen, with a switch for live weather. */
import { Button } from '../../atoms/Button';
import { PixelIcon } from '../../atoms/PixelIcon';
import { LiveSwitch } from '../../molecules/LiveSwitch';
import type { WeatherInfo } from '../../../theme/weather';
import styles from './WeatherCard.module.css';

export interface WeatherCardProps {
  info: WeatherInfo;
  live: boolean;
  onLiveChange: (live: boolean) => void;
  onCycleWeather: () => void;
}

export function WeatherCard({ info, live, onLiveChange, onCycleWeather }: WeatherCardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.row}>
        <div className={styles.icon}>
          <PixelIcon name={info.icon} size={40} />
        </div>
        <div className={styles.text}>
          <div className={styles.kicker}>
            {live ? 'Eindhoven right now' : 'Live weather is off'}
          </div>
          <div className={styles.headline}>
            {info.temp} · {info.label}
          </div>
          <div className={styles.note}>{info.note}</div>
        </div>
      </div>
      <LiveSwitch checked={live} onCheckedChange={onLiveChange} />
      {!live && (
        <Button variant="secondary" onClick={onCycleWeather}>
          Change weather
        </Button>
      )}
    </div>
  );
}
