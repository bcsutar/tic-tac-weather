import { BrowserRouter, Route, Routes } from 'react-router';
import { ChromeProvider } from './hooks/ChromeProvider';
import { SessionProvider } from './hooks/SessionProvider';
import { BoardSetupPage } from './pages/BoardSetupPage';
import { ComponentsPage } from './pages/ComponentsPage';
import { GamePage } from './pages/GamePage';
import { ModePage } from './pages/ModePage';
import { PlayersPage } from './pages/PlayersPage';
import { RoomPage } from './pages/RoomPage';
import { Top10Page } from './pages/Top10Page';
import { TitlePage } from './pages/TitlePage';

export function App() {
  return (
    <ChromeProvider>
      <SessionProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Routes>
            <Route path="/" element={<TitlePage />} />
            <Route path="/mode" element={<ModePage />} />
            <Route path="/players" element={<PlayersPage />} />
            <Route path="/room" element={<RoomPage />} />
            <Route path="/setup" element={<BoardSetupPage />} />
            <Route path="/game" element={<GamePage />} />
            <Route path="/top10" element={<Top10Page />} />
            <Route path="/components" element={<ComponentsPage />} />
          </Routes>
        </BrowserRouter>
      </SessionProvider>
    </ChromeProvider>
  );
}
