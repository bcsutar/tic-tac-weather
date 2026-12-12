// Maps a weatherstack reading to the five weather types the app shows.
// Rule order: above 30°C is always heat; then the condition; cloudy when nothing else fits.
export type WeatherCondition = 'sunny' | 'cloudy' | 'rain' | 'snow' | 'heat';

const HEAT_ABOVE_C = 30;

export function mapWeather(
  code: number | null,
  descriptions: string[],
  temperatureC: number,
): WeatherCondition {
  if (temperatureC > HEAT_ABOVE_C) return 'heat';

  const text = descriptions.join(' ').toLowerCase();
  if (/snow|sleet|blizzard|ice pellet/.test(text)) return 'snow';
  if (/rain|drizzle|shower|thunder/.test(text)) return 'rain';
  // 113 is "Clear/Sunny" in weatherstack's code list.
  if (code === 113 || /sunny|clear/.test(text)) return 'sunny';
  return 'cloudy';
}
