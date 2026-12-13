import { useState } from 'react';
import { Podium } from '../../components/organisms/Podium';
import { LeaderboardTable } from '../../components/organisms/LeaderboardTable';
import { IndexExplainer } from '../../components/organisms/IndexExplainer';
import type { LeaderboardEntry } from '../../core/leaderboard';

import { PixelIcon } from '../../components/atoms/PixelIcon';
import { PresetButton } from '../../components/molecules/PresetButton';
import { ValueChip } from '../../components/molecules/ValueChip';
import { BoardPreview } from '../../components/organisms/BoardPreview';
import { InfoPanel } from '../../components/organisms/InfoPanel';
import { Confetti } from '../../components/organisms/Confetti';
import { WeatherChip } from '../../components/molecules/WeatherChip';
import { SoundToggle } from '../../components/molecules/SoundToggle';
import { SiteHeader } from '../../components/organisms/SiteHeader';
import { WeatherScene } from '../../components/organisms/WeatherScene';
import { WeatherCard } from '../../components/organisms/WeatherCard';
import { LiveSwitch } from '../../components/molecules/LiveSwitch';
import { HeroBoard } from '../../components/organisms/HeroBoard';
import { WEATHER_INFO } from '../../theme/weather';

import { useChrome } from '../../hooks/chrome';
import type { ReactNode } from 'react';
import { Badge } from '../../components/atoms/Badge';
import { Spinner } from '../../components/atoms/Spinner';
import { Button } from '../../components/atoms/Button';
import { Mark } from '../../components/atoms/Mark';
import { Stepper } from '../../components/atoms/Stepper';
import { Cell } from '../../components/molecules/Cell';
import { ModeCard } from '../../components/molecules/ModeCard';
import { Modal } from '../../components/molecules/Modal';
import { PlayerPlate } from '../../components/molecules/PlayerPlate';
import { Drawer } from '../../components/molecules/Drawer';
import { MenuButton } from '../../components/molecules/MenuButton';
import { SegmentedControl } from '../../components/molecules/SegmentedControl';
import { StepIndicator } from '../../components/molecules/StepIndicator';
import { TextField } from '../../components/molecules/TextField';
import { Board } from '../../components/organisms/Board';
import { ResultModal } from '../../components/organisms/ResultModal';
import { ScreenShell } from '../../components/templates/ScreenShell';
import { createBoard } from '../../core/board';
import styles from '../Pages.module.css';

interface Entry {
  name: string;
  level: 'Atom' | 'Molecule' | 'Organism' | 'Template';
  base: string;
  props: string;
  example: ReactNode;
}

function StepperDemo() {
  const [value, setValue] = useState(3);
  return <Stepper label="Size" value={value} min={3} max={30} onValueChange={setValue} />;
}

function DrawerDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open drawer
      </Button>
      <Drawer open={open} title="Menu" onClose={() => setOpen(false)}>
        <p>A drawer from the right edge. Escape or the backdrop closes it.</p>
      </Drawer>
    </>
  );
}

function SegmentedDemo() {
  const [value, setValue] = useState('medium');
  return (
    <SegmentedControl
      label="Difficulty"
      value={value}
      options={[
        { value: 'easy', label: 'Easy' },
        { value: 'medium', label: 'Medium' },
        { value: 'hard', label: 'Hard' },
      ]}
      onValueChange={setValue}
    />
  );
}

function TextFieldDemo() {
  const [value, setValue] = useState('');
  return <TextField label="Name" value={value} placeholder="Your name" onValueChange={setValue} />;
}

function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open modal
      </Button>
      <Modal
        open={open}
        title="Example"
        description="A Base UI dialog."
        onClose={() => setOpen(false)}
      >
        <Button onClick={() => setOpen(false)}>Close</Button>
      </Modal>
    </>
  );
}

