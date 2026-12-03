import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { env } from '@/core/config/env';

import { server } from '../../../../mocks/server';
import { recordRequests } from '../../../../tests/msw-utils';
import { TEST_ACCESS_TOKEN } from '../../../../tests/render-with-providers';
import { currentSearchParams, renderUsersPage, visibleUserNames } from './UsersPage.test-utils';

const USERS_URL = `${env.apiBaseUrl}/users`;

// Seed: 50 users (ids 1–50, newer ids created later), 5 named Alex, 13 inactive.

describe('UsersPage list', () => {
  it('loads the first page with the default parameters', async () => {
    const recorder = recordRequests();
    renderUsersPage();

    expect(await screen.findByText('Total 50 users')).toBeInTheDocument();
    expect(visibleUserNames()).toHaveLength(10);
    expect(visibleUserNames()[0]).toBe('Emily Brown');

    const [request] = recorder.find('GET', '/users');
    expect(Object.fromEntries(request?.url.searchParams ?? [])).toEqual({
      page: '1',
      pageSize: '10',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
    expect(request?.authorization).toBe(`Bearer ${TEST_ACCESS_TOKEN}`);
    recorder.stop();
  });

  it('applies only the final search keyword after the debounce and resets the page', async () => {
    const { user } = renderUsersPage('/users?page=2');
    await screen.findByText('Total 50 users');
    const recorder = recordRequests();

    await user.type(screen.getByRole('textbox', { name: 'Search users' }), 'alex');

    expect(await screen.findByText('Total 5 users')).toBeInTheDocument();
    expect(currentSearchParams().get('search')).toBe('alex');
    expect(currentSearchParams().get('page')).toBe('1');

    const searches = recorder
      .find('GET', '/users')
      .map((request) => request.url.searchParams.get('search'));
    expect(searches).toEqual(['alex']);
    recorder.stop();
  });

  it('searches by email', async () => {
    const { user } = renderUsersPage();
    await screen.findByText('Total 50 users');

    await user.type(screen.getByRole('textbox', { name: 'Search users' }), 'morgan.1@');

    expect(await screen.findByText('Total 1 users')).toBeInTheDocument();
    expect(visibleUserNames()).toEqual(['Alex Morgan']);
  });

  it('filters by status and resets the page', async () => {
    const { user } = renderUsersPage('/users?page=2');
    await screen.findByText('Total 50 users');

    await user.click(screen.getByRole('combobox', { name: 'Filter by status' }));
    await user.click(await screen.findByTitle('Inactive'));

    expect(await screen.findByText('Total 13 users')).toBeInTheDocument();
    expect(currentSearchParams().get('status')).toBe('inactive');
    expect(currentSearchParams().get('page')).toBe('1');
  });

  it('changes page while keeping filters, and resets the page when the size changes', async () => {
    const { user } = renderUsersPage('/users?status=active');
    await screen.findByText('Total 37 users');

    await user.click(screen.getByRole('button', { name: 'Page 2' }));

    await waitFor(() => expect(currentSearchParams().get('page')).toBe('2'));
    expect(currentSearchParams().get('status')).toBe('active');

    await user.click(screen.getByTitle('10 / page'));
    await user.click(await screen.findByTitle('20 / page'));

    await waitFor(() => expect(currentSearchParams().get('pageSize')).toBe('20'));
    expect(currentSearchParams().get('page')).toBe('1');
    expect(currentSearchParams().get('status')).toBe('active');
    await waitFor(() => expect(visibleUserNames()).toHaveLength(20));
  });

  it('sorts on the server across all records', async () => {
    const { user } = renderUsersPage('/users?page=3');
    await screen.findByText('Total 50 users');

    await user.click(screen.getByRole('columnheader', { name: /^Name/ }));

    await waitFor(() => expect(visibleUserNames()[0]).toBe('Alex Brown'));
    expect(currentSearchParams().get('sortBy')).toBe('name');
    expect(currentSearchParams().get('sortOrder')).toBe('asc');
    expect(currentSearchParams().get('page')).toBe('1');
  });

  it('sends only valid values for an invalid URL', async () => {
    const recorder = recordRequests();
    renderUsersPage('/users?page=-1&pageSize=999&status=unknown&sortBy=invalid&sortOrder=x');

    await screen.findByText('Total 50 users');

    const [request] = recorder.find('GET', '/users');
    expect(Object.fromEntries(request?.url.searchParams ?? [])).toEqual({
      page: '1',
      pageSize: '10',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
    recorder.stop();
  });

  it('restores the applied state and the search input on back and forward', async () => {
    const { user } = renderUsersPage();
    await screen.findByText('Total 50 users');
    const searchInput = screen.getByRole('textbox', { name: 'Search users' });

    await user.click(screen.getByRole('button', { name: 'Page 2' }));
    await waitFor(() => expect(currentSearchParams().get('page')).toBe('2'));

    await user.type(searchInput, 'alex');
    await screen.findByText('Total 5 users');

    // Search replaced the page-2 entry, so Back returns to the first entry.
    await user.click(screen.getByRole('button', { name: 'History back' }));
    await waitFor(() => expect(currentSearchParams().get('search')).toBeNull());
    expect(searchInput).toHaveValue('');
    expect(await screen.findByText('Total 50 users')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'History forward' }));
    await waitFor(() => expect(currentSearchParams().get('search')).toBe('alex'));
    expect(searchInput).toHaveValue('alex');
  });

  it('reset clears the draft search and all parameters', async () => {
    const { user } = renderUsersPage('/users?status=inactive&page=2');
    await screen.findByText('Total 13 users');

    await user.type(screen.getByRole('textbox', { name: 'Search users' }), 'pending');
    await user.click(screen.getByRole('button', { name: /reset/i }));

    expect(await screen.findByText('Total 50 users')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Search users' })).toHaveValue('');
    expect(currentSearchParams().toString()).toBe('');
  });

  it('shows the empty state without an error for no matches', async () => {
    const { user } = renderUsersPage();
    await screen.findByText('Total 50 users');

    await user.type(screen.getByRole('textbox', { name: 'Search users' }), 'zzzzzzzz');

    expect(await screen.findByText('No users found')).toBeInTheDocument();
    expect(screen.queryByText('Unable to load users')).not.toBeInTheDocument();
  });

  it('shows an error and recovers on retry', async () => {
    server.use(http.get(USERS_URL, () => HttpResponse.json({}, { status: 500 })));
    const { user } = renderUsersPage();

    expect(await screen.findByText('Unable to load users')).toBeInTheDocument();
    expect(screen.queryByText('No users found')).not.toBeInTheDocument();

    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('Total 50 users')).toBeInTheDocument();
    expect(screen.queryByText('Unable to load users')).not.toBeInTheDocument();
  });

  it('shows a network error', async () => {
    server.use(http.get(USERS_URL, () => HttpResponse.error()));
    renderUsersPage();

    expect(await screen.findByText('Unable to load users')).toBeInTheDocument();
    expect(screen.getByText('Unable to connect to the server.')).toBeInTheDocument();
  });

  it('does not correct an out-of-range page from a failed response', async () => {
    server.use(http.get(USERS_URL, () => HttpResponse.json({}, { status: 500 })));
    renderUsersPage('/users?page=9');

    await screen.findByText('Unable to load users');

    expect(currentSearchParams().get('page')).toBe('9');
  });

  it('corrects an out-of-range page to the last page after a successful response', async () => {
    renderUsersPage('/users?page=9&status=inactive&sortBy=name&sortOrder=asc');

    await waitFor(() => expect(currentSearchParams().get('page')).toBe('2'));
    expect(currentSearchParams().get('status')).toBe('inactive');
    expect(currentSearchParams().get('sortBy')).toBe('name');
    expect(await screen.findByText('Total 13 users')).toBeInTheDocument();
  });

  it('corrects to page 1 when nothing matches', async () => {
    renderUsersPage('/users?page=3&search=zzzzzzzz');

    await waitFor(() => expect(currentSearchParams().get('page')).toBe('1'));
    expect(currentSearchParams().get('search')).toBe('zzzzzzzz');
  });
});
