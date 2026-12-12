/* Players sign in anonymously: they get an account without an email, and scores and rooms belong to it. */
import { supabase } from './supabase';

export async function ensureSignedIn(): Promise<void> {
  if (supabase === null) throw new Error('Supabase is not configured');
  const { data } = await supabase.auth.getSession();
  if (data.session) return;
  const { error } = await supabase.auth.signInAnonymously();
  if (error) throw new Error(error.message);
}
