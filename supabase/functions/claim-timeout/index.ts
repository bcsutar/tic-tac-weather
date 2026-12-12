// claim-timeout: if the other player has been gone for RECONNECT_SECONDS, this player wins.
import {
  authenticate,
  fail,
  finishRoom,
  json,
  loadMoves,
  loadRoom,
  markFor,
  readBody,
  RECONNECT_SECONDS,
  stateFromMoves,
  serveWithCors,
} from '../_shared/online.ts';
import { otherMark } from '../../../src/core/game.ts';

serveWithCors('claim-timeout', async (req) => {
  const body = await readBody(req);
  if (body instanceof Response) return body;
  const caller = await authenticate(req);
  if (caller instanceof Response) return caller;

  const code = typeof body.code === 'string' ? body.code : '';
  const room = await loadRoom(caller.admin, code);
  if (room === null) return fail('No room with that code', 404);
  const mark = markFor(room, caller.userId);
  if (mark === null) return fail('You are not in this room', 403);
  if (room.status !== 'playing') return fail('The game is not running', 409);

  const opponentMark = otherMark(mark);
  const opponentSeen = opponentMark === 'X' ? room.x_seen : room.o_seen;
  const gone =
    opponentSeen === null ||
    Date.now() - new Date(opponentSeen).getTime() > RECONNECT_SECONDS * 1000;
  if (!gone) return fail('The other player is still connected', 409);

  const moves = await loadMoves(caller.admin, code);
  const state = stateFromMoves(room, moves);
  if (state === null) return fail('The saved game is damaged', 500);
  const finished = { ...state, winner: mark };

  await caller.admin
    .from('rooms')
    .update({ status: 'finished', winner: mark, last_activity: new Date().toISOString() })
    .eq('code', code);
  await finishRoom(caller.admin, room, finished, moves.length);
  return json({ ok: true, winner: mark });
});
