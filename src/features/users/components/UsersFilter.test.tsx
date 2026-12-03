import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { UsersFilter } from './UsersFilter';

import type { ComponentProps } from 'react';

function renderFilter(props: Partial<ComponentProps<typeof UsersFilter>> = {}) {
  const callbacks = {
    onSearchChange: vi.fn(),
    onStatusChange: vi.fn(),
    onReset: vi.fn(),
  };

  render(<UsersFilter search="" {...callbacks} {...props} />);

  return { user: userEvent.setup(), ...callbacks };
}

describe('UsersFilter', () => {
  it('shows the controlled search value', () => {
    renderFilter({ search: 'alex' });

    expect(screen.getByRole('textbox', { name: 'Search users' })).toHaveValue('alex');
  });

  it('reports search input changes', async () => {
    const { user, onSearchChange } = renderFilter();

    await user.type(screen.getByRole('textbox', { name: 'Search users' }), 'a');

    expect(onSearchChange).toHaveBeenCalledWith('a');
  });

  it('reports the selected status', async () => {
    const { user, onStatusChange } = renderFilter();

    await user.click(screen.getByRole('combobox', { name: 'Filter by status' }));
    await user.click(await screen.findByTitle('Inactive'));

    expect(onStatusChange).toHaveBeenCalledWith('inactive');
  });

  it('reports a cleared status as undefined', async () => {
    const { user, onStatusChange } = renderFilter({ status: 'active' });

    const clear = document.querySelector('.ant-select-clear');
    if (!(clear instanceof HTMLElement)) {
      throw new Error('Clear icon not found');
    }

    await user.click(clear);

    expect(onStatusChange).toHaveBeenCalledWith(undefined);
  });

  it('calls onReset', async () => {
    const { user, onReset } = renderFilter();

    await user.click(screen.getByRole('button', { name: /reset/i }));

    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
