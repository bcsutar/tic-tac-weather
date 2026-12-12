import { emptyCellsOf, withMark } from './board.ts';
import { otherMark } from './game.ts';
import type { Board, Mark, Position } from './types.ts';
import { hasWinAt } from './winCheck.ts';

export type Difficulty = 'easy' | 'medium' | 'hard';

/** True if putting `mark` at `pos` completes a line. */
function winsAt(board: Board, pos: Position, mark: Mark, winLength: number): boolean {
  return hasWinAt(withMark(board, pos, mark), pos, winLength);
}

/** Easy: any empty cell, chosen at random. */
export function chooseEasy(board: Board, random: () => number = Math.random): Position {
  const cells = emptyCellsOf(board);
  return cells[Math.floor(random() * cells.length)];
}

/** Number of the eight neighbouring cells that already hold a mark. */
function occupiedNeighbours(board: Board, pos: Position): number {
  let count = 0;
  for (let rowStep = -1; rowStep <= 1; rowStep += 1) {
    for (let colStep = -1; colStep <= 1; colStep += 1) {
      if (rowStep === 0 && colStep === 0) continue;
      const row = pos.row + rowStep;
      const col = pos.col + colStep;
      if (row >= 0 && row < board.length && col >= 0 && col < board[0].length) {
        if (board[row][col] !== null) count += 1;
      }
    }
  }
  return count;
}

/** Steps from the middle of the board (Manhattan distance). Smaller is closer to the centre. */
function distanceFromCentre(board: Board, pos: Position): number {
  const middleRow = (board.length - 1) / 2;
  const middleCol = (board[0].length - 1) / 2;
  return Math.abs(pos.row - middleRow) + Math.abs(pos.col - middleCol);
}

/**
 * Simple heuristic for a cell with no immediate win or block: prefer cells next to marks,
 * then cells closer to the centre.
 */
function bestByHeuristic(board: Board, cells: Position[]): Position {
  let best = cells[0];
  for (const cell of cells.slice(1)) {
    const better =
      occupiedNeighbours(board, cell) > occupiedNeighbours(board, best) ||
      (occupiedNeighbours(board, cell) === occupiedNeighbours(board, best) &&
        distanceFromCentre(board, cell) < distanceFromCentre(board, best));
    if (better) best = cell;
  }
  return best;
}

/** A cell that wins now for `mark`, or blocks the opponent's win now. Null if there is none. */
function immediateMove(board: Board, mark: Mark, winLength: number): Position | null {
  const cells = emptyCellsOf(board);
  const win = cells.find((cell) => winsAt(board, cell, mark, winLength));
  if (win) return win;
  const block = cells.find((cell) => winsAt(board, cell, otherMark(mark), winLength));
  return block ?? null;
}

/**
 * Medium: win if possible, otherwise block the opponent's win, otherwise use the heuristic.
 */
export function chooseMedium(board: Board, mark: Mark, winLength: number): Position {
  const move = immediateMove(board, mark, winLength);
  return move ?? bestByHeuristic(board, emptyCellsOf(board));
}

/**
 * Minimax with alpha-beta pruning, on the score from the computer's point of view.
 * Faster wins score higher (10 minus depth), losses score lower, draws score 0.
 * `last` is the cell just played; only lines through it need checking.
 */
function minimax(
  board: Board,
  last: Position,
  lastMark: Mark,
  toMove: Mark,
  computer: Mark,
  alpha: number,
  beta: number,
  depth: number,
  winLength: number,
): number {
  if (hasWinAt(board, last, winLength)) {
    return lastMark === computer ? 10 - depth : depth - 10;
  }
  const cells = emptyCellsOf(board);
  if (cells.length === 0) {
    return 0;
  }

  const maximising = toMove === computer;
  let best = maximising ? -Infinity : Infinity;
  let a = alpha;
  let b = beta;
  for (const cell of cells) {
    const score = minimax(
      withMark(board, cell, toMove),
      cell,
      toMove,
      otherMark(toMove),
      computer,
      a,
      b,
      depth + 1,
      winLength,
    );
    if (maximising) {
      best = Math.max(best, score);
      a = Math.max(a, best);
    } else {
      best = Math.min(best, score);
      b = Math.min(b, best);
    }
    if (b <= a) break;
  }
  return best;
}