const SAMPLE_ENTRIES: LeaderboardEntry[] = [
  { id: 'a', name: 'Sample A', board: '4×4', line: 4, score: 490, opponent: 'hard', isNew: false },
  { id: 'b', name: 'Sample B', board: '3×3', line: 3, score: 334, opponent: 'local', isNew: true },
  {
    id: 'c',
    name: 'Sample C',
    board: '5×5',
    line: 5,
    score: 250,
    opponent: 'medium',
    isNew: false,
  },
  { id: 'd', name: 'Sample D', board: '3×3', line: 3, score: 210, opponent: 'easy', isNew: false },
];

function LiveSwitchDemo() {
  const [checked, setChecked] = useState(true);
  return <LiveSwitch checked={checked} onCheckedChange={setChecked} />;
}

function ResultDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Show result
      </Button>
      <ResultModal
        open={open}
        onClose={() => setOpen(false)}
        winnerMark="X"
        winnerName="Ada"
        points={140}
        factors={[
          { label: 'Base', text: '100' },
          { label: 'Grid', text: '×1.00' },
          { label: 'Line', text: '×1.00' },
        ]}
        text="Scored with the weighted index."
        onRematch={() => setOpen(false)}
        onChangeBoard={() => setOpen(false)}
        onTop10={() => setOpen(false)}
      />
    </>
  );
}

function CellDemo() {
  const [value, setValue] = useState<'X' | 'O' | null>(null);
  return (
    <div className={styles.demoCell}>
      <Cell
        value={value}
        label="row 1, column 1"
        disabled={false}
        onSelect={() => setValue(value === null ? 'X' : null)}
      />
    </div>
  );
}

