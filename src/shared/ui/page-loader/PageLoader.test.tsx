import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PageLoader } from './PageLoader';

describe('PageLoader', () => {
  it('exposes an accessible loading status', () => {
    render(<PageLoader />);

    expect(screen.getByRole('status', { name: 'Loading page' })).toBeInTheDocument();
  });

  it('applies the requested minimum height', () => {
    render(<PageLoader minHeight={240} />);

    expect(screen.getByRole('status')).toHaveStyle('min-height: 240px');
  });
});
