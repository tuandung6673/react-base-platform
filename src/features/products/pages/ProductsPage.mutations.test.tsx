import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { env } from '@/core/config/env';

import { server } from '../../../../mocks/server';
import { recordRequests } from '../../../../tests/msw-utils';
import { renderProductsPage, visibleProductNames } from './ProductsPage.test-utils';

// Seed: 50 products; the newest (first row by default) is "Bluetooth Speaker Ultra" (id 50, SKU-050).

const NEWEST = 'Bluetooth Speaker Ultra';

async function openCreateDialog() {
  const view = renderProductsPage();
  await screen.findByText('Total 50 products');

  await view.user.click(screen.getByRole('button', { name: /Add Product/ }));
  const dialog = await screen.findByRole('dialog');

  return { ...view, dialog: within(dialog) };
}

describe('ProductsPage create', () => {
  it('creates a product, closes the dialog and refreshes the list', async () => {
    const recorder = recordRequests();
    const { user, dialog } = await openCreateDialog();

    await user.type(dialog.getByLabelText('Name'), 'Test Create Product');
    await user.type(dialog.getByLabelText('Code'), 'new-001');
    await user.clear(dialog.getByLabelText('Price'));
    await user.type(dialog.getByLabelText('Price'), '99000');
    await user.click(dialog.getByRole('button', { name: 'Create Product' }));

    expect(await screen.findByText('Product created successfully.')).toBeInTheDocument();
    expect(await screen.findByText('Total 51 products')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    const [post] = recorder.find('POST', '/products');
    expect(recorder.find('POST', '/products')).toHaveLength(1);
    expect(post).toBeDefined();
    recorder.stop();
  });

  it('shows validation errors and sends nothing for invalid data', async () => {
    const recorder = recordRequests();
    const { user, dialog } = await openCreateDialog();

    await user.type(dialog.getByLabelText('Name'), 'A');
    await user.type(dialog.getByLabelText('Code'), 'a b');
    await user.click(dialog.getByRole('button', { name: 'Create Product' }));

    expect(await dialog.findByText('Name must contain at least 2 characters.')).toBeInTheDocument();
    expect(
      dialog.getByText('Code may only contain letters, digits and hyphens.'),
    ).toBeInTheDocument();
    expect(recorder.find('POST', '/products')).toHaveLength(0);
    recorder.stop();
  });

  it('keeps the dialog and values on a duplicate code', async () => {
    const { user, dialog } = await openCreateDialog();

    await user.type(dialog.getByLabelText('Name'), 'Duplicate');
    await user.type(dialog.getByLabelText('Code'), 'sku-001');
    await user.click(dialog.getByRole('button', { name: 'Create Product' }));

    expect(await dialog.findByText('Product code already exists.')).toBeInTheDocument();
    expect(dialog.getByLabelText('Name')).toHaveValue('Duplicate');
    expect(screen.queryByText('Product created successfully.')).not.toBeInTheDocument();
  });
});

describe('ProductsPage update', () => {
  it('prefills the selected product and saves changes', async () => {
    const recorder = recordRequests();
    const { user } = renderProductsPage();
    await screen.findByText('Total 50 products');

    await user.click(screen.getByRole('button', { name: `Edit ${NEWEST}` }));
    const dialog = within(await screen.findByRole('dialog'));

    expect(dialog.getByLabelText('Name')).toHaveValue(NEWEST);
    expect(dialog.getByLabelText('Code')).toHaveValue('SKU-050');

    await user.clear(dialog.getByLabelText('Name'));
    await user.type(dialog.getByLabelText('Name'), 'Speaker Updated');
    await user.click(dialog.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByText('Product updated successfully.')).toBeInTheDocument();
    await waitFor(() => expect(visibleProductNames()).toContain('Speaker Updated'));
    expect(recorder.find('PUT', '/products/50')).toHaveLength(1);
    recorder.stop();
  });

  it('keeps the dialog when the code belongs to another product', async () => {
    const { user } = renderProductsPage();
    await screen.findByText('Total 50 products');

    await user.click(screen.getByRole('button', { name: `Edit ${NEWEST}` }));
    const dialog = within(await screen.findByRole('dialog'));

    await user.clear(dialog.getByLabelText('Code'));
    await user.type(dialog.getByLabelText('Code'), 'SKU-001');
    await user.click(dialog.getByRole('button', { name: 'Save Changes' }));

    expect(await dialog.findByText('Product code already exists.')).toBeInTheDocument();
    expect(dialog.getByLabelText('Code')).toHaveValue('SKU-001');
  });
});

describe('ProductsPage delete', () => {
  async function openDeleteDialog(name: string) {
    const view = renderProductsPage();
    await screen.findByText(/^Total \d+ products$/);

    await view.user.click(screen.getByRole('button', { name: `Delete ${name}` }));
    const dialog = await screen.findByRole('dialog');

    return { ...view, dialog: within(dialog) };
  }

  it('sends nothing when cancelled', async () => {
    const recorder = recordRequests();
    const { user, dialog } = await openDeleteDialog(NEWEST);

    expect(dialog.getByText(new RegExp(`"${NEWEST}"`))).toBeInTheDocument();
    await user.click(dialog.getByRole('button', { name: 'Cancel' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(recorder.find('DELETE', '/products/50')).toHaveLength(0);
    recorder.stop();
  });

  it('deletes the confirmed product once and refreshes the list', async () => {
    const recorder = recordRequests();
    const { dialog } = await openDeleteDialog(NEWEST);

    const confirm = dialog.getByRole('button', { name: 'Delete' });
    fireEvent.click(confirm);
    fireEvent.click(confirm);

    expect(await screen.findByText('Product deleted successfully.')).toBeInTheDocument();
    expect(await screen.findByText('Total 49 products')).toBeInTheDocument();
    expect(recorder.find('DELETE', '/products/50')).toHaveLength(1);
    recorder.stop();
  });

  it('keeps the dialog open for a retry after a server error', async () => {
    server.use(
      http.delete(`${env.apiBaseUrl}/products/:id`, () =>
        HttpResponse.json({ message: 'boom' }, { status: 500 }),
      ),
    );
    const { user, dialog } = await openDeleteDialog(NEWEST);

    await user.click(dialog.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText(/due to a server error/)).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('refreshes the list when the product no longer exists', async () => {
    server.use(
      http.delete(`${env.apiBaseUrl}/products/:id`, () =>
        HttpResponse.json({ message: 'gone' }, { status: 404 }),
      ),
    );
    const { user, dialog } = await openDeleteDialog(NEWEST);

    await user.click(dialog.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText(/no longer exists/)).toBeInTheDocument();
  });
});
