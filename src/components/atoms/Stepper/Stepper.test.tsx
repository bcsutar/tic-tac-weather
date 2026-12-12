import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Stepper } from './Stepper';

describe('Stepper', () => {
  it('shows its value under its label', () => {
    render(<Stepper label="Rows" value={4} min={3} max={30} onValueChange={vi.fn()} />);
    expect(screen.getByLabelText('Rows')).toHaveValue('4');
  });

  it('goes up and down with the +/- buttons', async () => {
    const onValueChange = vi.fn();
    render(<Stepper label="Rows" value={4} min={3} max={30} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Increase Rows' }));
    expect(onValueChange).toHaveBeenLastCalledWith(5);
    await userEvent.click(screen.getByRole('button', { name: 'Decrease Rows' }));
    expect(onValueChange).toHaveBeenLastCalledWith(3);
  });

  it('applies a typed number when the field is left, not digit by digit', async () => {
    const onValueChange = vi.fn();
    render(<Stepper label="Columns" value={3} min={3} max={30} onValueChange={onValueChange} />);
    const input = screen.getByLabelText('Columns');
    await userEvent.clear(input);
    await userEvent.type(input, '13');
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith(13);
  });
});
