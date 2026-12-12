import type { Board, Cell, Mark, Position } from './types.ts';

/** A new board with every cell empty. */
export function createBoard(rows: number, cols: number): Board {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, (): Cell => null));
}

/** True when no cell is empty. */
export function isBoardFull(board: Board): boolean {
  return board.every((row) => row.every((cell) => cell !== null));
}

/** Every empty cell, row by row from the top left. */
export function emptyCellsOf(board: Board): Position[] {
  const cells: Position[] = [];
  board.forEach((row, rowIndex) =>
    row.forEach((cell, colIndex) => {
      if (cell === null) cells.push({ row: rowIndex, col: colIndex });
    }),
  );
  return cells;
}

/** A copy of the board with `mark` placed at `pos`. The original is not changed. */
export function withMark(board: Board, pos: Position, mark: Mark): Board {
  const copy = board.map((row) => [...row]);
  copy[pos.row][pos.col] = mark;
  return copy;
}
