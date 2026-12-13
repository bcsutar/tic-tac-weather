import { useNavigate } from 'react-router';
import { Badge } from '../../components/atoms/Badge';
import { Button } from '../../components/atoms/Button';
import { PixelIcon } from '../../components/atoms/PixelIcon';
import { HeroBoard } from '../../components/organisms/HeroBoard';
import { WeatherCard } from '../../components/organisms/WeatherCard';
import { ScreenShell } from '../../components/templates/ScreenShell';
import { useChrome } from '../../hooks/chrome';
import styles from '../Pages.module.css';

export function TitlePage() {
  const navigate = useNavigate();
  const chrome = useChrome();
  return (
    <ScreenShell {...chrome}>
      <div className={styles.titleLayout}>
        <div className={styles.titleText}>
          <Badge>Made By Balázs</Badge>
          <h1 className={styles.hero} aria-label="Made by Balazs">
            Tic-
            <br />
            Tac-
            <br />
            Now
          </h1>
          <p className={styles.lead}>Under the live sky of Eindhoven.</p>
          <div className={styles.row}>
            <Button onClick={() => navigate('/mode')}>
              Play
              <PixelIcon name="play" size={18} />
            </Button>
            <Button variant="secondary" onClick={() => navigate('/top10')}>
              Leaderboard
            </Button>
          </div>
          <p className={styles.press} aria-hidden="true">
            PRESS PLAY TO START
          </p>
        </div>
        <div className={styles.titleSide}>
          <HeroBoard />
          <WeatherCard
            info={chrome.weather}
            live={chrome.live}
            onLiveChange={chrome.onLiveChange}
            onCycleWeather={chrome.onCycleWeather}
          />
        </div>
      </div>
    </ScreenShell>
  );
}
