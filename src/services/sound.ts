/* 8-bit sounds made with the Web Audio API: square-wave notes, no audio files.
   Sounds are only played in response to the player's actions or the end of a game.
   The on/off setting is saved in localStorage. */
import type { WeatherKey } from '../theme/weather';

export type SoundName =
  | 'moveX'
  | 'moveO'
  | 'win'
  | 'lose'
  | 'draw'
  | 'boing'
  | 'click'
  | 'weatherSunny'
  | 'weatherCloudy'
  | 'weatherRain'
  | 'weatherSnow'
  | 'weatherHeat';

interface Note {
  /** Start frequency in Hz. */
  freq: number;
  /** Seconds after the sound starts. */
  at: number;
  /** Length in seconds. */
  dur: number;
  /** If set, the pitch glides from `freq` to this value. */
  to?: number;
  type?: OscillatorType;
  vol?: number;
}

const SOUNDS: Record<SoundName, Note[]> = {
  moveX: [{ freq: 600, at: 0, dur: 0.08, to: 900, vol: 0.12 }],
  moveO: [{ freq: 520, at: 0, dur: 0.1, to: 260, vol: 0.12 }],
  win: [
    { freq: 523, at: 0, dur: 0.1, vol: 0.12 },
    { freq: 659, at: 0.1, dur: 0.1, vol: 0.12 },
    { freq: 784, at: 0.2, dur: 0.1, vol: 0.12 },
    { freq: 1047, at: 0.3, dur: 0.3, vol: 0.12 },
  ],
  // The "sad trombone": a slow slide down.
  lose: [
    { freq: 392, at: 0, dur: 0.25, vol: 0.12 },
    { freq: 370, at: 0.25, dur: 0.25, vol: 0.12 },
    { freq: 349, at: 0.5, dur: 0.25, vol: 0.12 },
    { freq: 330, at: 0.75, dur: 0.6, to: 262, vol: 0.12 },
  ],
  draw: [
    { freq: 440, at: 0, dur: 0.15, vol: 0.12 },
    { freq: 440, at: 0.2, dur: 0.15, vol: 0.12 },
  ],
  boing: [{ freq: 150, at: 0, dur: 0.35, to: 600, vol: 0.14 }],
  click: [{ freq: 1200, at: 0, dur: 0.02, vol: 0.06 }],
  weatherSunny: [
    { freq: 1047, at: 0, dur: 0.08, vol: 0.08 },
    { freq: 1319, at: 0.08, dur: 0.08, vol: 0.08 },
    { freq: 1568, at: 0.16, dur: 0.12, vol: 0.08 },
  ],
  weatherCloudy: [
    { freq: 330, at: 0, dur: 0.2, vol: 0.08 },
    { freq: 294, at: 0.22, dur: 0.25, vol: 0.08 },
  ],
  weatherRain: [0, 0.09, 0.18, 0.27, 0.36, 0.45].map((at, i) => ({
    freq: i % 2 === 0 ? 900 : 1100,
    at,
    dur: 0.04,
    vol: 0.05,
  })),
  weatherSnow: [
    { freq: 2000, at: 0, dur: 0.06, to: 2600, vol: 0.05 },
    { freq: 2400, at: 0.12, dur: 0.06, to: 3000, vol: 0.05 },
  ],
  weatherHeat: [0, 0.12, 0.24].map((at) => ({ freq: 120, at, dur: 0.06, vol: 0.14 })),
};

const WEATHER_SOUND: Record<WeatherKey, SoundName> = {
  sunny: 'weatherSunny',
  cloudy: 'weatherCloudy',
  rain: 'weatherRain',
  snow: 'weatherSnow',
  heat: 'weatherHeat',
};

export function weatherSound(key: WeatherKey): SoundName {
  return WEATHER_SOUND[key];
}

const STORAGE_KEY = 'tic-tac-weather.sound';

/** Sound is on unless the player turned it off. */
export function loadSoundSetting(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveSoundSetting(on: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    // Storage can be blocked (private mode). The setting then lasts for this visit only.
  }
}

let context: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (context) return context;
  const Ctor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  context = new Ctor();
  return context;
}

/** Plays one sound now. Does nothing if audio is not available. */
export function playSound(name: SoundName): void {
  const ctx = audioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();

  const start = ctx.currentTime;
  for (const note of SOUNDS[name]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = note.type ?? 'square';
    osc.frequency.setValueAtTime(note.freq, start + note.at);
    if (note.to !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(note.to, start + note.at + note.dur);
    }
    gain.gain.setValueAtTime(note.vol ?? 0.1, start + note.at);
    gain.gain.exponentialRampToValueAtTime(0.001, start + note.at + note.dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start + note.at);
    osc.stop(start + note.at + note.dur + 0.02);
  }
}
