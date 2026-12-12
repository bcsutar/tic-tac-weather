// play-move: checks a move with the game rules, then saves it. Clients never write moves directly.
import {
  authenticate,
  fail,
  finishRoom,
  json,
  loadMoves,
  loadRoom,
  markFor,
  readBody,
  stateFromMoves,
  serveWithCors,
} from '../_shared/online.ts';
import { isFinished, otherMark, playMove } from '../../../src/core/game.ts';

serveWithCors('play-move', async (req) => {
  const body = await readBody(req);
  if (body instanceof Response) return body;
  const caller = await authenticate(req);
  if (caller instanceof Response) return caller;

  const code = typeof body.code === 'string' ? body.code : '';
  const { row, col } = body;
  if (!Number.isInteger(row) || !Number.isInteger(col))
    return fail('row and col must be whole numbers', 400);

  const room = await loadRoom(caller.admin, code);
  if (room === null) return fail('No room with that code', 404);
  const mark = markFor(room, caller.userId);
  if (mark === null) return fail('You are not in this room', 403);
  if (room.status !== 'playing') return fail('The game is not running', 409);
  if (room.turn !== mark) return fail('Not your turn', 409);

  const moves = await loadMoves(caller.admin, code);
  const state = stateFromMoves(room, moves);
  if (state === null) return fail('The saved game is damaged', 500);

  const result = playMove(state, { row: row as number, col: col as number });
  if (!result.ok) return fail(`Illegal move: ${result.reason}`, 400);
  const next = result.state;

  const { error: moveError } = await caller.admin.from('room_moves').insert({
    room_code: code,
    idx: moves.length,
    row,
    col,
    mark,
  });
  // Two moves at once: the second one hits the primary key and is refused.
  if (moveError) return fail('Someone else just moved, try again', 409);

  const now = new Date().toISOString();
  const update: Record<string, unknown> = {
    turn: otherMark(mark),
    last_activity: now,
    x_seen: mark === 'X' ? now : room.x_seen,
    o_seen: mark === 'O' ? now : room.o_seen,
  };
  if (isFinished(next)) {
    update.status = 'finished';
    update.winner = next.winner;
    update.is_draw = next.isDraw;
  }
  await caller.admin.from('rooms').update(update).eq('code', code);

  if (isFinished(next)) await finishRoom(caller.admin, room, next, moves.length + 1);

  return json({ ok: true, finished: isFinished(next), winner: next.winner, isDraw: next.isDraw });
});
