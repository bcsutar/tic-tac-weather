// join-room: the friend joins with the room code. The host then chooses the board.
import {
  authenticate,
  cleanName,
  expireOldRooms,
  fail,
  json,
  loadRoom,
  markFor,
  readBody,
  serveWithCors,
} from '../_shared/online.ts';

serveWithCors('join-room', async (req) => {
  const body = await readBody(req);
  if (body instanceof Response) return body;
  const caller = await authenticate(req);
  if (caller instanceof Response) return caller;

  const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
  const playerName = cleanName(body.playerName);
  if (!/^[A-HJ-NP-Z2-9]{4}$/.test(code)) return fail('Room codes are 4 letters or digits', 400);
  if (playerName === null) return fail('playerName is required (1 to 16 characters)', 400);

  await expireOldRooms(caller.admin);
  const room = await loadRoom(caller.admin, code);
  if (room === null) return fail('No room with that code', 404);

  // Coming back to a room you are already in is fine.
  const existing = markFor(room, caller.userId);
  if (existing) return json({ code, mark: existing });

  if (room.status !== 'waiting' || room.o_user !== null) {
    return fail('This room is full or finished', 409);
  }

  const now = new Date().toISOString();
  const { error } = await caller.admin
    .from('rooms')
    .update({
      o_user: caller.userId,
      o_name: playerName,
      o_seen: now,
      status: 'setup',
      last_activity: now,
    })
    .eq('code', code)
    .eq('status', 'waiting')
    .is('o_user', null);
  if (error) return fail(error.message, 500);
  return json({ code, mark: 'O' });
});
