import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';

import { productsQueryKeys } from './query-keys';

import type { ProductsQueryParams } from './types';

const params: ProductsQueryParams = {
  page: 1,
  pageSize: 10,
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

describe('productsQueryKeys', () => {
  it('scopes keys by session ID', () => {
    expect(productsQueryKeys.list('session-a', params)).not.toEqual(
      productsQueryKeys.list('session-b', params),
    );
  });

  it('distinguishes list parameters', () => {
    expect(productsQueryKeys.list('session-a', params)).not.toEqual(
      productsQueryKeys.list('session-a', { ...params, page: 2 }),
    );
  });

  it('lists() prefix invalidates only the lists of the same session', async () => {
    const queryClient = new QueryClient();
    const ownList = productsQueryKeys.list('session-a', params);
    const otherSessionList = productsQueryKeys.list('session-b', params);

    queryClient.setQueryData(ownList, 'a');
    queryClient.setQueryData(otherSessionList, 'b');

    await queryClient.invalidateQueries({ queryKey: productsQueryKeys.lists('session-a') });

    expect(queryClient.getQueryState(ownList)?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(otherSessionList)?.isInvalidated).toBe(false);

    queryClient.clear();
  });
});
