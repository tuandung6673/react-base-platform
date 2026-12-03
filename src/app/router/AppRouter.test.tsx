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
    const { user } = renderAppAt('/users?status=inactive#top');

    const login = await screen.findByRole('button', { name: 'Mock Login' });
    expect(window.location.pathname).toBe('/login');

    await user.click(login);

    expect(await screen.findByRole('heading', { name: 'Users Management' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/users');
    expect(window.location.search).toBe('?status=inactive');
    expect(window.location.hash).toBe('#top');
    expect(await screen.findByText('Total 13 users')).toBeInTheDocument();
  });

  it('renders the lazily loaded users page with its breadcrumb', async () => {
    renderAppAt('/users', true);

    expect(await screen.findByRole('heading', { name: 'Users Management' })).toBeInTheDocument();
    expect(screen.getByText('Users', { selector: '.ant-breadcrumb *' })).toBeInTheDocument();
  });

  it('returns to login after logout', async () => {
    const { user } = renderAppAt('/users', true);
    await screen.findByRole('heading', { name: 'Users Management' });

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
