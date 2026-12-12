import type { Board, Mark, Position } from './types.ts';

/**
 * The four line directions as [rowStep, colStep]:
 * right, down, down-right, down-left.
 * Each line is walked in both directions from the last move, so one entry covers
 * a line in both ways.
 */
const DIRECTIONS: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

function isInside(board: Board, row: number, col: number): boolean {
  return row >= 0 && row < board.length && col >= 0 && col < board[0].length;
}

/** Counts the marks of the same kind in a row, starting next to `from` and walking one way. */
function countInDirection(
  board: Board,
  from: Position,
  rowStep: number,
  colStep: number,
  mark: Mark,
): number {
  let count = 0;
  let row = from.row + rowStep;
  let col = from.col + colStep;
  while (isInside(board, row, col) && board[row][col] === mark) {
    count += 1;
    row += rowStep;
    col += colStep;
  }
  return count;
}

/**
 * True if the mark at `last` (the move just played) completes a line of at least `winLength`
 * in any of the four directions. Only lines through `last` are checked, because the rest of
 * the board did not change.
 */

export function hasWinAt(board: Board, last: Position, winLength: number): boolean {
  const mark = board[last.row][last.col];
  if (mark === null) {
    return false;
  }

  return DIRECTIONS.some(([rowStep, colStep]) => {
    const forward = countInDirection(board, last, rowStep, colStep, mark);
    const backward = countInDirection(board, last, -rowStep, -colStep, mark);
    return 1 + forward + backward >= winLength;
  });
}