/** The best move by full search. Only use on small boards: the search grows very fast. */
export function chooseByMinimax(board: Board, computer: Mark, winLength: number): Position {
  let bestCell: Position | null = null;
  let bestScore = -Infinity;
  for (const cell of emptyCellsOf(board)) {
    const score = minimax(
      withMark(board, cell, computer),
      cell,
      computer,
      otherMark(computer),
      computer,
      -Infinity,
      Infinity,
      1,
      winLength,
    );
    if (score > bestScore) {
      bestScore = score;
      bestCell = cell;
    }
  }
  if (!bestCell) {
    throw new Error('chooseByMinimax called on a full board');
  }
  return bestCell;
}

/** Boards up to this size (in rows or columns) get the search. Bigger boards play like medium. */
export const SEARCH_MAX_SIZE = 20;

/** Cells this close (in rows and columns) to a mark are candidates for the search. */
const SEARCH_RADIUS = 2;

/** A line that is complete for one player. Bigger than any sum of open lines. */
const WIN_SCORE = 1_000_000;

/** The four directions a line can run in: across, down, and the two diagonals. */
const DIRECTIONS: [number, number][] = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

/**
 * Value of one stretch of winLength cells that starts at (row, col) and runs in the given
 * direction: from `mark`'s point of view. A stretch with both players' marks counts 0.
 */
function stretchValue(
  board: Board,
  row: number,
  col: number,
  rowStep: number,
  colStep: number,
  mark: Mark,
  winLength: number,
): number {
  let mine = 0;
  let theirs = 0;
  for (let step = 0; step < winLength; step += 1) {
    const cell = board[row + rowStep * step][col + colStep * step];
    if (cell === mark) mine += 1;
    else if (cell !== null) theirs += 1;
  }
  if (mine > 0 && theirs === 0) return countValue(mine, winLength);
  if (theirs > 0 && mine === 0) return -countValue(theirs, winLength);
  return 0;
}

/** Value of a stretch that holds `count` marks of one player and none of the other. */
function countValue(count: number, winLength: number): number {
  if (count >= winLength) return WIN_SCORE;
  return 10 ** (count - 1);
}

/** True if a stretch of winLength cells from (row, col) lies entirely on the board. */
function fits(
  board: Board,
  row: number,
  col: number,
  rowStep: number,
  colStep: number,
  winLength: number,
): boolean {
  const endRow = row + rowStep * (winLength - 1);
  const endCol = col + colStep * (winLength - 1);
  const inside = (r: number, c: number) =>
    r >= 0 && r < board.length && c >= 0 && c < board[0].length;
  return inside(row, col) && inside(endRow, endCol);
}

/**
 * The whole position from `mark`'s point of view: the sum of every stretch in the four
 * directions. Used once, at the root of the search.
 */
export function scorePosition(board: Board, mark: Mark, winLength: number): number {
  let total = 0;
  for (let row = 0; row < board.length; row += 1) {
    for (let col = 0; col < board[0].length; col += 1) {
      for (const [rowStep, colStep] of DIRECTIONS) {
        if (fits(board, row, col, rowStep, colStep, winLength)) {
          total += stretchValue(board, row, col, rowStep, colStep, mark, winLength);
        }
      }
    }
  }
  return total;
}

/**
 * The stretches through one cell, and their total value. Placing a mark on the cell changes
 * only these, so the search can update the score instead of rescoring the board.
 */
function valueThrough(board: Board, cell: Position, mark: Mark, winLength: number): number {
  let total = 0;
  for (const [rowStep, colStep] of DIRECTIONS) {
    for (let offset = 0; offset < winLength; offset += 1) {
      const row = cell.row - rowStep * offset;
      const col = cell.col - colStep * offset;
      if (fits(board, row, col, rowStep, colStep, winLength)) {
        total += stretchValue(board, row, col, rowStep, colStep, mark, winLength);
      }
    }
  }
  return total;
}

