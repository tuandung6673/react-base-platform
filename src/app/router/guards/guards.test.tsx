import { screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';

import { renderWithProviders, signInTestUser } from '../../../../tests/render-with-providers';
import { AuthGuard } from './AuthGuard';
import { GuestGuard } from './GuestGuard';

// Guard behavior in isolation; AppRouter.test.tsx covers the composed flows.

function LocationProbe() {
  const { pathname, search, state } = useLocation();

  return <output data-testid="location">{JSON.stringify({ pathname, search, state })}</output>;
}

function currentLocation(): unknown {
  return JSON.parse(screen.getByTestId('location').textContent ?? '');
}

describe('AuthGuard', () => {
  it('redirects an unauthenticated visit to login and remembers the full URL', () => {
    renderWithProviders(
      <Routes>
        <Route element={<AuthGuard />}>
          <Route path="private" element={<p>Private content</p>} />
        </Route>
        <Route path="login" element={<LocationProbe />} />
      </Routes>,
      { initialEntries: ['/private?tab=a#top'] },
    );

    expect(screen.queryByText('Private content')).not.toBeInTheDocument();
    expect(currentLocation()).toMatchObject({
      pathname: '/login',
      state: { from: '/private?tab=a#top' },
    });
  });
});

describe('GuestGuard', () => {
  it.each([
    ['/private?tab=a', '/private', '?tab=a'],
    ['//evil.example', '/admin', ''],
    ['https://evil.example', '/admin', ''],
    ['/\\evil.example', '/admin', ''],
    ['/login', '/admin', ''],
  ])('redirects a signed-in visit with return path %s safely', (from, pathname, search) => {
    renderWithProviders(
      <MemoryRouter initialEntries={[{ pathname: '/login', state: { from } }]}>
        <Routes>
          <Route element={<GuestGuard />}>
            <Route path="login" element={<p>Login content</p>} />
          </Route>
          <Route path="*" element={<LocationProbe />} />
        </Routes>
      </MemoryRouter>,
      { initialEntries: null, authenticated: true },
    );

    expect(currentLocation()).toMatchObject({ pathname, search });
  });
});

describe('AuthGuard with a required role', () => {
  it.each([
    ['admin', 'Private content'],
    ['customer', 'Home content'],
  ] as const)('handles a signed-in %s', (role, expected) => {
    signInTestUser(role);
    renderWithProviders(
      <Routes>
        <Route element={<AuthGuard requiredRole="admin" />}>
          <Route path="admin" element={<p>Private content</p>} />
        </Route>
        <Route path="/" element={<p>Home content</p>} />
      </Routes>,
      { initialEntries: ['/admin'] },
    );

    expect(screen.getByText(expected)).toBeInTheDocument();
  });
});
