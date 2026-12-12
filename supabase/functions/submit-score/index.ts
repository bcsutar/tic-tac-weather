// submit-score: saves a finished computer game.
// The browser sends the moves, never a score. The server replays the moves with the same rules
// as the game (src/core), works out the winner and the score, and writes the result.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { previousWinStreak, serveWithCors } from '../_shared/online.ts';
import { replayGame } from '../../../src/core/replay.ts';
import { isValidSettings } from '../../../src/core/settings.ts';
import { scoreGame } from '../../../src/core/gameScore.ts';
import type { Opponent } from '../../../src/core/score.ts';
import type { Mark, Position } from '../../../src/core/types.ts';

const DIFFICULTIES = ['easy', 'medium', 'hard', 'local'] as const;
const NAME_MAX = 16;

interface Payload {
  rows: number;
  cols: number;
  winLength: number;
  starter: Mark;
  difficulty: Opponent;
  playerName: string;
  opponentName?: string;
  moves: Position[];
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** Checks the shape of the request. Returns an error message, or null when it is fine. */
function checkPayload(value: unknown): string | null {
  if (typeof value !== 'object' || value === null) return 'Body must be an object';
  const p = value as Record<string, unknown>;
  if (!Number.isInteger(p.rows) || !Number.isInteger(p.cols))
    return 'rows and cols must be whole numbers';
  if (!Number.isInteger(p.winLength)) return 'winLength must be a whole number';
  // Checked before anything is replayed, so a huge board or a short line is refused at once.
  if (
    !isValidSettings({
      rows: p.rows as number,
      cols: p.cols as number,
      winLength: p.winLength as number,
    })
  )
    return 'board size or win length is out of range';
  if (p.starter !== 'X' && p.starter !== 'O') return 'starter must be X or O';
  if (!DIFFICULTIES.includes(p.difficulty as (typeof DIFFICULTIES)[number])) {
    return 'difficulty must be easy, medium, hard or local';
  }
  if (typeof p.playerName !== 'string' || p.playerName.trim() === '')
    return 'playerName is required';
  if (p.playerName.length > NAME_MAX) return 'playerName is too long';
  if (p.difficulty === 'local') {
    if (typeof p.opponentName !== 'string' || p.opponentName.trim() === '')
      return 'opponentName is required for a same-screen game';
    if (p.opponentName.length > NAME_MAX) return 'opponentName is too long';
  }
  // A game cannot have more moves than the board has cells.
  if (!Array.isArray(p.moves) || p.moves.length > (p.rows as number) * (p.cols as number))
    return 'moves must be a list, with no more moves than the board has cells';
  for (const move of p.moves) {
    const m = move as Record<string, unknown>;
    if (!Number.isInteger(m?.row) || !Number.isInteger(m?.col))
      return 'each move needs row and col';
  }
  return null;
}

serveWithCors('submit-score', async (req) => {
  if (req.method !== 'POST') return json({ error: 'Use POST' }, 405);

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return json({ error: 'Sign in first' }, 401);

  const url = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  // Who is sending this? The user id comes from the verified session, never from the body.
  const asUser = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } } });
  const { data: userData, error: userError } = await asUser.auth.getUser();
  if (userError || !userData.user) return json({ error: 'Sign in first' }, 401);
  const userId = userData.user.id;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Body must be JSON' }, 400);
  }
  const problem = checkPayload(body);
  if (problem) return json({ error: problem }, 400);
  const payload = body as Payload;

  const settings = { rows: payload.rows, cols: payload.cols, winLength: payload.winLength };
  const replay = replayGame(settings, payload.starter, payload.moves);
  if (!replay.ok) return json({ error: `Game is not valid: ${replay.reason}` }, 400);

  const winner = replay.state.winner;
  const isLocal = payload.difficulty === 'local';
  // On one screen, both players can win, and each win is saved under the winner's name.
  // The losing side has no row of its own.
  const result = winner === null ? 'draw' : winner === 'X' || isLocal ? 'win' : 'loss';
  const name = isLocal && winner === 'O' ? payload.opponentName!.trim() : payload.playerName.trim();

  const admin = createClient(url, serviceKey);
  let score: number | null = null;
  if (result === 'win') {
    // A same-screen game shares one browser account, so its wins do not build a streak.
    const streak = isLocal ? 1 : (await previousWinStreak(admin, userId)) + 1;
    score = scoreGame(replay.state, payload.difficulty, winner ?? 'X', streak)?.total ?? null;
  }

  const { error: insertError } = await admin.from('games').insert({
    user_id: userId,
    player_name: name,
    rows: payload.rows,
    cols: payload.cols,
    win_length: payload.winLength,
    opponent: payload.difficulty,
    result,
    moves: payload.moves.length,
    score,
  });
  if (insertError) return json({ error: insertError.message }, 500);

  return json({ result, score });
});
