/* Weather labels, icons and demo values. The colours are in weather.css. */
export type WeatherKey = 'sunny' | 'cloudy' | 'rain' | 'snow' | 'heat';
export type WeatherIconName = 'sun' | 'cloud' | 'rain' | 'snow' | 'flame';

export interface WeatherInfo {
  label: string;
  icon: WeatherIconName;
  temp: string;
  note: string;
}

export const WEATHER_KEYS: WeatherKey[] = ['sunny', 'cloudy', 'rain', 'snow', 'heat'];

/** Demo values until the weather Edge Function is built. */
export const WEATHER_INFO: Record<WeatherKey, WeatherInfo> = {
  sunny: { label: 'Sunny', icon: 'sun', temp: '9°C', note: 'Clear skies over Strijp-S' },
  cloudy: { label: 'Cloudy', icon: 'cloud', temp: '6°C', note: 'Grey, calm and very Dutch' },
  rain: { label: 'Rain', icon: 'rain', temp: '5°C', note: 'A proper Eindhoven afternoon' },
  snow: { label: 'Snow', icon: 'snow', temp: '-1°C', note: 'Everything goes quiet' },
  heat: {
    label: 'Heatwave',
    icon: 'flame',
    temp: '34°C',
    note: 'Everything is on fire. Play fast.',
  },
};

/** What the app shows for a reading: the label, icon and note of the condition, with the live temperature. */
export function weatherInfoFor(condition: WeatherKey, temperatureC: number | null): WeatherInfo {
  const base = WEATHER_INFO[condition];
  return { ...base, temp: temperatureC === null ? '—' : `${Math.round(temperatureC)}°C` };
}

/** The reading from the server. `source` says whether it is live, cached, stale, or a fallback. */
export interface WeatherReading {
  condition: WeatherKey;
  temperatureC: number | null;
  fetchedAt: string | null;
  source: string;
}

/** Shown until the first reading arrives. */
export const WEATHER_LOADING: WeatherReading = {
  condition: 'cloudy',
  temperatureC: null,
  fetchedAt: null,
  source: 'loading',
};
