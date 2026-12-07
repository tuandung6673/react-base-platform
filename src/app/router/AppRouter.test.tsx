import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { useAuthStore } from '@/core/auth/auth.store';

import { renderWithProviders } from '../../../tests/render-with-providers';
import { AppRouter } from './AppRouter';

/** AppRouter owns a BrowserRouter, so routes are driven through jsdom's history. */
function renderAppAt(url: string, authenticated = false) {
  window.history.replaceState(null, '', url);

  return renderWithProviders(<AppRouter />, { initialEntries: null, authenticated });
}

describe('AppRouter', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('redirects an unauthenticated visit to login and returns to the full URL', async () => {
    const { user } = renderAppAt('/dashboard?tab=activity#top');

    const login = await screen.findByRole('button', { name: 'Mock Login' });
    expect(window.location.pathname).toBe('/login');

    await user.click(login);

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/dashboard');
    expect(window.location.search).toBe('?tab=activity');
    expect(window.location.hash).toBe('#top');
  });

  it('renders the lazily loaded dashboard page with its breadcrumb', async () => {
    renderAppAt('/dashboard', true);

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByText('Dashboard', { selector: '.ant-breadcrumb *' })).toBeInTheDocument();
  });

  it('returns to login after logout', async () => {
    const { user } = renderAppAt('/dashboard', true);
    await screen.findByRole('heading', { name: 'Dashboard' });

    await user.click(screen.getByRole('button', { name: 'User menu' }));
    await user.click(await screen.findByText('Logout'));

    expect(await screen.findByRole('button', { name: 'Mock Login' })).toBeInTheDocument();
    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });

  it('redirects an authenticated visit to login back to the dashboard', async () => {
    renderAppAt('/login', true);

    await waitFor(() => expect(window.location.pathname).toBe('/dashboard'));
  });

  it('shows the not found page for unknown routes', async () => {
    renderAppAt('/does-not-exist', true);

    expect(
      await screen.findByText('Sorry, the page you visited does not exist.'),
    ).toBeInTheDocument();
  });
});
