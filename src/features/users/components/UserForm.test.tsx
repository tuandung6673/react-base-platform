import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { UserForm } from './UserForm';

import type { ComponentProps } from 'react';
import type { UserFormValues } from '../schemas/user.schema';

const blank: UserFormValues = { name: '', email: '', role: 'user', status: 'active' };

function renderForm(props: Partial<ComponentProps<typeof UserForm>> = {}) {
  const onSubmit = vi.fn<(values: UserFormValues) => Promise<void>>(() => Promise.resolve());
  const onCancel = vi.fn();

  render(
    <UserForm
      initialValues={blank}
      submitting={false}
      submitLabel="Create User"
      onSubmit={onSubmit}
      onCancel={onCancel}
      {...props}
    />,
  );

  return { user: userEvent.setup(), onSubmit, onCancel };
}

const nameInput = () => screen.getByLabelText('Name');
const emailInput = () => screen.getByLabelText('Email');
const submitButton = () => screen.getByRole('button', { name: /Create User/ });

describe('UserForm', () => {
  it('renders the initial values', () => {
    renderForm({
      initialValues: { name: 'Jane', email: 'jane@example.com', role: 'admin', status: 'inactive' },
    });

    expect(nameInput()).toHaveValue('Jane');
    expect(emailInput()).toHaveValue('jane@example.com');
    expect(screen.getByText('Administrator')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();
  });

  it('does not submit invalid values and shows field errors', async () => {
    const { user, onSubmit } = renderForm();

    await user.type(emailInput(), 'not-an-email');
    await user.click(submitButton());

    expect(await screen.findByText('Name must contain at least 2 characters.')).toBeInTheDocument();
    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the parsed (trimmed) values', async () => {
    const { user, onSubmit } = renderForm();

    await user.type(nameInput(), '  Jane Doe  ');
    await user.type(emailInput(), ' jane@example.com ');
    await user.click(screen.getByLabelText('Role'));
    await user.click(await screen.findByTitle('Administrator'));
    await user.click(submitButton());

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: 'Jane Doe',
        email: 'jane@example.com',
        role: 'admin',
        status: 'active',
      }),
    );
  });

  it('submits with Enter', async () => {
    const { user, onSubmit } = renderForm({
      initialValues: { ...blank, name: 'Jane Doe', email: 'jane@example.com' },
    });

    await user.type(nameInput(), '{Enter}');

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  });

  it('shows a submission error and keeps the entered values', async () => {
    const { user, onSubmit } = renderForm();
    onSubmit.mockRejectedValueOnce(new Error('Email already exists.'));

    await user.type(nameInput(), 'Jane Doe');
    await user.type(emailInput(), 'jane@example.com');
    await user.click(submitButton());

    expect(await screen.findByRole('alert')).toHaveTextContent('Email already exists.');
    expect(nameInput()).toHaveValue('Jane Doe');
    expect(emailInput()).toHaveValue('jane@example.com');
  });

  it('prevents repeated submission and cancel while pending', async () => {
    let finish: () => void = () => {};
    const { user, onSubmit, onCancel } = renderForm({
      initialValues: { ...blank, name: 'Jane Doe', email: 'jane@example.com' },
    });
    onSubmit.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );

    await user.click(submitButton());
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));

    await user.click(submitButton());
    await user.type(nameInput(), '{Enter}');

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    expect(nameInput()).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).not.toHaveBeenCalled();

    finish();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled());
  });

  it('disables the form while the parent reports a pending request', () => {
    renderForm({ submitting: true });

    expect(nameInput()).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
  });
});
