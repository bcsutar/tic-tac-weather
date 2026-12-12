import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SegmentedControl } from './SegmentedControl';

const options = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

describe('SegmentedControl', () => {
  it('marks only the current option as pressed', () => {
    render(
      <SegmentedControl
        label="Difficulty"
        options={options}
        value="medium"
        onValueChange={vi.fn()}
      />,
    );
    expect(screen.getByRole('group', { name: 'Difficulty' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Medium' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Easy' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('reports the option that was picked', async () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        label="Difficulty"
        options={options}
        value="medium"
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Hard' }));
    expect(onValueChange).toHaveBeenCalledWith('hard');
  });

  it('does not report the option that is already picked', async () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl
        label="Difficulty"
        options={options}
        value="medium"
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Medium' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
