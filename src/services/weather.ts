/* The weather for Eindhoven. It is read on each page load, from a cookie that lasts 30 minutes.
   Only when the cookie has expired does the browser ask the server, and the server keeps its own
   30-minute cache, so the weatherstack quota is shared by everyone. */
import { WEATHER_KEYS } from '../theme/weather';
import type { WeatherKey } from '../theme/weather';
import type { WeatherReading } from '../theme/weather';
import { supabase } from './supabase';

// v2: the first version could store a fallback reading; a new name ignores those old cookies.
const COOKIE = 'ttw-weather-v2';
const CACHEABLE_SOURCES = ['live', 'cache', 'stale'];
const MAX_AGE_SECONDS = 30 * 60;

const FALLBACK: WeatherReading = {
  condition: 'cloudy',
  temperatureC: null,
  fetchedAt: null,
  source: 'fallback',
};

function isReading(value: unknown): value is WeatherReading {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    WEATHER_KEYS.includes(v.condition as WeatherKey) &&
    typeof v.source === 'string' &&
    CACHEABLE_SOURCES.includes(v.source)
  );
}

function readCookie(): WeatherReading | null {
  const match = document.cookie.match(/(?:^|; )ttw-weather-v2=([^;]*)/);
  if (!match) return null;
  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(match[1]));
    return isReading(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeCookie(reading: WeatherReading): void {
  // Only real readings are kept; a fallback is retried on the next page load.
  if (!CACHEABLE_SOURCES.includes(reading.source)) return;
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(reading))}; Max-Age=${MAX_AGE_SECONDS}; Path=/; SameSite=Lax`;
}

export async function loadWeather(): Promise<WeatherReading> {
  const cached = readCookie();
  if (cached) return cached;
  if (supabase === null) return FALLBACK;

  const { data, error } = await supabase.functions.invoke<WeatherReading>('weather', { body: {} });
  if (error || !isReading(data)) return FALLBACK;
  writeCookie(data);
  return data;
}
