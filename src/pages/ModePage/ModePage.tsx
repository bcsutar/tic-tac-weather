import { useNavigate } from 'react-router';
import { Button } from '../../components/atoms/Button';
import { ModeCard } from '../../components/molecules/ModeCard';
import { ScreenShell } from '../../components/templates/ScreenShell';
import { useChrome } from '../../hooks/chrome';
import { useSoundEffect } from '../../hooks/useSoundEffect';
import { useSession } from '../../hooks/session';
import styles from '../Pages.module.css';

export function ModePage() {
  const navigate = useNavigate();
  const chrome = useChrome();
  const { draft, updateDraft } = useSession();

  const playSoundEffect = useSoundEffect();

  const choose = (mode: 'same-screen' | 'computer' | 'online') => {
    playSoundEffect('click');
    updateDraft({ mode });
    navigate('/players');
  };

  return (
    <ScreenShell {...chrome} steps={['Mode', 'Players', 'Board']} currentStep={0}>
      <h1 className={styles.heading}>How do you want to play?</h1>
      <div className={styles.cards}>
        <ModeCard
          title="Couch co-op"
          description="Two players, one device. Take turns tapping the board."
          tag="Pass and play"
          inTop10
          icon="people"
          tone="local"
          selected={draft.mode === 'same-screen'}
          onSelect={() => choose('same-screen')}
        />
        <ModeCard
          title="Online"
          description="Get a room code and play a friend on another device."
          tag="Room code"
          inTop10
          icon="globe"
          tone="online"
          selected={draft.mode === 'online'}
          onSelect={() => choose('online')}
        />
        <ModeCard
          title="Versus CPU"
          description="Three levels. Hard never loses on 3×3."
          tag="Easy · Medium · Hard"
          inTop10
          icon="chip"
          tone="cpu"
          selected={draft.mode === 'computer'}
          onSelect={() => choose('computer')}
        />
      </div>
      <Button variant="secondary" onClick={() => navigate('/')}>
        Back
      </Button>
    </ScreenShell>
  );
}
