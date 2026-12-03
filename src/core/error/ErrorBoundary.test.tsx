import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ErrorBoundary } from './ErrorBoundary';

let shouldThrow = true;

function Unstable() {
  if (shouldThrow) {
    throw new Error('render failure');
  }

  return <p>Recovered content</p>;
}

describe('ErrorBoundary', () => {
  it('renders the fallback on a render error and recovers after reset', async () => {
    // React reports caught render errors to the console; keep the test output clean.
    vi.spyOn(console, 'error').mockImplementation(() => {});
    shouldThrow = true;

    render(
      <ErrorBoundary
        fallback={(reset) => (
          <button type="button" onClick={reset}>
            Try again
          </button>
        )}
      >
        <Unstable />
      </ErrorBoundary>,
    );

    const retry = screen.getByRole('button', { name: 'Try again' });
    shouldThrow = false;
    await userEvent.setup().click(retry);

    expect(screen.getByText('Recovered content')).toBeInTheDocument();
  });
});
