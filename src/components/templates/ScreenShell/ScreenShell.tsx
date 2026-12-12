/* Custom: the page frame. The weather scene behind, the header bar on top, then the content, centred.
   The weather key sets data-weather, which restyles everything below it through CSS variables. */
import type { ReactNode } from 'react';
import { SiteHeader } from '../../organisms/SiteHeader';
import { WeatherScene } from '../../organisms/WeatherScene';
import { StepIndicator } from '../../molecules/StepIndicator';
import type { WeatherInfo, WeatherKey } from '../../../theme/weather';
import styles from './ScreenShell.module.css';

export interface ScreenShellProps {
  children: ReactNode;
  weatherKey: WeatherKey;
  weather: WeatherInfo;
  soundOn: boolean;
  onSoundChange: (on: boolean) => void;
  steps?: string[];
  currentStep?: number;
}

export function ScreenShell({
  children,
  weatherKey,
  weather,
  soundOn,
  onSoundChange,
  steps,
  currentStep = 0,
}: ScreenShellProps) {
  return (
    <div className={styles.shell} data-weather={weatherKey}>
      <WeatherScene weatherKey={weatherKey} />
      <SiteHeader weather={weather} soundOn={soundOn} onSoundChange={onSoundChange} />
      <main className={styles.main}>
        {steps && <StepIndicator steps={steps} current={currentStep} />}
        {children}
      </main>
      <div className={styles.scanlines} aria-hidden="true" />
    </div>
  );
}
