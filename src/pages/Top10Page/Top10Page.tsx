import { useNavigate } from 'react-router';
import { Button } from '../../components/atoms/Button';
import { Badge } from '../../components/atoms/Badge';
import { Spinner } from '../../components/atoms/Spinner';
import { Podium } from '../../components/organisms/Podium';
import { LeaderboardTable } from '../../components/organisms/LeaderboardTable';
import { IndexExplainer } from '../../components/organisms/IndexExplainer';
import { ScreenShell } from '../../components/templates/ScreenShell';
import { useChrome } from '../../hooks/chrome';
import { useLeaderboard } from '../../hooks/useLeaderboard';
import styles from '../Pages.module.css';

export function Top10Page() {
  const navigate = useNavigate();
  const chrome = useChrome();
  const { entries, connected, loading, error } = useLeaderboard();
  const top = entries.slice(0, 3);
  const rest = entries.slice(3);
  const bestScore = entries[0]?.score ?? 0;

  return (
    <ScreenShell {...chrome}>
      <div className={styles.pageWide}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.hero}>Leaderboard</h1>
            <p className={styles.lead}>
              Ranked by the weighted score index, so a quick win on a big board beats an easy one on
              3×3.
            </p>
          </div>
          <div className={styles.row}>
            <Button variant="secondary" onClick={() => navigate('/')}>
              Home
            </Button>
            <Button onClick={() => navigate('/mode')}>Play</Button>
          </div>
        </div>

        {loading && (
          <div className={styles.notice}>
            <Spinner label="Loading the Leaderboard…" />
          </div>
        )}
        {!loading && error && (
          <div className={styles.notice}>
            <Badge>Could not load</Badge>
            <p className={styles.message}>{error}</p>
          </div>
        )}
        {!loading && !error && !connected && (
          <div className={styles.notice}>
            <Badge>Not connected</Badge>
            <p className={styles.message}>Supabase is not configured. Check .env.local.</p>
          </div>
        )}

        {!loading && (
          <>
            <Podium entries={top} />
            <LeaderboardTable entries={rest} firstRank={4} bestScore={bestScore} />
          </>
        )}
        <IndexExplainer />
      </div>
    </ScreenShell>
  );
}
