/* Saves a finished computer game through the submit-score Edge Function.
   The browser sends the moves only; the server works out the result and the score. */
import type { Mark, Position } from '../core/types';
import type { Opponent } from '../core/score';
import { ensureSignedIn } from './auth';
import { supabase } from './supabase';

export interface SubmitPayload {
  rows: number;
  cols: number;
  winLength: number;
  starter: Mark;
  difficulty: Exclude<Opponent, 'human'>;
  playerName: string;
  /** The O player's name. Only used for same-screen games, where O can win. */
  opponentName: string;
  moves: Position[];
}

export interface SubmitResult {
  result: 'win' | 'loss' | 'draw';
  score: number | null;
}

export async function submitScore(payload: SubmitPayload): Promise<SubmitResult> {
  await ensureSignedIn();
  if (supabase === null) throw new Error('Supabase is not configured');
  const { data, error } = await supabase.functions.invoke<SubmitResult>('submit-score', {
    body: payload,
  });
  if (error) throw new Error(error.message);
  if (!data) throw new Error('No answer from the server');
  return data;
}