const ENTRIES: Entry[] = [
  {
    name: 'Mark',
    level: 'Atom',
    base: 'Custom (SVG sprite)',
    props: 'mark: "X" | "O", size?: number, label?: string',
    example: (
      <>
        <Mark mark="X" size={48} />
        <Mark mark="O" size={48} />
      </>
    ),
  },
  {
    name: 'Button',
    level: 'Atom',
    base: 'Custom (native button)',
    props: 'variant?: "primary" | "secondary", plus all button props',
    example: (
      <>
        <Button>Play</Button>
        <Button variant="secondary">Leaderboard</Button>
      </>
    ),
  },
  {
    name: 'Badge',
    level: 'Atom',
    base: 'Custom',
    props: 'children: ReactNode',
    example: <Badge>Sunny</Badge>,
  },
  {
    name: 'Spinner',
    level: 'Atom',
    base: 'Custom',
    props: 'label: string (announced to screen readers)',
    example: <Spinner label="Loading the Leaderboard…" />,
  },
  {
    name: 'Stepper',
    level: 'Atom',
    base: 'Base UI: Number Field',
    props: 'label, value, min, max, onValueChange(value)',
    example: <StepperDemo />,
  },
  {
    name: 'Cell',
    level: 'Molecule',
    base: 'Custom (native button)',
    props: 'value: Cell, label, disabled, onSelect()',
    example: <CellDemo />,
  },
  {
    name: 'PlayerPlate',
    level: 'Molecule',
    base: 'Custom (uses Mark)',
    props: 'mark, name, stats, active',
    example: (
      <>
        <PlayerPlate mark="X" name="Ada" stats="2 wins · 300 pts" active />
        <PlayerPlate mark="O" name="CPU (hard)" stats="0 wins · 0 pts" active={false} />
      </>
    ),
  },
  {
    name: 'SegmentedControl',
    level: 'Molecule',
    base: 'Base UI: Toggle Group + Toggle',
    props: 'label, options: {value, label}[], value, onValueChange(value)',
    example: <SegmentedDemo />,
  },
  {
    name: 'TextField',
    level: 'Molecule',
    base: 'Base UI: Field',
    props: 'label, value, placeholder?, maxLength?, onValueChange(value)',
    example: <TextFieldDemo />,
  },
  {
    name: 'Modal',
    level: 'Molecule',
    base: 'Base UI: Dialog',
    props: 'open, title, description?, onClose(), children',
    example: <ModalDemo />,
  },
  {
    name: 'Drawer',
    level: 'Molecule',
    base: 'Base UI: Dialog',
    props: 'open, title, onClose(), children',
    example: <DrawerDemo />,
  },
  {
    name: 'MenuButton',
    level: 'Molecule',
    base: 'Custom (native button)',
    props: 'open, onClick()',
    example: <MenuButton open={false} onClick={() => undefined} />,
  },
  {
    name: 'StepIndicator',
    level: 'Molecule',
    base: 'Custom',
    props: 'steps: string[], current: number',
    example: <StepIndicator steps={['Mode', 'Players', 'Board']} current={1} />,
  },
  {
    name: 'ModeCard',
    level: 'Molecule',
    base: 'Custom (native button)',
    props: 'title, description, tag, icon, tone: "local" | "cpu", selected?, disabled?, onSelect()',
    example: (
      <div className={styles.demoCard}>
        <ModeCard
          title="Couch co-op"
          description="Two people, one device."
          tag="Pass and play"
          inTop10
          icon="people"
          tone="local"
          onSelect={() => undefined}
        />
      </div>
    ),
  },
  {
    name: 'Board',
    level: 'Organism',
    base: 'Custom',
    props: 'board: Cell[][], disabled, onPlay(row, col)',
    example: <Board board={createBoard(3, 3)} disabled={false} onPlay={() => undefined} />,
  },
  {
    name: 'ScreenShell',
    level: 'Template',
    base: 'Custom (uses StepIndicator and react-router links)',
    props: 'children, steps?, currentStep?',
    example: (
      <p className={styles.message}>Every page uses this frame. Look at the top of this page.</p>
    ),
  },
  {
    name: 'PixelIcon',
    level: 'Atom',
    base: 'Custom (SVG paths from the prototype)',
    props:
      'name: "play" | "trophy" | "grid" | "soundOn" | "soundOff" | "sun" | "cloud" | "rain" | "snow" | "flame", size?',
    example: (
      <>
        <PixelIcon name="sun" size={32} />
        <PixelIcon name="rain" size={32} />
        <PixelIcon name="trophy" size={32} />
      </>
    ),
  },
  {
    name: 'WeatherChip',
    level: 'Molecule',
    base: 'Custom (demo: click cycles the weather)',
    props: 'info, live, onLiveChange(live), onCycleWeather()',
    example: <WeatherChip info={WEATHER_INFO.rain} />,
  },
  {
    name: 'SoundToggle',
    level: 'Molecule',
    base: 'Base UI: Toggle',
    props: 'pressed, onPressedChange(pressed)',
    example: <SoundToggle pressed onPressedChange={() => undefined} />,
  },
  {
    name: 'SiteHeader',
    level: 'Organism',
    base: 'Custom (uses WeatherChip, SoundToggle, react-router links)',
    props: 'weather: WeatherInfo, soundOn, onSoundChange(on)',
    example: (
      <div className={styles.demoWide}>
        <SiteHeader weather={WEATHER_INFO.rain} soundOn onSoundChange={() => undefined} />
      </div>
    ),
  },
  {
    name: 'WeatherScene',
    level: 'Organism',
    base: 'Custom (CSS variables for the sky, steps() animation)',
    props: 'weatherKey: "sunny" | "cloudy" | "rain" | "snow" | "heat"',
    example: (
      <>
        <div className={styles.demoScene}>
          <WeatherScene weatherKey="rain" />
        </div>
        <div className={styles.demoScene}>
          <WeatherScene weatherKey="heat" />
        </div>
      </>
    ),
  },
  {
    name: 'WeatherCard',
    level: 'Organism',
    base: 'Custom',
    props: 'info, live, onLiveChange(live)',
    example: (
      <div className={styles.demoCard}>
        <WeatherCard
          info={WEATHER_INFO.snow}
          live={false}
          onLiveChange={() => undefined}
          onCycleWeather={() => undefined}
        />
      </div>
    ),
  },
  {
    name: 'HeroBoard',
    level: 'Organism',
    base: 'Custom (decorative, uses Mark)',
    props: 'none (fixed pattern)',
    example: <HeroBoard />,
  },
  {
    name: 'PresetButton',
    level: 'Molecule',
    base: 'Custom (native button)',
    props: 'rows, cols, selected, onSelect()',
    example: (
      <>
        <PresetButton rows={3} cols={3} selected onSelect={() => undefined} />
        <PresetButton rows={4} cols={8} selected={false} onSelect={() => undefined} />
      </>
    ),
  },
  {
    name: 'BoardPreview',
    level: 'Organism',
    base: 'Custom',
    props: 'rows, cols, winLength',
    example: (
      <div className={styles.demoCard}>
        <BoardPreview rows={5} cols={5} winLength={4} />
      </div>
    ),
  },
  {
    name: 'InfoPanel',
    level: 'Organism',
    base: 'Custom (semantic dl)',
    props: 'items: { label, value }[]',
    example: (
      <InfoPanel
        items={[
          { label: 'Board', value: '3×3' },
          { label: 'To win', value: '3 in a row' },
        ]}
      />
    ),
  },
  {
    name: 'ValueChip',
    level: 'Molecule',
    base: 'Custom',
    props: 'label, text, stacked?',
    example: <ValueChip label="Grid" text="×1.67" />,
  },
  {
    name: 'ResultModal',
    level: 'Organism',
    base: 'Custom content in the Modal molecule (Base UI Dialog)',
    props:
      'open, onClose(), winnerMark, winnerName, points, factors, text, onRematch(), onChangeBoard(), onTop10()',
    example: <ResultDemo />,
  },
  {
    name: 'Confetti',
    level: 'Organism',
    base: 'Custom (CSS keyframes, steps())',
    props: 'none (fixed full-screen overlay)',
    example: (
      <div className={styles.demoScene}>
        <Confetti />
      </div>
    ),
  },
  {
    name: 'Podium',
    level: 'Organism',
    base: 'Custom (sample data)',
    props: 'entries: LeaderboardEntry[] (top 3)',
    example: <Podium entries={SAMPLE_ENTRIES.slice(0, 3)} />,
  },
  {
    name: 'LeaderboardTable',
    level: 'Organism',
    base: 'Custom semantic table (sample data)',
    props: 'entries (rank 4 on), firstRank, bestScore',
    example: <LeaderboardTable entries={SAMPLE_ENTRIES.slice(3)} firstRank={4} bestScore={490} />,
  },
  {
    name: 'IndexExplainer',
    level: 'Organism',
    base: 'Custom',
    props: 'none',
    example: <IndexExplainer />,
  },
  {
    name: 'LiveSwitch',
    level: 'Molecule',
    base: 'Base UI: Switch',
    props: 'checked, onCheckedChange(checked)',
    example: <LiveSwitchDemo />,
  },
];

const LEVELS: Entry['level'][] = ['Atom', 'Molecule', 'Organism', 'Template'];

export function ComponentsPage() {
  const chrome = useChrome();
  return (
    <ScreenShell {...chrome}>
      <h1 className={styles.sectionTitle}>Components</h1>
      <p className={styles.message}>
        Grouped by Atomic Design level. Every component is shown live.
      </p>
      {LEVELS.map((level) => (
        <section key={level} className={styles.cards} aria-labelledby={`level-${level}`}>
          <h2 id={`level-${level}`} className={`${styles.sectionTitle} ${styles.sectionHeading}`}>
            {level}s
          </h2>
          {ENTRIES.filter((entry) => entry.level === level).map((entry) => (
            <article key={entry.name} className={styles.panel}>
              <h3 className={styles.sectionTitle}>{entry.name}</h3>
              <Badge>{entry.base}</Badge>
              <p className={styles.message}>Props: {entry.props}</p>
              <div className={styles.row}>{entry.example}</div>
            </article>
          ))}
        </section>
      ))}
    </ScreenShell>
  );
}
