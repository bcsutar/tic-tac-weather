import { useCallback, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { SessionContext } from './session';
import type { Draft, Session, SessionValue } from './session';

const INITIAL_DRAFT: Draft = {
  mode: null,
  names: { X: '', O: '' },
  difficulty: 'medium',
  settings: { rows: 3, cols: 3, winLength: 3 },
};

/** The current game is kept for the browser tab, so a page refresh does not lose it. */
const SESSION_KEY = 'tic-tac-weather.session';

function readStoredSession(): Session | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function storeSession(session: Session | null): void {
  try {
    if (session === null) window.sessionStorage.removeItem(SESSION_KEY);
    else window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Storage can be blocked; the game then only survives within this page.
  }
}

function toSession(draft: Draft): Session | null {
  if (draft.mode === null) return null;
  const names = { ...draft.names };
  if (draft.mode === 'computer') {
    names.O = `CPU (${draft.difficulty})`;
  }
  return {
    mode: draft.mode,
    names,
    difficulty: draft.difficulty,
    settings: draft.settings,
  };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>(INITIAL_DRAFT);
  const [session, setSessionState] = useState<Session | null>(readStoredSession);

  // Stable functions: a component can call them from an effect without the effect running again.
  const setSession = useCallback((next: Session | null) => {
    storeSession(next);
    setSessionState(next);
  }, []);

  const updateDraft = useCallback(
    (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch })),
    [],
  );

  const startGame = useCallback(() => {
    const next = toSession(draft);
    if (next === null) return false;
    setSession(next);
    return true;
  }, [draft, setSession]);

  const value = useMemo<SessionValue>(
    () => ({ draft, updateDraft, session, startGame }),
    [draft, updateDraft, session, startGame],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
