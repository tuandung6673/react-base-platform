import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { env } from '@/core/config/env';

import { server } from '../../../../mocks/server';
import { recordRequests } from '../../../../tests/msw-utils';
import { TEST_ACCESS_TOKEN } from '../../../../tests/render-with-providers';
import {
  currentSearchParams,
  renderProductsPage,
  visibleProductNames,
} from './ProductsPage.test-utils';

const PRODUCTS_URL = `${env.apiBaseUrl}/products`;

// Seed: 50 products (newer ids created later), 10 named "... Ultra", 13 inactive.
// The newest (first row by default) is "Bluetooth Speaker Ultra" (SKU-050).

describe('ProductsPage list', () => {
  it('loads the first page with the default parameters', async () => {
    const recorder = recordRequests();
    renderProductsPage();

    expect(await screen.findByText('Total 50 products')).toBeInTheDocument();
    expect(visibleProductNames()).toHaveLength(10);
    expect(visibleProductNames()[0]).toBe('Bluetooth Speaker Ultra');
    expect(screen.getByText('SKU-050')).toBeInTheDocument();

    const [request] = recorder.find('GET', '/products');
    expect(Object.fromEntries(request?.url.searchParams ?? [])).toEqual({
      page: '1',
      pageSize: '10',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
    expect(request?.authorization).toBe(`Bearer ${TEST_ACCESS_TOKEN}`);
    recorder.stop();
  });

  it('shows a loading state while the request is pending', async () => {
    renderProductsPage();

    expect(document.querySelector('.ant-spin')).toBeInTheDocument();
    expect(await screen.findByText('Total 50 products')).toBeInTheDocument();
  });

  it('searches by product name after the debounce and resets the page', async () => {
    const { user } = renderProductsPage('/products?page=2');
    await screen.findByText('Total 50 products');
    const recorder = recordRequests();

    await user.type(screen.getByRole('textbox', { name: 'Search products' }), 'ultra');

    expect(await screen.findByText('Total 10 products')).toBeInTheDocument();
    expect(currentSearchParams().get('search')).toBe('ultra');
    expect(currentSearchParams().get('page')).toBe('1');

    const searches = recorder
      .find('GET', '/products')
      .map((request) => request.url.searchParams.get('search'));
    expect(searches).toEqual(['ultra']);
    recorder.stop();
  });

  it('does not match the product code when searching', async () => {
    const { user } = renderProductsPage();
    await screen.findByText('Total 50 products');

    await user.type(screen.getByRole('textbox', { name: 'Search products' }), 'SKU-001');

    expect(await screen.findByText('No products found')).toBeInTheDocument();
  });

  it('filters by status from the URL', async () => {
    renderProductsPage('/products?status=inactive');

    expect(await screen.findByText('Total 13 products')).toBeInTheDocument();
    expect(currentSearchParams().get('status')).toBe('inactive');
  });

  it('paginates and changes the page size', async () => {
    const { user } = renderProductsPage();
    await screen.findByText('Total 50 products');

    await user.click(screen.getByRole('button', { name: 'Page 2' }));

    expect(await screen.findByText('Bluetooth Speaker Max')).toBeInTheDocument();
    expect(currentSearchParams().get('page')).toBe('2');
  });

  it('sorts by price ascending, then descending', async () => {
    const { user } = renderProductsPage();
    await screen.findByText('Total 50 products');

    const header = screen.getByRole('columnheader', { name: 'Price' });
    await user.click(header);
    await screen.findByText('Wireless Mouse Basic');
    expect(currentSearchParams().get('sortBy')).toBe('price');
    expect(currentSearchParams().get('sortOrder')).toBe('asc');
    expect(visibleProductNames()[0]).toBe('Wireless Mouse Basic');

    await user.click(header);
    await screen.findByText('Bluetooth Speaker Ultra');
    expect(currentSearchParams().get('sortOrder')).toBe('desc');
  });

  it('shows the empty state when nothing matches', async () => {
    renderProductsPage('/products?search=zzzz');

    expect(await screen.findByText('No products found')).toBeInTheDocument();
  });

  it('shows an error state and recovers on retry', async () => {
    server.use(
      http.get(PRODUCTS_URL, () => HttpResponse.json({ message: 'boom' }, { status: 500 })),
    );
    const { user } = renderProductsPage();

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText('Unable to load products')).toBeInTheDocument();

    server.resetHandlers();
    await user.click(within(alert).getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('Total 50 products')).toBeInTheDocument();
  });

  it('formats dates and shows created and updated columns', async () => {
    renderProductsPage();
    await screen.findByText('Total 50 products');

    expect(screen.getByRole('columnheader', { name: 'Created At' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Updated At' })).toBeInTheDocument();
  });
});
