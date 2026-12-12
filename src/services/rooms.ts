/* Online rooms. Every change goes through an Edge Function, which checks the rules on the server.
   The browser only reads: its own room and moves, and gets told about changes through Realtime. */
import { FunctionsHttpError } from '@supabase/supabase-js';
import type { Mark, Position } from '../core/types';
import { ensureSignedIn } from './auth';
import { supabase } from './supabase';

export interface RoomRecord {
  code: string;
  status: 'waiting' | 'playing' | 'finished';
  rows: number;
  cols: number;
  win_length: number;
  o_user: string | null;
  x_name: string;
  o_name: string | null;
  turn: Mark;
  winner: Mark | null;
  is_draw: boolean;
  x_seen: string;
  o_seen: string | null;
}

export interface MoveRecord {
  idx: number;
  row: number;
  col: number;
  mark: Mark;
}

export interface JoinedRoom {
  code: string;
  mark: Mark;
}

function client() {
  if (supabase === null) throw new Error('Supabase is not configured');
  return supabase;
}

/** The message the server sent with an error, or the generic one. */
async function errorText(error: unknown): Promise<string> {
  if (error instanceof FunctionsHttpError) {
    const body = (await error.context.json().catch(() => null)) as { error?: string } | null;
    if (body?.error) return body.error;
  }
  return error instanceof Error ? error.message : 'Something went wrong';
}

async function call<T>(name: string, body: Record<string, unknown>): Promise<T> {
  await ensureSignedIn();
  const { data, error } = await client().functions.invoke<T>(name, { body });
  if (error) throw new Error(await errorText(error));
  if (!data) throw new Error('No answer from the server');
  return data;
}

/** The host opens a room. The board is chosen later, once a friend has joined. */
export function createRoom(playerName: string): Promise<JoinedRoom> {
  return call<JoinedRoom>('create-room', { playerName });
}

/** The host chooses the board. Only allowed once the friend has joined. */
export async function setBoard(
  code: string,
  rows: number,
  cols: number,
  winLength: number,
): Promise<void> {
  await call('set-board', { code, rows, cols, winLength });
}

export function joinRoom(code: string, playerName: string): Promise<JoinedRoom> {
  return call<JoinedRoom>('join-room', { code, playerName });
}

export async function playMove(code: string, pos: Position): Promise<void> {
  await call('play-move', { code, row: pos.row, col: pos.col });
}

export async function pingRoom(code: string): Promise<void> {
  await call('ping-room', { code });
}

export async function claimTimeout(code: string): Promise<void> {
  await call('claim-timeout', { code });
}

export async function fetchRoom(code: string): Promise<RoomRecord | null> {
  const { data, error } = await client()
    .from('rooms')
    .select(
      'code, status, rows, cols, win_length, o_user, x_name, o_name, turn, winner, is_draw, x_seen, o_seen',
    )
    .eq('code', code)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as RoomRecord | null) ?? null;
}

export async function fetchMoves(code: string): Promise<MoveRecord[]> {
  const { data, error } = await client()
    .from('room_moves')
    .select('idx, row, col, mark')
    .eq('room_code', code)
    .order('idx', { ascending: true });
  if (error) throw new Error(error.message);
  return (data as MoveRecord[] | null) ?? [];
}

/** Calls onChange whenever the room or its moves change. Returns a function that stops listening. */
export function subscribeToRoom(code: string, onChange: () => void): () => void {
  const channel = client()
    .channel(`room-${code}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'rooms', filter: `code=eq.${code}` },
      onChange,
    )
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'room_moves', filter: `room_code=eq.${code}` },
      onChange,
    )
    .subscribe();
  return () => {
    void client().removeChannel(channel);
  };
}
