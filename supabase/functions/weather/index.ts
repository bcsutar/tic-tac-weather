// weather: the current weather in Eindhoven. One shared result for everyone, refreshed at most
// every 8 hours, so the free weatherstack quota (100 calls a month) is protected. The API key stays on the server.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { logFailure, serveWithCors, json } from '../_shared/online.ts';
import { mapWeather } from '../_shared/weather-map.ts';

const CACHE_MS = 8 * 60 * 60_000;
/** On: live readings from weatherstack. Set to false to stop all calls and return "off" instead. */
const LIVE_WEATHER = true;

interface CacheRow {
  condition: string;
  temperature_c: number;
  fetched_at: string;
}

async function fetchLive(key: string): Promise<{ condition: string; temperatureC: number }> {
  const res = await fetch(
    `https://api.weatherstack.com/current?access_key=${key}&query=Eindhoven&units=m`,
  );
  if (!res.ok) throw new Error(`weatherstack answered ${res.status}`);
  const raw = (await res.json()) as {
    success?: boolean;
    error?: { info?: string };
    current?: { temperature?: number; weather_code?: number; weather_descriptions?: string[] };
  };
  if (raw.success === false || !raw.current)
    throw new Error(raw.error?.info ?? 'no current weather');
  const { temperature, weather_code, weather_descriptions } = raw.current;
  if (typeof temperature !== 'number') throw new Error('temperature missing from the response');
  return {
    condition: mapWeather(weather_code ?? null, weather_descriptions ?? [], temperature),
    temperatureC: temperature,
  };
}

serveWithCors('weather', async () => {
  if (!LIVE_WEATHER) {
    return json({ condition: 'cloudy', temperatureC: null, fetchedAt: null, source: 'off' });
  }
  const url = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const apiKey = Deno.env.get('WEATHERSTACK_KEY');
  const admin = createClient(url, serviceKey);

  const { data } = await admin
    .from('weather_cache')
    .select('condition, temperature_c, fetched_at')
    .eq('id', 1)
    .maybeSingle();
  const cached = (data as CacheRow | null) ?? null;

  if (cached && Date.now() - new Date(cached.fetched_at).getTime() < CACHE_MS) {
    return json({
      condition: cached.condition,
      temperatureC: Number(cached.temperature_c),
      fetchedAt: cached.fetched_at,
      source: 'cache',
    });
  }

  try {
    if (!apiKey) throw new Error('WEATHERSTACK_KEY is not set');
    const live = await fetchLive(apiKey);
    const fetchedAt = new Date().toISOString();
    const { error: saveError } = await admin.from('weather_cache').upsert({
      id: 1,
      condition: live.condition,
      temperature_c: live.temperatureC,
      fetched_at: fetchedAt,
    });
    if (saveError) logFailure('weather', `could not save the reading: ${saveError.message}`);
    return json({ ...live, fetchedAt, source: 'live' });
  } catch (cause) {
    // The API is down, or the quota is used up: show the last result, or cloudy if there is none.
    // The key is removed from the reason first: a failed request can echo the URL that holds it.
    const reason = cause instanceof Error ? cause.message : String(cause);
    logFailure(
      'weather',
      `weatherstack failed, serving ${cached ? 'the last reading' : 'the fallback'}: ${apiKey ? reason.split(apiKey).join('[key]') : reason}`,
    );
    if (cached) {
      return json({
        condition: cached.condition,
        temperatureC: Number(cached.temperature_c),
        fetchedAt: cached.fetched_at,
        source: 'stale',
      });
    }
    return json({ condition: 'cloudy', temperatureC: null, fetchedAt: null, source: 'fallback' });
  }
});
