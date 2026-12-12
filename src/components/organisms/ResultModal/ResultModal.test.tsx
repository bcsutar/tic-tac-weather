import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ResultModal } from './ResultModal';
import type { ResultModalProps } from './ResultModal';

const base: ResultModalProps = {
  open: true,
  onClose: vi.fn(),
  winnerMark: 'X',
  winnerName: 'Ada',
  points: 225,
  factors: [{ label: 'Grid', text: '×1.00' }],
  text: 'Scored with the weighted index.',
  onTop10: vi.fn(),
};

describe('ResultModal', () => {
  it('names the winner and shows the points', () => {
    render(<ResultModal {...base} />);
    expect(screen.getByRole('dialog', { name: 'Ada wins!' })).toBeInTheDocument();
    expect(screen.getByText('+225')).toBeInTheDocument();
    expect(screen.getByText('×1.00')).toBeInTheDocument();
  });

  it('says Draw and hides the points when nobody won', () => {
    render(
      <ResultModal {...base} winnerMark={null} winnerName={null} points={null} factors={[]} />,
    );
    expect(screen.getByRole('dialog', { name: 'Draw' })).toBeInTheDocument();
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it('leaves out Rematch when no rematch is given (online games)', () => {
    render(<ResultModal {...base} />);
    expect(screen.queryByRole('button', { name: 'Rematch' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Top 10' })).toBeInTheDocument();
  });

  it('calls the matching action when a button is pressed', async () => {
    const onRematch = vi.fn();
    const onTop10 = vi.fn();
    render(<ResultModal {...base} onRematch={onRematch} onTop10={onTop10} />);
    await userEvent.click(screen.getByRole('button', { name: 'Rematch' }));
    expect(onRematch).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Top 10' }));
    expect(onTop10).toHaveBeenCalledTimes(1);
  });
});
