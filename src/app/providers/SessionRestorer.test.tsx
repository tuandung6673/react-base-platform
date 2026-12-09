import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { useAuthStore } from '@/core/auth/auth.store';
import { env } from '@/core/config/env';

import { server } from '../../../mocks/server';
import { SessionRestorer } from './SessionRestorer';

const REFRESH_URL = `${env.apiBaseUrl}/Login/PostRefreshToken`;

function renderRestorer() {
  return render(
    <SessionRestorer>
      <p>app content</p>
    </SessionRestorer>,
  );
}

describe('SessionRestorer', () => {
  it('restores the session from the refresh cookie before showing the app', async () => {
    server.use(
      http.post(REFRESH_URL, () =>
        HttpResponse.json({ id: 'u1', username: 'admin', role: 'admin', token: 'new-token' }),
      ),
    );

    renderRestorer();

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('app content')).not.toBeInTheDocument();

    expect(await screen.findByText('app content')).toBeInTheDocument();
    expect(useAuthStore.getState()).toMatchObject({
      status: 'authenticated',
      accessToken: 'new-token',
      user: { id: 'u1', name: 'admin', role: 'admin' },
    });
  });

  it('shows the app signed out when there is no valid refresh cookie', async () => {
    server.use(http.post(REFRESH_URL, () => new HttpResponse(null, { status: 401 })));

    renderRestorer();

    expect(await screen.findByText('app content')).toBeInTheDocument();
    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });

  it('shows the app signed out when the server cannot be reached', async () => {
    server.use(http.post(REFRESH_URL, () => HttpResponse.error()));

    renderRestorer();

    expect(await screen.findByText('app content')).toBeInTheDocument();
    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });
});
