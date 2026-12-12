import { beforeEach, describe, expect, it } from 'vitest';
import { loadSoundSetting, saveSoundSetting, weatherSound } from './sound';

describe('sound setting', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('is on by default', () => {
    expect(loadSoundSetting()).toBe(true);
  });

  it('remembers that it was turned off', () => {
    saveSoundSetting(false);
    expect(loadSoundSetting()).toBe(false);
  });

  it('remembers that it was turned back on', () => {
    saveSoundSetting(false);
    saveSoundSetting(true);
    expect(loadSoundSetting()).toBe(true);
  });
});

describe('weatherSound', () => {
  it('gives every weather its own sound', () => {
    const names = (['sunny', 'cloudy', 'rain', 'snow', 'heat'] as const).map(weatherSound);
    expect(new Set(names).size).toBe(5);
  });
});
