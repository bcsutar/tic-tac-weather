import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Cell } from './Cell';

describe('Cell', () => {
  it('is a labelled empty button that reports the click', async () => {
    const onSelect = vi.fn();
    render(<Cell value={null} label="row 1, column 2" disabled={false} onSelect={onSelect} />);
    const cell = screen.getByRole('button', { name: 'row 1, column 2, empty' });
    await userEvent.click(cell);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('cannot be clicked once it holds a mark', async () => {
    const onSelect = vi.fn();
    render(<Cell value="X" label="row 2, column 2" disabled={false} onSelect={onSelect} />);
    const cell = screen.getByRole('button', { name: 'row 2, column 2, X' });
    expect(cell).toBeDisabled();
    await userEvent.click(cell);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('cannot be clicked while the board is disabled', async () => {
    const onSelect = vi.fn();
    render(<Cell value={null} label="row 1, column 1" disabled onSelect={onSelect} />);
    await userEvent.click(screen.getByRole('button', { name: 'row 1, column 1, empty' }));
    expect(onSelect).not.toHaveBeenCalled();
  });
});
