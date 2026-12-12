import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Button } from '../../components/atoms/Button';
import { RoomCode } from '../../components/organisms/RoomCode';
import { TextField } from '../../components/molecules/TextField';
import { ScreenShell } from '../../components/templates/ScreenShell';
import { useChrome } from '../../hooks/chrome';
import { useSession } from '../../hooks/session';
import { useSoundEffect } from '../../hooks/useSoundEffect';
import { useWaitingRoom } from '../../hooks/useWaitingRoom';
import { createRoom, fetchRoom, joinRoom } from '../../services/rooms';
import styles from '../Pages.module.css';

const CODE_PATTERN = /^[A-HJ-NP-Z2-9]{4}$/;

export function RoomPage() {
  const navigate = useNavigate();
  const chrome = useChrome();
  const { draft, updateDraft, startOnline } = useSession();
  const playSoundEffect = useSoundEffect();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const myRoom = draft.room;
  const room = useWaitingRoom(myRoom?.code ?? null);

  // The friend starts the game as soon as the host has chosen the board. Runs once.
  const joinerWaiting = myRoom !== null && myRoom.mark === 'O';
  const gameStarted = room?.status === 'playing';
  const startedRef = useRef(false);
  useEffect(() => {
    if (!joinerWaiting || !gameStarted || room === null || startedRef.current) return;
    startedRef.current = true;
    const names = { X: room.x_name, O: room.o_name ?? draft.names.X };
    startOnline(
      { code: room.code, mark: 'O' },
      { rows: room.rows, cols: room.cols, winLength: room.win_length },
      names,
    );
    navigate('/game');
  }, [joinerWaiting, gameStarted, room, draft.names.X, startOnline, navigate]);

  if (draft.mode !== 'online') return <Navigate to="/mode" replace />;

  const name = draft.names.X.trim();

  const startRoom = async () => {
    setBusy(true);
    setError(null);
    try {
      const created = await createRoom(name);
      playSoundEffect('click');
      updateDraft({ room: { code: created.code, mark: created.mark } });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create the room');
    } finally {
      setBusy(false);
    }
  };

  const joinGame = async () => {
    const cleaned = code.trim().toUpperCase();
    if (!CODE_PATTERN.test(cleaned)) {
      setError('Room codes are 4 letters or digits');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const joined = await joinRoom(cleaned, name);
      // Now that we are in the room, the server lets us read it.
      const details = await fetchRoom(joined.code);
      if (details === null) throw new Error('The room could not be opened');
      playSoundEffect('click');
      updateDraft({ room: { code: joined.code, mark: joined.mark } });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not join the room');
    } finally {
      setBusy(false);
    }
  };

  const steps = ['Mode', 'Players', 'Room', 'Board'];

  // Not in a room yet: start one, or join a friend's.
  if (myRoom === null) {
    return (
      <ScreenShell {...chrome} steps={steps} currentStep={2}>
        <h1 className={styles.heading}>Start or join a room</h1>
        <div className={styles.cards}>
          <div className={styles.playerCard}>
            <div className={styles.cardName}>Start a room</div>
            <p className={styles.message}>You get a code to share. Then you choose the board.</p>
            <Button disabled={busy || name === ''} onClick={startRoom}>
              {busy ? 'Opening…' : 'Create room'}
            </Button>
          </div>
          <div className={styles.playerCard}>
            <div className={styles.cardName}>Join a friend</div>
            <TextField
              label="Room code"
              value={code}
              placeholder="ABCD"
              maxLength={4}
              onValueChange={(value) => setCode(value.toUpperCase())}
            />
            <Button disabled={busy || code.trim().length !== 4 || name === ''} onClick={joinGame}>
              {busy ? 'Joining…' : 'Join'}
            </Button>
          </div>
        </div>
        {error && (
          <p className={styles.message} role="alert">
            {error}
          </p>
        )}
        <Button variant="secondary" onClick={() => navigate('/players')}>
          Back
        </Button>
      </ScreenShell>
    );
  }

  // In the room as the host: the friend is either still missing or has joined.
  if (myRoom.mark === 'X') {
    const friendJoined = room?.o_user !== null && room?.o_user !== undefined;
    return (
      <ScreenShell {...chrome} steps={steps} currentStep={2}>
        <h1 className={styles.heading}>Your room is ready</h1>
        <div className={styles.panel}>
          <p className={styles.message}>Share this code with a friend:</p>
          <RoomCode code={myRoom.code} />
          {friendJoined ? (
            <p className={styles.joined} role="status">
              <span className={styles.dot} aria-hidden="true" />
              {room?.o_name ?? 'Your friend'} joined. You are in the room together.
            </p>
          ) : (
            <p className={styles.waiting} role="status">
              <span className={styles.dot} aria-hidden="true" />
              Waiting for an opponent…
            </p>
          )}
          <Button disabled={!friendJoined} onClick={() => navigate('/setup')}>
            Choose the board
          </Button>
        </div>
        <Button variant="secondary" onClick={() => navigate('/players')}>
          Back
        </Button>
      </ScreenShell>
    );
  }

  // In the room as the friend: waiting for the host to choose the board.
  return (
    <ScreenShell {...chrome} steps={steps} currentStep={2}>
      <h1 className={styles.heading}>You are in the room</h1>
      <div className={styles.panel}>
        <p className={styles.message}>Room code:</p>
        <RoomCode code={myRoom.code} />
        <p className={styles.joined} role="status">
          <span className={styles.dot} aria-hidden="true" />
          Waiting for the host to choose the board…
        </p>
      </div>
    </ScreenShell>
  );
}
