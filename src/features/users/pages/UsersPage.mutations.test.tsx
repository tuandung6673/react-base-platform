import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { env } from '@/core/config/env';
import { httpClient } from '@/core/http/http-client';

import { server } from '../../../../mocks/server';
import { recordRequests } from '../../../../tests/msw-utils';
import { currentSearchParams, renderUsersPage, visibleUserNames } from './UsersPage.test-utils';

const USER_URL = `${env.apiBaseUrl}/users/:id`;

// Seed: 50 users; the newest (first row by default) is "Emily Brown" (id 50).
// alex.morgan.1@example.com belongs to id 1.

async function openCreateDialog() {
  const view = renderUsersPage();
  await screen.findByText('Total 50 users');

  await view.user.click(screen.getByRole('button', { name: /Add User/ }));
  const dialog = await screen.findByRole('dialog');

  return { ...view, dialog: within(dialog) };
}

describe('UsersPage create', () => {
  it('creates a user, closes the dialog and refreshes the list', async () => {
    const recorder = recordRequests();
    const { user, dialog } = await openCreateDialog();

    expect(dialog.getByLabelText('Name')).toHaveValue('');

    await user.type(dialog.getByLabelText('Name'), 'Test Create User');
    await user.type(dialog.getByLabelText('Email'), 'test.create@example.com');
    await user.click(dialog.getByRole('button', { name: 'Create User' }));

    expect(await screen.findByText('User created successfully.')).toBeInTheDocument();
    expect(await screen.findByText('Total 51 users')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(recorder.find('POST', '/users')).toHaveLength(1);
    recorder.stop();
  });

  it('does not send invalid data', async () => {
    const recorder = recordRequests();
    const { user, dialog } = await openCreateDialog();

    await user.type(dialog.getByLabelText('Name'), 'A');
    await user.click(dialog.getByRole('button', { name: 'Create User' }));

    expect(await dialog.findByText('Name must contain at least 2 characters.')).toBeInTheDocument();
    expect(recorder.find('POST', '/users')).toHaveLength(0);
    recorder.stop();
  });

  it('keeps the dialog and values on a duplicate email', async () => {
    const { user, dialog } = await openCreateDialog();

    await user.type(dialog.getByLabelText('Name'), 'Duplicate');
    await user.type(dialog.getByLabelText('Email'), 'alex.morgan.1@example.com');
    await user.click(dialog.getByRole('button', { name: 'Create User' }));

    expect(await dialog.findByText('Email already exists.')).toBeInTheDocument();
    expect(dialog.getByLabelText('Name')).toHaveValue('Duplicate');
    expect(dialog.getByLabelText('Email')).toHaveValue('alex.morgan.1@example.com');
    expect(screen.queryByText('User created successfully.')).not.toBeInTheDocument();
  });
});

describe('UsersPage update', () => {
  it('prefills the selected user and saves changes', async () => {
    const recorder = recordRequests();
    const { user } = renderUsersPage();
    await screen.findByText('Total 50 users');

    await user.click(screen.getByRole('button', { name: 'Edit Emily Brown' }));
    const dialog = within(await screen.findByRole('dialog'));

    expect(dialog.getByLabelText('Name')).toHaveValue('Emily Brown');
    expect(dialog.getByLabelText('Email')).toHaveValue('emily.brown.50@example.com');

    await user.clear(dialog.getByLabelText('Name'));
    await user.type(dialog.getByLabelText('Name'), 'Emily Updated');
    await user.click(dialog.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByText('User updated successfully.')).toBeInTheDocument();
    await waitFor(() => expect(visibleUserNames()).toContain('Emily Updated'));
    expect(screen.getByText('Total 50 users')).toBeInTheDocument();

    const puts = recorder.find('PUT', '/users/50');
    expect(puts).toHaveLength(1);
    recorder.stop();
  });

  it('keeps the dialog and values when the email belongs to another user', async () => {
    const { user } = renderUsersPage();
    await screen.findByText('Total 50 users');

    await user.click(screen.getByRole('button', { name: 'Edit Emily Brown' }));
    const dialog = within(await screen.findByRole('dialog'));

    await user.clear(dialog.getByLabelText('Email'));
    await user.type(dialog.getByLabelText('Email'), 'alex.morgan.1@example.com');
    await user.click(dialog.getByRole('button', { name: 'Save Changes' }));

    expect(await dialog.findByText('Email already exists.')).toBeInTheDocument();
    expect(dialog.getByLabelText('Email')).toHaveValue('alex.morgan.1@example.com');
  });
});

describe('UsersPage delete', () => {
  async function openDeleteDialog(name: string, url?: string) {
    const view = renderUsersPage(url);
    await screen.findByText(/^Total \d+ users$/);

    await view.user.click(screen.getByRole('button', { name: `Delete ${name}` }));
    const dialog = await screen.findByRole('dialog');

    return { ...view, dialog: within(dialog) };
  }

  it('sends nothing when cancelled', async () => {
    const recorder = recordRequests();
    const { user, dialog } = await openDeleteDialog('Emily Brown');

    expect(dialog.getByText(/"Emily Brown"/)).toBeInTheDocument();
    await user.click(dialog.getByRole('button', { name: 'Cancel' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(recorder.find('DELETE', '/users/50')).toHaveLength(0);
    recorder.stop();
  });

  it('deletes the confirmed user once and refreshes the list', async () => {
    const recorder = recordRequests();
    const { dialog } = await openDeleteDialog('Emily Brown');

    // Two clicks before React re-renders the loading state.
    const confirm = dialog.getByRole('button', { name: 'Delete' });
    fireEvent.click(confirm);
    fireEvent.click(confirm);

    expect(await screen.findByText('User deleted successfully.')).toBeInTheDocument();
    expect(await screen.findByText('Total 49 users')).toBeInTheDocument();
    expect(visibleUserNames()).not.toContain('Emily Brown');
    expect(recorder.find('DELETE', '/users/50')).toHaveLength(1);
    recorder.stop();
  });

  it('keeps the dialog open after a server error and allows a retry', async () => {
    server.use(http.delete(USER_URL, () => HttpResponse.json({}, { status: 500 })));
    const { user, dialog } = await openDeleteDialog('Emily Brown');

    await user.click(dialog.getByRole('button', { name: 'Delete' }));

    expect(
      await screen.findByText('Unable to delete user due to a server error. Please try again.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    server.resetHandlers();
    await user.click(dialog.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('User deleted successfully.')).toBeInTheDocument();
    expect(await screen.findByText('Total 49 users')).toBeInTheDocument();
  });

  it('reports a network failure as an unknown outcome', async () => {
    server.use(http.delete(USER_URL, () => HttpResponse.error()));
    const { user, dialog } = await openDeleteDialog('Emily Brown');

    await user.click(dialog.getByRole('button', { name: 'Delete' }));

    expect(
      await screen.findByText(/Unable to confirm whether the user was deleted/),
    ).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('closes the dialog and refreshes the list when the user no longer exists', async () => {
    const { user, dialog } = await openDeleteDialog('Emily Brown');
    // Another client deleted the record after the list was loaded.
    await httpClient.delete('/users/50');
    const recorder = recordRequests();

    await user.click(dialog.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText(/This user no longer exists/)).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await screen.findByText('Total 49 users')).toBeInTheDocument();
    expect(recorder.find('GET', '/users').length).toBeGreaterThan(0);
    recorder.stop();
  });

  it('moves to the last valid page after deleting the only row of the last page', async () => {
    // 13 inactive users -> remove 2 so the second page holds exactly one row.
    const { user } = renderUsersPage('/users?page=2&pageSize=10&status=inactive&sortBy=name');
    await screen.findByText('Total 13 users');
    await httpClient.delete('/users/45');
    await httpClient.delete('/users/49');
    await user.click(screen.getByRole('button', { name: /Refresh/ }));
    await screen.findByText('Total 11 users');
    expect(visibleUserNames()).toHaveLength(1);

    const [deleteButton] = screen.getAllByRole('button', { name: /^Delete / });
    if (!deleteButton) {
      throw new Error('Delete button not found');
    }
    await user.click(deleteButton);
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Delete' }),
    );

    await waitFor(() => expect(currentSearchParams().get('page')).toBe('1'));
    expect(await screen.findByText('Total 10 users')).toBeInTheDocument();
    expect(currentSearchParams().get('status')).toBe('inactive');
    expect(currentSearchParams().get('sortBy')).toBe('name');
    expect(currentSearchParams().get('pageSize')).toBe('10');
  });

  it('keeps the page when deleting a row of a page that still has records', async () => {
    const { user, dialog } = await openDeleteDialog('Emily Davis', '/users?page=2');

    await user.click(dialog.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('Total 49 users')).toBeInTheDocument();
    expect(currentSearchParams().get('page')).toBe('2');
  });

  it('still creates and updates users after a deletion', async () => {
    const { user, dialog } = await openDeleteDialog('Emily Brown');
    await user.click(dialog.getByRole('button', { name: 'Delete' }));
    await screen.findByText('Total 49 users');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: /Add User/ }));
    const form = within(await screen.findByRole('dialog'));
    await user.type(form.getByLabelText('Name'), 'After Delete');
    await user.type(form.getByLabelText('Email'), 'after.delete@example.com');
    await user.click(form.getByRole('button', { name: 'Create User' }));

    expect(await screen.findByText('Total 50 users')).toBeInTheDocument();
  });
});
