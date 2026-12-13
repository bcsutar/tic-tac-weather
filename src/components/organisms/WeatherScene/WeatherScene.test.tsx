import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WeatherScene } from './WeatherScene';

// CSS module class names are hashed, so match on the part of the name we wrote.
const HEAT_SUN = '[class*="heatSun"]';
const EMBER = '[class*="ember"]';
const HEAT_FLAME = '[class*="heatFlame"]';

describe('WeatherScene', () => {
  it('draws the sun, embers and flames in heat', () => {
    const { container } = render(<WeatherScene weatherKey="heat" />);
    expect(container.querySelectorAll(HEAT_SUN)).toHaveLength(1);
    expect(container.querySelectorAll(EMBER).length).toBeGreaterThan(0);
    expect(container.querySelectorAll(HEAT_FLAME).length).toBeGreaterThan(0);
  });

  it('draws none of the heat elements in rain', () => {
    const { container } = render(<WeatherScene weatherKey="rain" />);
    expect(container.querySelectorAll(HEAT_SUN)).toHaveLength(0);
    expect(container.querySelectorAll(EMBER)).toHaveLength(0);
    expect(container.querySelectorAll(HEAT_FLAME)).toHaveLength(0);
  });

  it('is hidden from screen readers', () => {
    const { container } = render(<WeatherScene weatherKey="heat" />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });
});
