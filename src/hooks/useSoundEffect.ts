import { useCallback } from 'react';
import { playSound } from '../services/sound';
import type { SoundName } from '../services/sound';
import { useChrome } from './chrome';

/** Returns a function that plays a sound, but only when sound is switched on. */
export function useSoundEffect(): (name: SoundName) => void {
  const { soundOn } = useChrome();
  return useCallback(
    (name: SoundName) => {
      if (soundOn) playSound(name);
    },
    [soundOn],
  );
}
