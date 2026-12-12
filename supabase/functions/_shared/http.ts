// Shared by the Edge Functions: JSON replies, CORS, failure logging, and the streak lookup.
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** Headers that let the browser call the functions from the app's own origin. */
export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

/** Logs a failed request with the function name and the reason. Never log keys or player data. */
export function logFailure(name: string, reason: string): void {
  console.error(`[${name}] ${reason}`);
}

/**
 * Serves a function with CORS: answers the browser's preflight check, adds the headers to every
 * response, and logs every failed response with its reason. Each function uses this, not Deno.serve.
 */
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
