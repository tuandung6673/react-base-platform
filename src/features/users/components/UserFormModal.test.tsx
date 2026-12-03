import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { UserFormModal } from './UserFormModal';

import type { ComponentProps } from 'react';
import type { User } from '../types';

const jane: User = {
  id: 'u1',
  name: 'Jane Doe',
  email: 'jane@example.com',
  role: 'admin',
  status: 'inactive',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const john: User = { ...jane, id: 'u2', name: 'John Roe', email: 'john@example.com' };

type Props = ComponentProps<typeof UserFormModal>;

function setup(initial: Partial<Props> = {}) {
  const props: Props = {
    open: true,
    user: null,
    submitting: false,
    onSubmit: vi.fn(() => Promise.resolve()),
    onClose: vi.fn(),
    ...initial,
  };

  const view = render(<UserFormModal {...props} />);

  return {
    user: userEvent.setup(),
    props,
    rerender: (next: Partial<Props>) => view.rerender(<UserFormModal {...props} {...next} />),
  };
}

const nameInput = () => screen.getByLabelText('Name');

describe('UserFormModal', () => {
  it('opens in create mode with default values', () => {
    setup();

    expect(screen.getByText('Create User', { selector: '.ant-modal-title' })).toBeInTheDocument();
    expect(nameInput()).toHaveValue('');
    expect(screen.getByLabelText('Email')).toHaveValue('');
    expect(screen.getByText('User')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('opens in edit mode with the selected user values', () => {
    setup({ user: jane });

    expect(screen.getByText('Update User')).toBeInTheDocument();
    expect(nameInput()).toHaveValue('Jane Doe');
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeInTheDocument();
  });

  it('resets the form when reopened, even for the same user', async () => {
    const { user, rerender } = setup({ user: jane });

    await user.clear(nameInput());
    await user.type(nameInput(), 'Changed');

    rerender({ open: false, user: null });
    rerender({ open: true, user: jane });

    await waitFor(() => expect(nameInput()).toHaveValue('Jane Doe'));
  });

  it('loads the values of a different user', async () => {
    const { rerender } = setup({ user: jane });

    rerender({ open: false, user: null });
    rerender({ open: true, user: john });

    await waitFor(() => expect(nameInput()).toHaveValue('John Roe'));
  });

  it('calls onClose from Cancel and Escape when idle', async () => {
    const { user, props } = setup();

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await user.keyboard('{Escape}');

    expect(props.onClose).toHaveBeenCalledTimes(2);
  });

  it('cannot be closed while submitting', async () => {
    const { user, props } = setup({ submitting: true });

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(props.onClose).not.toHaveBeenCalled();
  });
});
