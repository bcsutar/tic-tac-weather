/* Custom: the one navy bar across the top. On desktop the links sit in the bar. On phones a menu
   button opens a drawer with the same links and the sound toggle. */
import { useState } from 'react';
import { Link } from 'react-router';
import { Mark } from '../../atoms/Mark';
import { PixelIcon } from '../../atoms/PixelIcon';
import { Drawer } from '../../molecules/Drawer';
import { MenuButton } from '../../molecules/MenuButton';
import { SoundToggle } from '../../molecules/SoundToggle';
import { WeatherChip } from '../../molecules/WeatherChip';
import type { WeatherInfo } from '../../../theme/weather';
import styles from './SiteHeader.module.css';

export interface SiteHeaderProps {
  weather: WeatherInfo;
  soundOn: boolean;
  onSoundChange: (on: boolean) => void;
}

export function SiteHeader({ weather, soundOn, onSoundChange }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  const links = (
    <>
      <Link to="/top10" className={styles.link} aria-label="Leaderboard" onClick={close}>
        <PixelIcon name="trophy" size={20} />
        <span className={styles.linkText}>Leaderboard</span>
      </Link>
      <Link to="/components" className={styles.link} aria-label="Components" onClick={close}>
        <PixelIcon name="grid" size={20} />
        <span className={styles.linkText}>Components</span>
      </Link>
    </>
  );

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.logo}>
        <Mark mark="X" size={22} />
        <Mark mark="O" size={22} />
        <span>Tic·Tac·Weather</span>
      </Link>
      <div className={styles.segments}>
        <WeatherChip info={weather} />
        <span className={styles.desktopOnly}>
          <SoundToggle pressed={soundOn} onPressedChange={onSoundChange} />
        </span>
        <nav className={styles.desktopOnly} aria-label="Main">
          {links}
        </nav>
        <span className={styles.phoneOnly}>
          <MenuButton open={menuOpen} onClick={() => setMenuOpen(true)} />
        </span>
      </div>
      <Drawer open={menuOpen} title="Menu" onClose={close}>
        <nav className={styles.drawerLinks} aria-label="Main">
          {links}
        </nav>
        <div className={styles.drawerSound}>
          <SoundToggle pressed={soundOn} onPressedChange={onSoundChange} />
          <span>Sound</span>
        </div>
      </Drawer>
    </header>
  );
}
