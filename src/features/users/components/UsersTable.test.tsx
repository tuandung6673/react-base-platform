import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { UsersTable } from './UsersTable';

import type { ComponentProps } from 'react';
import type { User } from '../types';

const jane: User = {
  id: 'u1',
  name: 'Jane Doe',
  email: 'jane@example.com',
  role: 'admin',
  status: 'active',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
};

const john: User = {
  ...jane,
  id: 'u2',
  name: 'John Roe',
  email: 'john@example.com',
  role: 'user',
  status: 'inactive',
};

function renderTable(props: Partial<ComponentProps<typeof UsersTable>> = {}) {
  const callbacks = {
    onPageChange: vi.fn(),
    onSortChange: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
  };

  render(
    <UsersTable
      users={[jane, john]}
      total={2}
      page={1}
      pageSize={10}
      sortBy="createdAt"
      sortOrder="desc"
      loading={false}
      actionsDisabled={false}
      {...callbacks}
      {...props}
    />,
  );

  return { user: userEvent.setup(), ...callbacks };
}

function rowOf(name: string) {
  const row = screen.getByText(name).closest('tr');

  if (!row) {
    throw new Error(`Row for ${name} not found`);
  }

  return within(row);
}

describe('UsersTable', () => {
  it('renders rows with role and status labels', () => {
    renderTable();

    expect(rowOf('Jane Doe').getByText('jane@example.com')).toBeInTheDocument();
    expect(rowOf('Jane Doe').getByText('Administrator')).toBeInTheDocument();
    expect(rowOf('Jane Doe').getByText('Active')).toBeInTheDocument();
    expect(rowOf('John Roe').getByText('User')).toBeInTheDocument();
    expect(rowOf('John Roe').getByText('Inactive')).toBeInTheDocument();
    expect(screen.getByText('Total 2 users')).toBeInTheDocument();
  });

  it('shows the empty state only when not loading', () => {
    renderTable({ users: [], total: 0 });
    expect(screen.getByText('No users found')).toBeInTheDocument();
  });

  it('does not show the empty state while loading', () => {
    renderTable({ users: [], total: 0, loading: true });
    expect(screen.queryByText('No users found')).not.toBeInTheDocument();
  });

  it('reports page changes', async () => {
    const { user, onPageChange } = renderTable({ total: 25 });

    await user.click(screen.getByRole('button', { name: 'Page 2' }));

    expect(onPageChange).toHaveBeenCalledWith(2, 10);
  });

  it('sorts by name ascending first', async () => {
    const first = renderTable();
    await first.user.click(screen.getByRole('columnheader', { name: /^Name/ }));
    expect(first.onSortChange).toHaveBeenLastCalledWith('name', 'asc');
  });

  it('sorts descending from ascending', async () => {
    const { user, onSortChange } = renderTable({ sortBy: 'name', sortOrder: 'asc' });
    await user.click(screen.getByRole('columnheader', { name: /^Name/ }));
    expect(onSortChange).toHaveBeenLastCalledWith('name', 'desc');
  });

  it('restores the default sort when sorting is cleared', async () => {
    const { user, onSortChange } = renderTable({ sortBy: 'name', sortOrder: 'desc' });
    await user.click(screen.getByRole('columnheader', { name: /^Name/ }));
    expect(onSortChange).toHaveBeenLastCalledWith('createdAt', 'desc');
  });

  it('switches the default date sort to ascending', async () => {
    const { user, onSortChange } = renderTable();
    await user.click(screen.getByRole('columnheader', { name: /^Created At/ }));
    expect(onSortChange).toHaveBeenLastCalledWith('createdAt', 'asc');
  });

  it('passes the selected record to edit and delete callbacks', async () => {
    const { user, onEdit, onDelete } = renderTable();

    await user.click(screen.getByRole('button', { name: 'Edit John Roe' }));
    await user.click(screen.getByRole('button', { name: 'Delete Jane Doe' }));

    expect(onEdit).toHaveBeenCalledWith(john);
    expect(onDelete).toHaveBeenCalledWith(jane);
  });

  it('disables row actions when actions are disabled', () => {
    renderTable({ actionsDisabled: true });

    expect(screen.getByRole('button', { name: 'Edit Jane Doe' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Delete Jane Doe' })).toBeDisabled();
  });
});
