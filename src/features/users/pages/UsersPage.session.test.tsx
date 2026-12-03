import { act, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { useAuthStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';

import { server } from '../../../../mocks/server';
import { recordRequests, waitForMockedResponse } from '../../../../tests/msw-utils';
import { signInTestUser } from '../../../../tests/render-with-providers';
import { renderUsersPage, visibleUserNames } from './UsersPage.test-utils';

const USERS_URL = `${env.apiBaseUrl}/users`;

/** Logout and login again with the same demo token: a new session ID. */
function switchSession() {
  act(() => {
    useAuthStore.getState().clearSession();
    signInTestUser();
  });
}

/** Holds matching requests until `release()` and then answers with `respond()`. */
function holdRequests(method: 'get' | 'post' | 'delete', url: string, respond: () => Response) {
  let release: () => void = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });

  server.use(
    http[method](url, async () => {
      await released;
      return respond();
    }),
  );

  return release;
}

describe('UsersPage session isolation', () => {
  it('does not show the previous session list while the new session loads', async () => {
    renderUsersPage();
    await screen.findByText('Total 50 users');

    const release = holdRequests('get', USERS_URL, () =>
      HttpResponse.json({ items: [], total: 0, page: 1, pageSize: 10 }),
    );
    switchSession();

    await waitFor(() => expect(visibleUserNames()).toEqual([]));
    expect(screen.queryByText('Emily Brown')).not.toBeInTheDocument();

    release();
    expect(await screen.findByText('No users found')).toBeInTheDocument();
  });

  it('closes an open delete confirmation without deleting when the session changes', async () => {
    const recorder = recordRequests();
    const { user } = renderUsersPage();
    await screen.findByText('Total 50 users');

    await user.click(screen.getByRole('button', { name: 'Delete Emily Brown' }));
    await screen.findByRole('dialog');

    switchSession();

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(recorder.find('DELETE', '/users/50')).toHaveLength(0);
    recorder.stop();
  });

  it('does not report a delete that completes after the session changed', async () => {
    const release = holdRequests(
      'delete',
      `${USERS_URL}/:id`,
      () => new Response(null, { status: 204 }),
    );
    const { user } = renderUsersPage();
    await screen.findByText('Total 50 users');

    await user.click(screen.getByRole('button', { name: 'Delete Emily Brown' }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Delete' }),
    );

    switchSession();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    // Let the old mutation settle, then verify nothing was reported to the new session.
    const settled = waitForMockedResponse('DELETE', '/users/50');
    release();
    await act(() => settled);
    expect(screen.queryByText('User deleted successfully.')).not.toBeInTheDocument();
  });

  it('does not report a create that completes after the session changed', async () => {
    const release = holdRequests('post', USERS_URL, () => HttpResponse.json({}, { status: 201 }));
    const { user } = renderUsersPage();
    await screen.findByText('Total 50 users');

    await user.click(screen.getByRole('button', { name: /Add User/ }));
    const dialog = within(await screen.findByRole('dialog'));
    await user.type(dialog.getByLabelText('Name'), 'Old Session');
    await user.type(dialog.getByLabelText('Email'), 'old.session@example.com');
    await user.click(dialog.getByRole('button', { name: /Create User/ }));

    switchSession();

    const settled = waitForMockedResponse('POST', '/users');
    release();
    await act(() => settled);
    expect(screen.queryByText('User created successfully.')).not.toBeInTheDocument();
  });
});
