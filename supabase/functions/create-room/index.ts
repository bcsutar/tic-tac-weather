// create-room: opens a room for the signed-in player (host, X). The board is chosen later, by set-board.
import {
  authenticate,
  cleanName,
  expireOldRooms,
  fail,
  json,
  newRoomCode,
  readBody,
  serveWithCors,
} from '../_shared/online.ts';

serveWithCors('create-room', async (req) => {
  const body = await readBody(req);
  if (body instanceof Response) return body;
  const caller = await authenticate(req);
  if (caller instanceof Response) return caller;

  const playerName = cleanName(body.playerName);
  if (playerName === null) return fail('playerName is required (1 to 16 characters)', 400);

  await expireOldRooms(caller.admin);
  const code = await newRoomCode(caller.admin);
  if (code === null) return fail('Could not make a room code, try again', 503);

  const { error } = await caller.admin.from('rooms').insert({
    code,
    status: 'waiting',
    rows: 3,
    cols: 3,
    win_length: 3,
    x_user: caller.userId,
    x_name: playerName,
  });
  if (error) return fail(error.message, 500);
  return json({ code, mark: 'X' });
});