/** Empty cells within SEARCH_RADIUS of a mark, in row order. */
function nearbyEmptyCells(board: Board): Position[] {
  return emptyCellsOf(board).filter((cell) => {
    for (let rowStep = -SEARCH_RADIUS; rowStep <= SEARCH_RADIUS; rowStep += 1) {
      for (let colStep = -SEARCH_RADIUS; colStep <= SEARCH_RADIUS; colStep += 1) {
        const row = cell.row + rowStep;
        const col = cell.col + colStep;
        if (row >= 0 && row < board.length && col >= 0 && col < board[0].length) {
          if (board[row][col] !== null) return true;
        }
      }
    }
    return false;
  });
}

/** How many moves ahead the search looks: ours, then the opponent's, and so on. */
export const SEARCH_DEPTH = 2;

/**
 * Minimax with alpha-beta over the nearby cells, `depth` moves ahead. `toMove` plays next.
 * The leaves are scored with scorePosition from `mark`'s point of view.
 */
function searchValue(
  board: Board,
  score: number,
  mark: Mark,
  winLength: number,
  toMove: Mark,
  depth: number,
  alpha: number,
  beta: number,
): number {
  if (depth === 0) return score;
  const candidates = nearbyEmptyCells(board);
  if (candidates.length === 0) return score;
  const ours = toMove === mark;
  let best = ours ? -Infinity : Infinity;
  let low = alpha;
  let high = beta;
  for (const cell of candidates) {
    const next = withMark(board, cell, toMove);
    const nextScore =
      score -
      valueThrough(board, cell, mark, winLength) +
      valueThrough(next, cell, mark, winLength);
    const value = searchValue(
      next,
      nextScore,
      mark,
      winLength,
      otherMark(toMove),
      depth - 1,
      low,
      high,
    );
    if (ours) {
      best = Math.max(best, value);
      low = Math.max(low, best);
    } else {
      best = Math.min(best, value);
      high = Math.min(high, best);
    }
    if (high <= low) break;
  }
  return best;
}

/**
 * Picks the move with the best search value. Candidates are tried in row order and the first
 * best one is kept, so the same position always gives the same move. There is no time limit.
 */
function chooseBySearch(board: Board, mark: Mark, winLength: number): Position {
  const candidates = nearbyEmptyCells(board);
  if (candidates.length === 0) return bestByHeuristic(board, emptyCellsOf(board));
  let best = candidates[0];
  let bestValue = -Infinity;
  const rootScore = scorePosition(board, mark, winLength);
  for (const move of candidates) {
    const next = withMark(board, move, mark);
    const nextScore =
      rootScore -
      valueThrough(board, move, mark, winLength) +
      valueThrough(next, move, mark, winLength);
    const value = searchValue(
      next,
      nextScore,
      mark,
      winLength,
      otherMark(mark),
      SEARCH_DEPTH - 1,
      bestValue,
      Infinity,
    );
    if (value > bestValue) {
      bestValue = value;
      best = move;
    }
  }
  return best;
}

/**
 * Hard: on 3×3 (win length 3), full minimax, so it cannot be beaten.
 * On boards up to SEARCH_MAX_SIZE: take a win, block a win, otherwise the depth-2 search.
 * Bigger boards play like medium.
 */
export function chooseHard(board: Board, mark: Mark, winLength: number): Position {
  if (board.length === 3 && board[0].length === 3 && winLength === 3) {
    return chooseByMinimax(board, mark, winLength);
  }
  const size = Math.max(board.length, board[0].length);
  if (size > SEARCH_MAX_SIZE) return chooseMedium(board, mark, winLength);
  const move = immediateMove(board, mark, winLength);
  return move ?? chooseBySearch(board, mark, winLength);
}

export function chooseComputerMove(
  difficulty: Difficulty,
  board: Board,
  mark: Mark,
  winLength: number,
  random: () => number = Math.random,
): Position {
  switch (difficulty) {
    case 'easy':
      return chooseEasy(board, random);
    case 'medium':
      return chooseMedium(board, mark, winLength);
    case 'hard':
      return chooseHard(board, mark, winLength);
  }
}
