import { createContext, useContext } from 'react';
import type { WeatherInfo, WeatherKey } from '../theme/weather';

/** App-wide things every screen shows in the header: the weather, the live switch and sound. */
export interface ChromeValue {
  weatherKey: WeatherKey;
  weather: WeatherInfo;
  live: boolean;
  onLiveChange: (live: boolean) => void;
  /** With live weather off: step to the next condition (sunny, cloudy, rain, snow, heat, then again). */
  onCycleWeather: () => void;
  soundOn: boolean;
  onSoundChange: (on: boolean) => void;
}

export const ChromeContext = createContext<ChromeValue | null>(null);

export function useChrome(): ChromeValue {
  const value = useContext(ChromeContext);
  if (value === null) {
    throw new Error('useChrome must be used inside ChromeProvider');
  }
  return value;
}
