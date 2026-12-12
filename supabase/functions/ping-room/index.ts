// ping-room: "I am still here". Players send this every 20 seconds while in a room.
import {
  authenticate,
  fail,
  json,
  loadRoom,
  markFor,
  readBody,
  serveWithCors,
} from '../_shared/online.ts';

serveWithCors('ping-room', async (req) => {
  const body = await readBody(req);
  if (body instanceof Response) return body;
  const caller = await authenticate(req);
  if (caller instanceof Response) return caller;

  const code = typeof body.code === 'string' ? body.code : '';
  const room = await loadRoom(caller.admin, code);
  if (room === null) return fail('No room with that code', 404);
  const mark = markFor(room, caller.userId);
  if (mark === null) return fail('You are not in this room', 403);

  const now = new Date().toISOString();
  const update = mark === 'X' ? { x_seen: now } : { o_seen: now };
  await caller.admin.from('rooms').update(update).eq('code', code);
  return json({ ok: true, status: room.status, turn: room.turn });
});
