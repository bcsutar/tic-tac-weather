/* The live-weather switch. On by default; the choice is saved in localStorage. */
const STORAGE_KEY = 'tic-tac-weather.live-weather';

export function loadLiveSetting(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveLiveSetting(on: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    // Storage can be blocked; the choice then lasts for this visit only.
  }
}
