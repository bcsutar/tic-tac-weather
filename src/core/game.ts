import { createBoard, isBoardFull } from './board.ts';
import type { GameSettings } from './settings.ts';
import type { Board, Mark, Position } from './types.ts';
import { hasWinAt } from './winCheck.ts';

export interface GameState {
  settings: GameSettings;
  board: Board;
  /** Moves in the order they were played. */
  moves: Position[];
  /** Whose mark goes next. */
  turn: Mark;
  /** Who opened this round. Alternates on restart. */
  starter: Mark;
  winner: Mark | null;
  isDraw: boolean;
}

export type IllegalMoveReason = 'finished' | 'out-of-bounds' | 'occupied';

export type MoveResult = { ok: true; state: GameState } | { ok: false; reason: IllegalMoveReason };

export function otherMark(mark: Mark): Mark {
  return mark === 'X' ? 'O' : 'X';
}

export function createGame(settings: GameSettings, starter: Mark = 'X'): GameState {
  return {
    settings,
    board: createBoard(settings.rows, settings.cols),
    moves: [],
    turn: starter,
    starter,
    winner: null,
    isDraw: false,
  };
}

export function isFinished(state: GameState): boolean {
  return state.winner !== null || state.isDraw;
}

/** Number of marks a player has on the board. Marks never move, so this is the number of moves. */
export function countMovesBy(state: GameState, mark: Mark): number {
  return state.board.flat().filter((cell) => cell === mark).length;
}

/**
 * Plays the current player's mark at `pos`. Returns a new state, or the reason the move is illegal.
 * The old state is never changed.
 */
export function playMove(state: GameState, pos: Position): MoveResult {
  if (isFinished(state)) {
    return { ok: false, reason: 'finished' };
  }
  const { rows, cols } = state.settings;
  if (pos.row < 0 || pos.row >= rows || pos.col < 0 || pos.col >= cols) {
    return { ok: false, reason: 'out-of-bounds' };
  }
  if (state.board[pos.row][pos.col] !== null) {
    return { ok: false, reason: 'occupied' };
  }

  const mark = state.turn;
  const board = state.board.map((row) => [...row]);
  board[pos.row][pos.col] = mark;

  const won = hasWinAt(board, pos, state.settings.winLength);
  return {
    ok: true,
    state: {
      settings: state.settings,
      board,
      moves: [...state.moves, pos],
      turn: otherMark(mark),
      starter: state.starter,
      winner: won ? mark : null,
      isDraw: !won && isBoardFull(board),
    },
  };
}

/** A new round with the same settings. The other player opens. */
export function restartGame(state: GameState): GameState {
  return createGame(state.settings, otherMark(state.starter));
}
