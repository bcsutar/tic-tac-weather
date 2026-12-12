import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Remove rendered screens after each test, so one test cannot leak into the next.
afterEach(() => {
  cleanup();
});
