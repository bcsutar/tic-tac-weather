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

/**
 * Medium: win if possible, otherwise block the opponent's win, otherwise use the heuristic.
 */
export function chooseMedium(board: Board, mark: Mark, winLength: number): Position {
  const cells = emptyCellsOf(board);
  const win = cells.find((cell) => winsAt(board, cell, mark, winLength));
  if (win) return win;
  const block = cells.find((cell) => winsAt(board, cell, otherMark(mark), winLength));
  if (block) return block;
  return bestByHeuristic(board, cells);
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

/**
 * Hard: full minimax on a 3×3 board with three in a row, so it never loses.
 * Bigger boards use the medium strategy, because a full search would take far too long.
 */
export function chooseHard(board: Board, mark: Mark, winLength: number): Position {
  if (board.length === 3 && board[0].length === 3 && winLength === 3) {
    return chooseByMinimax(board, mark, winLength);
  }
  return chooseMedium(board, mark, winLength);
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
