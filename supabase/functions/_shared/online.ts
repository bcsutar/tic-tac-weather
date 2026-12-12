// Shared by the online-room functions. The game rules come from src/core, so the server and the
// browser agree on what a legal move is.
import { createClient } from 'npm:@supabase/supabase-js@2';
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { createGame, playMove } from '../../../src/core/game.ts';
import type { GameState } from '../../../src/core/game.ts';
import { scoreGame } from '../../../src/core/gameScore.ts';
import type { Mark, Position } from '../../../src/core/types.ts';

/** A room with no moves for this long is deleted. */
export const ROOM_TTL_MINUTES = 30;
/** How long a player may be away before the other player can claim the win. */
export const RECONNECT_SECONDS = 120;
/** No 0, 1, I or O, so codes are easy to read out loud. */
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export interface RoomRow {
  code: string;
  status: 'waiting' | 'playing' | 'finished';
  rows: number;
  cols: number;
  win_length: number;
  x_user: string;
  o_user: string | null;
  x_name: string;
  o_name: string | null;
  turn: Mark;
  winner: Mark | null;
  is_draw: boolean;
  x_seen: string;
  o_seen: string | null;
  last_activity: string;
}

export interface MoveRow {
  room_code: string;
  idx: number;
  row: number;
  col: number;
  mark: Mark;
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function fail(message: string, status: number): Response {
  return json({ error: message }, status);
}

/** Reads the JSON body. Returns a Response with the error if it is not valid JSON. */
export async function readBody(req: Request): Promise<Record<string, unknown> | Response> {
  if (req.method !== 'POST') return fail('Use POST', 405);
  try {
    const body = await req.json();
    if (typeof body !== 'object' || body === null) return fail('Body must be an object', 400);
    return body as Record<string, unknown>;
  } catch {
    return fail('Body must be JSON', 400);
  }
}

export function cleanName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length >= 1 && trimmed.length <= 16 ? trimmed : null;
}

export interface Caller {
  userId: string;
  admin: SupabaseClient;
}

/** Checks the signed-in user. Returns a Response if they are not signed in. */
export async function authenticate(req: Request): Promise<Caller | Response> {
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return fail('Sign in first', 401);
  const url = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  const asUser = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } } });
  const { data, error } = await asUser.auth.getUser();
  if (error || !data.user) return fail('Sign in first', 401);
  return { userId: data.user.id, admin: createClient(url, serviceKey) };
}

function randomCode(): string {
  const bytes = new Uint32Array(4);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (n) => CODE_CHARS[n % CODE_CHARS.length]).join('');
}

/** A new room code that is not used yet. */
export async function newRoomCode(admin: SupabaseClient): Promise<string | null> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = randomCode();
    const { data } = await admin.from('rooms').select('code').eq('code', code).maybeSingle();
    if (data === null) return code;
  }
  return null;
}

/** Deletes rooms nobody has touched for ROOM_TTL_MINUTES. Their moves go with them. */
export async function expireOldRooms(admin: SupabaseClient): Promise<void> {
  const cutoff = new Date(Date.now() - ROOM_TTL_MINUTES * 60_000).toISOString();
  await admin.from('rooms').delete().lt('last_activity', cutoff);
}

export async function loadRoom(admin: SupabaseClient, code: string): Promise<RoomRow | null> {
  const { data } = await admin.from('rooms').select('*').eq('code', code).maybeSingle();
  return (data as RoomRow | null) ?? null;
}

export async function loadMoves(admin: SupabaseClient, code: string): Promise<MoveRow[]> {
  const { data } = await admin
    .from('room_moves')
    .select('room_code, idx, row, col, mark')
    .eq('room_code', code)
    .order('idx', { ascending: true });
  return (data as MoveRow[] | null) ?? [];
}

/** The mark this user plays in the room, or null if they are not in it. */
export function markFor(room: RoomRow, userId: string): Mark | null {
  if (room.x_user === userId) return 'X';
  if (room.o_user === userId) return 'O';
  return null;
}

/** Rebuilds the game from the saved moves, using the rules. Null if a saved move is not legal. */
export function stateFromMoves(room: RoomRow, moves: MoveRow[]): GameState | null {
  let state = createGame({ rows: room.rows, cols: room.cols, winLength: room.win_length }, 'X');
  for (const move of moves) {
    const result = playMove(state, { row: move.row, col: move.col });
    if (!result.ok) return null;
    state = result.state;
  }
  return state;
}

/** Wins in a row before the newest game, counting back from the most recent one. */
export async function previousWinStreak(admin: SupabaseClient, userId: string): Promise<number> {
  const { data } = await admin
    .from('games')
    .select('result')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  let streak = 0;
  for (const row of (data ?? []) as { result: string }[]) {
    if (row.result !== 'win') break;
    streak += 1;
  }
  return streak;
}

/** Ends the room and saves one game row for each player, each under their own user id. */
export async function finishRoom(
  admin: SupabaseClient,
  room: RoomRow,
  state: GameState,
  moveCount: number,
): Promise<void> {
  if (room.o_user === null) return;
  const players: { mark: Mark; userId: string; name: string }[] = [
    { mark: 'X', userId: room.x_user, name: room.x_name },
    { mark: 'O', userId: room.o_user, name: room.o_name ?? 'Player O' },
  ];

  const rows = [];
  for (const player of players) {
    const result = state.winner === null ? 'draw' : state.winner === player.mark ? 'win' : 'loss';
    let score: number | null = null;
    if (result === 'win') {
      const streak = (await previousWinStreak(admin, player.userId)) + 1;
      score = scoreGame(state, 'human', player.mark, streak)?.total ?? null;
    }
    rows.push({
      user_id: player.userId,
      player_name: player.name,
      rows: room.rows,
      cols: room.cols,
      win_length: room.win_length,
      opponent: 'human',
      result,
      moves: moveCount,
      score,
    });
  }
  await admin.from('games').insert(rows);
}

export type { Position };

/** Headers that let the browser call the functions from the app's own origin. */
export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

/**
 * Serves a function with CORS: answers the browser's preflight check, and adds the headers to
 * every response. Each function uses this instead of Deno.serve.
 */
/** Logs a failed request with the function name and the reason. Never log keys or player data. */
export function logFailure(name: string, reason: string): void {
  console.error(`[${name}] ${reason}`);
}

/** Wraps a function: adds the CORS headers, and logs every failed response with its reason. */
export function serveWithCors(name: string, handler: (req: Request) => Promise<Response>): void {
  Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });
    let res: Response;
    let crashed = false;
    try {
      res = await handler(req);
    } catch (cause) {
      const reason = cause instanceof Error ? cause.message : String(cause);
      logFailure(name, `500: unexpected error: ${reason}`);
      res = json({ error: 'Something went wrong' }, 500);
      crashed = true;
    }
    // A crash is already logged above; every other failed response is logged here, once.
    if (res.status >= 400 && !crashed) {
      const body = (await res
        .clone()
        .json()
        .catch(() => null)) as { error?: unknown } | null;
      const reason = typeof body?.error === 'string' ? body.error : 'no reason given';
      logFailure(name, `${res.status}: ${reason}`);
    }
    const headers = new Headers(res.headers);
    for (const [name, value] of Object.entries(CORS_HEADERS)) headers.set(name, value);
    return new Response(res.body, { status: res.status, headers });
  });
}
