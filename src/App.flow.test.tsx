import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

// Flow tests never reach the real database: saving is replaced with a fake.
vi.mock('./services/rooms', () => ({
  createRoom: vi.fn(() => Promise.resolve({ code: 'TEST', mark: 'X' })),
  joinRoom: vi.fn(() => Promise.resolve({ code: 'TEST', mark: 'O' })),
  fetchRoom: vi.fn(() => Promise.resolve(null)),
  fetchMoves: vi.fn(() => Promise.resolve([])),
  fetchRoomsForTest: vi.fn(),
  playMove: vi.fn(() => Promise.resolve()),
  pingRoom: vi.fn(() => Promise.resolve()),
  claimTimeout: vi.fn(() => Promise.resolve()),
  setBoard: vi.fn(() => Promise.resolve()),
  subscribeToRoom: vi.fn(() => () => undefined),
}));

vi.mock('./services/scores', () => ({
  submitScore: vi.fn(() => Promise.resolve({ result: 'win', score: 150 })),
}));

describe('same-screen flow', () => {
  it('goes from the title to a win, with the result shown', async () => {
    window.history.pushState({}, '', '/');
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Play' }));
    await user.click(screen.getByRole('button', { name: /Couch co-op/ }));

    const [nameX, nameO] = screen.getAllByLabelText('Name');
    await user.type(nameX, 'Ada');
    await user.type(nameO, 'Bo');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Start game' }));

    // X takes the top row, O plays the middle row.
    await user.click(screen.getByRole('button', { name: 'row 1, column 1, empty' }));
    await user.click(screen.getByRole('button', { name: 'row 2, column 1, empty' }));
    await user.click(screen.getByRole('button', { name: 'row 1, column 2, empty' }));
    await user.click(screen.getByRole('button', { name: 'row 2, column 2, empty' }));
    await user.click(screen.getByRole('button', { name: 'row 1, column 3, empty' }));

    expect(await screen.findByRole('heading', { name: 'Ada wins!' })).toBeInTheDocument();
    expect(
      await screen.findByText('Scored with the weighted index. Saved to the Top 10.'),
    ).toBeInTheDocument();
  });
});

describe('versus computer flow', () => {
  it('lets the computer answer after the player moves', async () => {
    window.history.pushState({}, '', '/');
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Play' }));
    await user.click(screen.getByRole('button', { name: /Versus CPU/ }));
    await user.type(screen.getByLabelText('Name'), 'Ada');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Start game' }));

    await user.click(screen.getByRole('button', { name: 'row 1, column 1, empty' }));

    // The computer waits about 600 ms, then plays O somewhere on the board.
    expect(
      await screen.findByRole('button', { name: /, O$/ }, { timeout: 3000 }),
    ).toBeInTheDocument();
  });
});
