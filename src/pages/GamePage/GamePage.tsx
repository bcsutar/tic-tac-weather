import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Button } from '../../components/atoms/Button';
import { PixelIcon } from '../../components/atoms/PixelIcon';
import { PlayerPlate } from '../../components/molecules/PlayerPlate';
import { Board } from '../../components/organisms/Board';
import { Confetti } from '../../components/organisms/Confetti';
import { InfoPanel } from '../../components/organisms/InfoPanel';
import { ResultModal } from '../../components/organisms/ResultModal';
import type { Factor } from '../../components/organisms/ResultModal';
import { ScreenShell } from '../../components/templates/ScreenShell';
import { useChrome } from '../../hooks/chrome';
import { useGame } from '../../hooks/useGame';
import { useSoundEffect } from '../../hooks/useSoundEffect';
import { useSaveScore } from '../../hooks/useSaveScore';
import { useSession } from '../../hooks/session';
import type { Session } from '../../hooks/session';
import { isFinished } from '../../core/game';
import { scoreGame } from '../../core/gameScore';
import { OnlineGame } from './OnlineGame';
import styles from '../Pages.module.css';

export function GamePage() {
  const { session } = useSession();
  if (session === null) return <Navigate to="/" replace />;
  if (session.mode === 'online' && session.room !== null) {
    return <OnlineGame room={session.room} settings={session.settings} />;
  }
  return <GameView session={session} />;
}

function GameView({ session }: { session: Session }) {
  const navigate = useNavigate();
  const chrome = useChrome();
  const { state, tally, isComputerTurn, play, restart } = useGame(session);
  // Closing the popup only hides it; it comes back for the next round.
  const [dismissed, setDismissed] = useState(false);
  const playSoundEffect = useSoundEffect();
  const saveStatus = useSaveScore(session, state);

  const finished = isFinished(state);
  // Same-screen games pay the couch co-op factor, the same factor the server uses.
  const opponent =
    session.mode === 'computer'
      ? session.difficulty
      : session.mode === 'same-screen'
        ? 'local'
        : 'human';
  const breakdown = scoreGame(state, opponent);
  const computerWon = state.winner === 'O' && session.mode === 'computer';

  const factors: Factor[] = breakdown
    ? [
        { label: 'Base', text: '100' },
        { label: 'Grid', text: `×${breakdown.grid.toFixed(2)}` },
        { label: 'Line', text: `×${breakdown.line.toFixed(2)}` },
        { label: 'Speed', text: `×${breakdown.speed.toFixed(2)}` },
        { label: 'Streak', text: `×${breakdown.streak.toFixed(2)}` },
        { label: 'Opponent', text: `×${breakdown.opponent.toFixed(2)}` },
      ]
    : [];

  let resultText: string;
  if (state.winner === null) {
    resultText = `Nobody got ${state.settings.winLength} in a row. Run it back?`;
  } else if (computerWon) {
    resultText = 'It saw that one coming. Try again, or pick an easier level.';
  } else if (saveStatus === 'saving') {
    resultText = 'Saving to the Top 10…';
  } else if (saveStatus === 'saved') {
    resultText = breakdown
      ? 'Scored with the weighted index. Saved to the Top 10.'
      : 'Saved to the Top 10.';
  } else {
    resultText = 'This game could not be saved. Check your connection.';
  }

  const winnerName =
    state.winner === null ? null : computerWon ? 'The CPU' : session.names[state.winner];

  const bannerText = finished
    ? 'Game over'
    : isComputerTurn
      ? 'CPU is thinking'
      : `${session.names[state.turn]}'s turn`;

  const statsFor = (mark: 'X' | 'O') => `${tally.wins[mark]} wins · ${tally.points[mark]} pts`;

  const startAgain = () => {
    playSoundEffect('click');
    setDismissed(false);
    restart();
  };

  // The end of a game: a win, a loss to the computer, or a draw.
  useEffect(() => {
    if (state.winner !== null) {
      playSoundEffect(computerWon ? 'lose' : 'win');
    } else if (state.isDraw) {
      playSoundEffect('draw');
    }
    // Only when the result changes, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.winner, state.isDraw]);

  return (
    <ScreenShell {...chrome}>
      <div className={styles.grid3}>
        <PlayerPlate
          mark="X"
          name={session.names.X}
          stats={statsFor('X')}
          active={!finished && state.turn === 'X'}
        />
        <div className={styles.banner} aria-live="polite">
          {bannerText}
          {isComputerTurn && (
            <span className={styles.dots} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          )}
        </div>
        <PlayerPlate
          mark="O"
          name={session.names.O}
          stats={statsFor('O')}
          active={!finished && state.turn === 'O'}
        />
      </div>

      <Board
        board={state.board}
        disabled={finished || isComputerTurn}
        ghostMark={finished ? undefined : state.turn}
        onPlay={(row, col) => {
          playSoundEffect(state.turn === 'X' ? 'moveX' : 'moveO');
          play({ row, col });
        }}
      />

      <InfoPanel
        items={[
          { label: 'Board', value: `${state.settings.rows}×${state.settings.cols}` },
          { label: 'To win', value: `${state.settings.winLength} in a row` },
          {
            label: 'Top 10',
            value: session.mode === 'same-screen' ? 'No' : 'Yes',
          },
          { label: 'Weather', value: chrome.weather.label },
          {
            label: 'Opponent',
            value: session.mode === 'computer' ? `CPU (${session.difficulty})` : 'Person',
          },
        ]}
      />

      <div className={styles.row}>
        {finished && dismissed && (
          <Button variant="secondary" onClick={() => setDismissed(false)}>
            Show result
          </Button>
        )}
        <Button onClick={startAgain}>
          Restart
          <PixelIcon name="play" size={14} />
        </Button>
        <Button variant="secondary" onClick={() => navigate('/setup')}>
          Change board
        </Button>
        <Button variant="secondary" onClick={() => navigate('/')}>
          Quit
        </Button>
      </div>

      {state.winner === 'X' && <Confetti />}

      <ResultModal
        open={finished && !dismissed}
        onClose={() => setDismissed(true)}
        winnerMark={state.winner}
        winnerName={winnerName}
        points={breakdown?.total ?? null}
        factors={factors}
        text={resultText}
        onRematch={startAgain}
        onChangeBoard={() => navigate('/setup')}
        onTop10={() => navigate('/top10')}
      />
    </ScreenShell>
  );
}
