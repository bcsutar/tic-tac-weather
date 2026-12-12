import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { WEATHER_INFO, WEATHER_KEYS, weatherInfoFor, WEATHER_LOADING } from '../theme/weather';
import type { WeatherInfo, WeatherKey, WeatherReading } from '../theme/weather';
import { loadWeather } from '../services/weather';
import { loadSoundSetting, saveSoundSetting } from '../services/sound';
import { loadLiveSetting, saveLiveSetting } from '../services/liveSetting';
import { ChromeContext } from './chrome';
import type { ChromeValue } from './chrome';

/**
 * Holds the weather, the live switch and the sound setting. Live weather comes from the server.
 * With live weather off, a button steps through the five conditions instead, so every look
 * can still be tried. The switch and the sound setting are saved in localStorage.
 */
export function ChromeProvider({ children }: { children: ReactNode }) {
  const [live, setLiveState] = useState(loadLiveSetting);
  const [reading, setReading] = useState<WeatherReading>(WEATHER_LOADING);
  const [demoIndex, setDemoIndex] = useState(WEATHER_KEYS.indexOf('rain'));
  const [soundOn, setSoundState] = useState(loadSoundSetting);

  useEffect(() => {
    if (!live) return;
    let active = true;
    loadWeather().then(
      (next) => {
        if (active) setReading(next);
      },
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, [live]);

  const onCycleWeather = useCallback(
    () => setDemoIndex((index) => (index + 1) % WEATHER_KEYS.length),
    [],
  );

  const value = useMemo<ChromeValue>(() => {
    let weatherKey: WeatherKey;
    let weather: WeatherInfo;
    if (live) {
      weatherKey = reading.condition;
      weather = weatherInfoFor(reading.condition, reading.temperatureC);
    } else {
      weatherKey = WEATHER_KEYS[demoIndex];
      weather = WEATHER_INFO[weatherKey];
    }
    return {
      weatherKey,
      weather,
      live,
      onLiveChange: (next: boolean) => {
        saveLiveSetting(next);
        setLiveState(next);
      },
      onCycleWeather,
      soundOn,
      onSoundChange: (on: boolean) => {
        saveSoundSetting(on);
        setSoundState(on);
      },
    };
  }, [live, reading, demoIndex, onCycleWeather, soundOn]);

  return <ChromeContext.Provider value={value}>{children}</ChromeContext.Provider>;
}
