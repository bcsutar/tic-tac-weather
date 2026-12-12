/** A board has rows and columns, each from MIN_SIZE to MAX_SIZE. They can differ (for example 4×8). */
export interface GameSettings {
  rows: number;
  cols: number;
  winLength: number;
}

export const MIN_SIZE = 3;
/** The largest board. Past 10 the game shows a funny message; this ceiling keeps the screen usable. */
export const MAX_SIZE = 30;
export const MAX_WIN_LENGTH = 6;
export const MIN_WIN_LENGTH = 3;

/** The longest line allowed on a board: it must fit both ways, and is at most 6. */
export function maxWinLength(rows: number, cols: number): number {
  return Math.min(MAX_WIN_LENGTH, rows, cols);
}

/** True when the rows, columns and win length are inside the rules. */
export function isValidSettings({ rows, cols, winLength }: GameSettings): boolean {
  const sizeOk = (n: number) => Number.isInteger(n) && n >= MIN_SIZE && n <= MAX_SIZE;
  return (
    sizeOk(rows) &&
    sizeOk(cols) &&
    Number.isInteger(winLength) &&
    winLength >= MIN_WIN_LENGTH &&
    winLength <= maxWinLength(rows, cols)
  );
}
