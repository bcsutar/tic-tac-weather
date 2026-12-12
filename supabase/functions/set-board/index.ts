// set-board: the host (X) chooses the board once the friend has joined. The game then starts.
import {
  authenticate,
  fail,
  json,
  loadRoom,
  markFor,
  readBody,
  serveWithCors,
} from '../_shared/online.ts';
import { maxWinLength, MAX_SIZE, MIN_SIZE } from '../../../src/core/settings.ts';

const isSize = (n: unknown): n is number =>
  Number.isInteger(n) && (n as number) >= MIN_SIZE && (n as number) <= MAX_SIZE;

serveWithCors('set-board', async (req) => {
  const body = await readBody(req);
  if (body instanceof Response) return body;
  const caller = await authenticate(req);
  if (caller instanceof Response) return caller;

  const code = typeof body.code === 'string' ? body.code : '';
  const { rows, cols, winLength } = body;
  if (!isSize(rows) || !isSize(cols)) return fail('rows and cols must be 3 to 30', 400);
  if (
    !Number.isInteger(winLength) ||
    (winLength as number) < 3 ||
    (winLength as number) > maxWinLength(rows, cols)
  ) {
    return fail('winLength is out of range for this board', 400);
  }

  const room = await loadRoom(caller.admin, code);
  if (room === null) return fail('No room with that code', 404);
  if (markFor(room, caller.userId) !== 'X') return fail('Only the host chooses the board', 403);
  if (room.status !== 'setup' || room.o_user === null)
    return fail('Wait for your friend to join', 409);

  const { error } = await caller.admin
    .from('rooms')
    .update({
      rows,
      cols,
      win_length: winLength,
      status: 'playing',
      turn: 'X',
      last_activity: new Date().toISOString(),
    })
    .eq('code', code)
    .eq('status', 'setup');
  if (error) return fail(error.message, 500);
  return json({ ok: true });
});
