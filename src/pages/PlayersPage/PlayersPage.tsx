import { Navigate, useNavigate } from 'react-router';
import { Button } from '../../components/atoms/Button';
import { PixelIcon } from '../../components/atoms/PixelIcon';
import { Mark } from '../../components/atoms/Mark';
import { SegmentedControl } from '../../components/molecules/SegmentedControl';
import { TextField } from '../../components/molecules/TextField';
import { ScreenShell } from '../../components/templates/ScreenShell';
import { useChrome } from '../../hooks/chrome';
import { useSession } from '../../hooks/session';
import type { Difficulty } from '../../core/computer';
import styles from '../Pages.module.css';

const LEVELS: { value: Difficulty; label: string; multiplier: string; text: string }[] = [
  {
    value: 'easy',
    label: 'Easy',
    multiplier: '0.6',
    text: 'Picks random cells. A gentle warm-up.',
  },
  {
    value: 'medium',
    label: 'Medium',
    multiplier: '1.0',
    text: 'Takes a win when it sees one and blocks yours.',
  },
  {
    value: 'hard',
    label: 'Hard',
    multiplier: '1.5',
    text: 'Plays perfectly on 3×3, so the best you can get is a draw.',
  },
];

export function PlayersPage() {
  const navigate = useNavigate();
  const chrome = useChrome();
  const { draft, updateDraft } = useSession();

  if (draft.mode === null) return <Navigate to="/mode" replace />;

  const isComputer = draft.mode === 'computer';
  const isOnline = draft.mode === 'online';
  const canContinue =
    draft.names.X.trim() !== '' && (isComputer || isOnline || draft.names.O.trim() !== '');
  const level = LEVELS.find((item) => item.value === draft.difficulty) ?? LEVELS[1];

  return (
    <ScreenShell
      {...chrome}
      steps={isOnline ? ['Mode', 'Players', 'Room', 'Board'] : ['Mode', 'Players', 'Board']}
      currentStep={1}
    >
      <h1 className={styles.heading}>
        {isComputer ? 'Who is playing?' : 'What should we call you?'}
      </h1>
      <div className={styles.cards}>
        <div className={styles.playerCard}>
          <div className={styles.cardHead}>
            <span className={styles.markTileX}>
              <Mark mark="X" size={28} label="X" />
            </span>
            <div>
              <div className={styles.kicker}>
                {isOnline ? 'You' : isComputer ? 'You play X' : 'Player X'}
              </div>
              <div className={styles.cardName}>{draft.names.X || '...'}</div>
            </div>
          </div>
          <TextField
            label="Name"
            value={draft.names.X}
            placeholder="Your name"
            maxLength={16}
            onValueChange={(value) => updateDraft({ names: { ...draft.names, X: value } })}
          />
        </div>

        {isComputer ? (
          <div className={styles.playerCard}>
            <div className={styles.cardHead}>
              <span className={styles.markTileCpu}>
                <PixelIcon name="chip" size={40} />
              </span>
              <div>
                <div className={styles.kicker}>Plays O</div>
                <div className={styles.cardName}>CPU</div>
              </div>
            </div>
            <SegmentedControl
              label="Difficulty"
              value={draft.difficulty}
              options={LEVELS.map((item) => ({ value: item.value, label: item.label }))}
              onValueChange={(value) => updateDraft({ difficulty: value as Difficulty })}
            />
            <p className={styles.message}>{level.text}</p>
            <span className={styles.multiplier}>Your score ×{level.multiplier}</span>
          </div>
        ) : isOnline ? null : (
          <div className={styles.playerCard}>
            <div className={styles.cardHead}>
              <span className={styles.markTileO}>
                <Mark mark="O" size={28} label="O" />
              </span>
              <div>
                <div className={styles.kicker}>Player O</div>
                <div className={styles.cardName}>{draft.names.O || '...'}</div>
              </div>
            </div>
            <TextField
              label="Name"
              value={draft.names.O}
              placeholder="Their name"
              maxLength={16}
              onValueChange={(value) => updateDraft({ names: { ...draft.names, O: value } })}
            />
          </div>
        )}
      </div>
      <div className={styles.row}>
        <Button variant="secondary" onClick={() => navigate('/mode')}>
          Back
        </Button>
        <Button disabled={!canContinue} onClick={() => navigate(isOnline ? '/room' : '/setup')}>
          Next
        </Button>
      </div>
    </ScreenShell>
  );
}
