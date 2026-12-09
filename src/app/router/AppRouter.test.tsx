import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { useAuthStore } from '@/core/auth/auth.store';

import { renderWithProviders, signInTestUser } from '../../../tests/render-with-providers';
import { AppRouter } from './AppRouter';

/** AppRouter owns a BrowserRouter, so routes are driven through jsdom's history. */
function renderAppAt(url: string) {
  window.history.replaceState(null, '', url);

  return renderWithProviders(<AppRouter />, { initialEntries: null });
}

async function signInWith(
  user: ReturnType<typeof renderAppAt>['user'],
  username: string,
  password = 'secret',
) {
  await user.type(await screen.findByLabelText('Tên đăng nhập'), username);
  await user.type(screen.getByLabelText('Mật khẩu'), password);
  await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
}

describe('AppRouter', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('sends a guest to login and returns an admin to the requested admin page', async () => {
    const { user } = renderAppAt('/admin/categories');

    await waitFor(() => expect(window.location.pathname).toBe('/login'));
    await signInWith(user, 'admin');

    expect(await screen.findByRole('heading', { name: 'Loại sản phẩm' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin/categories');
    expect(useAuthStore.getState().user?.role).toBe('admin');
  });

  it('opens a category URL after login instead of the not found page', async () => {
    const url = '/admin/categories/70d1bda9-4c0e-463d-b5a1-809ea639bb4c';
    const { user } = renderAppAt(url);

    await signInWith(user, 'admin');

    expect(await screen.findByRole('heading', { name: 'Chi tiết loại' })).toBeInTheDocument();
    expect(window.location.pathname).toBe(url);
  });

  it('keeps a customer out of the admin area', async () => {
    const { user } = renderAppAt('/admin/categories');

    await signInWith(user, 'customer');

    expect(await screen.findByText('Xin chào, customer')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
  });

  it('shows an error and stays signed out for a wrong password', async () => {
    const { user } = renderAppAt('/login');

    await signInWith(user, 'admin', 'wrong');

    expect(await screen.findByText('Sai tên đăng nhập hoặc mật khẩu.')).toBeInTheDocument();
    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });

  it('returns to login after logout', async () => {
    signInTestUser('admin');
    const { user } = renderAppAt('/admin');

    await user.click(await screen.findByRole('button', { name: /Đăng xuất/ }));

    await waitFor(() => expect(window.location.pathname).toBe('/login'));
    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });

  it('shows the not found page for unknown routes', async () => {
    renderAppAt('/does-not-exist');

    expect(
      await screen.findByText('Sorry, the page you visited does not exist.'),
    ).toBeInTheDocument();
  });
});
