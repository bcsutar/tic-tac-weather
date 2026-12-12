import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../../components/atoms/Button';
import { PlayerPlate } from '../../components/molecules/PlayerPlate';
import { RoomCode } from '../../components/organisms/RoomCode';
import { Board } from '../../components/organisms/Board';
import { Confetti } from '../../components/organisms/Confetti';
import { InfoPanel } from '../../components/organisms/InfoPanel';
import { ResultModal } from '../../components/organisms/ResultModal';
import { ScreenShell } from '../../components/templates/ScreenShell';
import { useChrome } from '../../hooks/chrome';
import { useOnlineGame } from '../../hooks/useOnlineGame';
import { useSoundEffect } from '../../hooks/useSoundEffect';
import type { OnlineRoom } from '../../hooks/session';
import type { GameSettings } from '../../core/settings';
import type { Mark } from '../../core/types';
import styles from '../Pages.module.css';

export interface OnlineGameProps {
  room: OnlineRoom;
  settings: GameSettings;
}

export function OnlineGame({ room, settings }: OnlineGameProps) {
  const navigate = useNavigate();
  const chrome = useChrome();
  const playSoundEffect = useSoundEffect();
  const game = useOnlineGame(room.code, room.mark, settings);
  const [dismissed, setDismissed] = useState(false);

  const state = game.state;
  // The names come from the room, which the server keeps up to date.
  const names: Record<Mark, string> = {
    X: game.room?.x_name ?? '...',
    O: game.room?.o_name ?? 'Waiting…',
  };
  const finished = state !== null && (state.winner !== null || state.isDraw);
  const myTurn = state !== null && !finished && state.turn === room.mark;

  // Sounds for the end of the game, from this player's point of view.
  const winner = state?.winner ?? null;
  const isDraw = state?.isDraw ?? false;
  useEffect(() => {
    if (winner !== null) {
      playSoundEffect(winner === room.mark ? 'win' : 'lose');
    } else if (isDraw) {
      playSoundEffect('draw');
    }
    // Only when the result changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winner, isDraw]);

  if (game.loading) {
    return (
      <ScreenShell {...chrome}>
        <p className={styles.message}>Connecting to the room…</p>
      </ScreenShell>
    );
  }

  if (game.room === null || state === null) {
    return (
      <ScreenShell {...chrome}>
        <p className={styles.message} role="alert">
          {game.error ?? 'This room is not available.'}
        </p>
        <Button variant="secondary" onClick={() => navigate('/')}>
          Home
        </Button>
      </ScreenShell>
    );
  }

  if (!game.opponentJoined) {
    return (
      <ScreenShell {...chrome}>
        <h1 className={styles.heading}>Your room is ready</h1>
        <div className={styles.panel}>
          <p className={styles.message}>Share this code with a friend:</p>
          <RoomCode code={room.code} />
          <p className={styles.message} role="status">
            Waiting for an opponent…
          </p>
        </div>
        <Button variant="secondary" onClick={() => navigate('/')}>
          Quit
        </Button>
      </ScreenShell>
    );
  }

  const bannerText = finished
    ? 'Game over'
    : game.opponentGone
      ? 'Opponent is away'
      : myTurn
        ? 'Your turn'
        : `${names[state.turn]}'s turn`;

  const resultText =
    state.winner === null
      ? 'Nobody got the line. Run it back with a new room.'
      : 'Online games are saved to the Top 10 for both players.';

  return (
    <ScreenShell {...chrome}>
      <div className={styles.grid3}>
        <PlayerPlate
          mark="X"
          name={names.X}
          stats={room.mark === 'X' ? 'You' : 'Opponent'}
          active={!finished && state.turn === 'X'}
        />
        <div className={styles.banner} aria-live="polite">
          {bannerText}
        </div>
        <PlayerPlate
          mark="O"
          name={names.O}
          stats={room.mark === 'O' ? 'You' : 'Opponent'}
          active={!finished && state.turn === 'O'}
        />
      </div>

      {game.error && (
        <p className={styles.message} role="alert">
          {game.error}
        </p>
      )}

      <Board
        board={state.board}
        disabled={!myTurn}
        ghostMark={myTurn ? room.mark : undefined}
        onPlay={(row, col) => {
          playSoundEffect(room.mark === 'X' ? 'moveX' : 'moveO');
          void game.play({ row, col });
        }}
      />

      <InfoPanel
        items={[
          { label: 'Board', value: `${settings.rows}×${settings.cols}` },
          { label: 'To win', value: `${settings.winLength} in a row` },
          { label: 'Top 10', value: 'Yes' },
          { label: 'Weather', value: chrome.weather.label },
          { label: 'Opponent', value: 'Online' },
        ]}
      />

      <div className={styles.row}>
        {finished && dismissed && (
          <Button variant="secondary" onClick={() => setDismissed(false)}>
            Show result
          </Button>
        )}
        <Button variant="secondary" onClick={() => navigate('/')}>
          Quit
        </Button>
      </div>

      {winner === 'X' && <Confetti />}
      <ResultModal
        open={finished && !dismissed}
        onClose={() => setDismissed(true)}
        winnerMark={state.winner}
        winnerName={state.winner ? names[state.winner] : null}
        points={null}
        factors={[]}
        text={resultText}
        onTop10={() => navigate('/top10')}
      />
    </ScreenShell>
  );
}
