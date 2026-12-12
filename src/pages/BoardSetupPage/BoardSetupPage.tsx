import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Button } from '../../components/atoms/Button';
import { Stepper } from '../../components/atoms/Stepper';
import { PresetButton } from '../../components/molecules/PresetButton';
import { ValueChip } from '../../components/molecules/ValueChip';
import { BoardPreview } from '../../components/organisms/BoardPreview';
import { ScreenShell } from '../../components/templates/ScreenShell';
import { useChrome } from '../../hooks/chrome';
import { useSession } from '../../hooks/session';
import { useRoom } from '../../hooks/useRoom';
import { useSoundEffect } from '../../hooks/useSoundEffect';
import { scoreBreakdown } from '../../core/score';
import { MAX_SIZE, MIN_SIZE, MIN_WIN_LENGTH, maxWinLength } from '../../core/settings';
import { TOO_BIG_MESSAGES } from './messages';
import styles from '../Pages.module.css';

/** Past this size the funny messages start (they are part of the joke, not a limit). */
const FUNNY_AFTER = 10;
const PRESETS: [number, number][] = [
  [3, 3],
  [4, 4],
  [5, 5],
  [4, 8],
];

export function BoardSetupPage() {
  const navigate = useNavigate();
  const chrome = useChrome();
  const roomActions = useRoom();
  const { draft, updateDraft, startGame, startOnline } = useSession();
  const playSoundEffect = useSoundEffect();
  const [tooBigCount, setTooBigCount] = useState(0);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  if (draft.mode === null) return <Navigate to="/mode" replace />;

  const { rows, cols, winLength } = draft.settings;
  const opponent = draft.mode === 'computer' ? draft.difficulty : 'human';
  // The score of the quickest possible win on this board.
  const preview = scoreBreakdown({
    rows,
    cols,
    winLength,
    winnerMoves: winLength,
    consecutiveWins: 1,
    opponent,
  });

  /** Sets rows and/or columns. A win line must still fit, so it is shortened if needed. */
  const setSize = (next: { rows?: number; cols?: number }) => {
    // Typing passes through small numbers on the way (typing 13 passes 1), so the minimum is
    // enforced here. Values above the maximum are refused below.
    const atLeastMin = (n: number) => Math.max(MIN_SIZE, Math.round(n));
    const nextRows = atLeastMin(next.rows ?? rows);
    const nextCols = atLeastMin(next.cols ?? cols);
    if (nextRows > MAX_SIZE || nextCols > MAX_SIZE) {
      playSoundEffect('boing');
      setTooBigCount((count) => Math.min(count + 1, TOO_BIG_MESSAGES.length));
      return;
    }
    if (nextRows > FUNNY_AFTER || nextCols > FUNNY_AFTER) {
      // Past 10 the board is allowed, but each press gets a funnier message.
      setTooBigCount((count) => Math.min(count + 1, TOO_BIG_MESSAGES.length));
    } else {
      setTooBigCount(0);
    }
    updateDraft({
      settings: {
        rows: nextRows,
        cols: nextCols,
        winLength: Math.min(winLength, maxWinLength(nextRows, nextCols)),
      },
    });
  };

  // Online: the host sends the board to the server. The server then starts the game.
  const startOnlineGame = async () => {
    if (!draft.room || draft.room.mark !== 'X') return;
    setCreating(true);
    setCreateError(null);
    try {
      await roomActions.setBoard(draft.room.code, rows, cols, winLength);
      playSoundEffect('click');
      startOnline(draft.room, draft.settings, { X: draft.names.X.trim(), O: '' });
      navigate('/game');
    } catch (cause) {
      setCreateError(cause instanceof Error ? cause.message : 'Could not start the game');
    } finally {
      setCreating(false);
    }
  };

  const tooBigMessage =
    tooBigCount > 0 ? TOO_BIG_MESSAGES[Math.min(tooBigCount, TOO_BIG_MESSAGES.length) - 1] : null;

  return (
    <ScreenShell
      {...chrome}
      steps={
        draft.mode === 'online'
          ? ['Mode', 'Players', 'Room', 'Board']
          : ['Mode', 'Players', 'Board']
      }
      currentStep={draft.mode === 'online' ? 3 : 2}
    >
      <h1 className={styles.heading}>Pick your board</h1>
      <div className={styles.setupCards}>
        <div className={styles.setupMain}>
          <div>
            <div className={styles.kicker}>Quick picks</div>
            <div className={styles.presets} role="group" aria-label="Board presets">
              {PRESETS.map(([presetRows, presetCols]) => (
                <PresetButton
                  key={`${presetRows}x${presetCols}`}
                  rows={presetRows}
                  cols={presetCols}
                  selected={rows === presetRows && cols === presetCols}
                  onSelect={() => setSize({ rows: presetRows, cols: presetCols })}
                />
              ))}
            </div>
          </div>
          <div className={styles.steppers}>
            <Stepper
              label="Rows"
              value={rows}
              min={MIN_SIZE}
              max={MAX_SIZE}
              onValueChange={(next) => setSize({ rows: next })}
            />
            <Stepper
              label="Columns"
              value={cols}
              min={MIN_SIZE}
              max={MAX_SIZE}
              onValueChange={(next) => setSize({ cols: next })}
            />
            <Stepper
              label="In a row to win"
              value={winLength}
              min={MIN_WIN_LENGTH}
              max={maxWinLength(rows, cols)}
              onValueChange={(next) => updateDraft({ settings: { rows, cols, winLength: next } })}
            />
          </div>
          {tooBigMessage && (
            <p className={styles.bigNotice} role="status">
              {tooBigMessage}
            </p>
          )}
          <p className={styles.message}>
            Rows and columns can differ, from 3 up to 30. Three in a row wins by default. Make the
            line longer if a big board feels too easy.
          </p>
        </div>

        <div className={styles.setupSide}>
          <div className={styles.kicker}>Preview</div>
          <BoardPreview rows={rows} cols={cols} winLength={winLength} />
          <div className={styles.payout}>
            <div className={styles.kicker}>A win on this board pays</div>
            <div className={styles.payoutValue}>×{(preview.grid * preview.line).toFixed(2)}</div>
          </div>
          <div className={styles.chips}>
            <ValueChip label="Grid" text={`×${preview.grid.toFixed(2)}`} />
            <ValueChip label="Line" text={`×${preview.line.toFixed(2)}`} />
            {opponent !== 'human' && (
              <ValueChip label="Opponent" text={`×${preview.opponent.toFixed(2)}`} />
            )}
          </div>
          <p className={styles.message}>Speed and streak bonuses come on top.</p>
        </div>
      </div>
      {createError && (
        <p className={styles.message} role="alert">
          {createError}
        </p>
      )}
      <div className={styles.row}>
        <Button
          variant="secondary"
          onClick={() => navigate(draft.mode === 'online' ? '/room' : '/players')}
        >
          Back
        </Button>
        <Button
          disabled={creating}
          onClick={() => {
            if (draft.mode === 'online') {
              void startOnlineGame();
            } else if (startGame()) {
              playSoundEffect('click');
              navigate('/game');
            }
          }}
        >
          {creating ? 'Starting…' : 'Start game'}
          <span aria-hidden="true">▶</span>
        </Button>
      </div>
    </ScreenShell>
  );
}
