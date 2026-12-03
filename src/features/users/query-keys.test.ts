import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';

import { usersQueryKeys } from './query-keys';

import type { UsersQueryParams } from './types';

const params: UsersQueryParams = {
  page: 1,
  pageSize: 10,
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

describe('usersQueryKeys', () => {
  it('scopes keys by session ID', () => {
    expect(usersQueryKeys.list('session-a', params)).not.toEqual(
      usersQueryKeys.list('session-b', params),
    );
  });

  it('distinguishes list parameters', () => {
    expect(usersQueryKeys.list('session-a', params)).not.toEqual(
      usersQueryKeys.list('session-a', { ...params, page: 2 }),
    );
  });

  it('never contains an access token', () => {
    const key = usersQueryKeys.list('session-a', { ...params, search: 'alex' });

    expect(JSON.stringify(key)).not.toContain('token');
  });

  it('lists() prefix invalidates only the lists of the same session', async () => {
    const queryClient = new QueryClient();
    const ownList = usersQueryKeys.list('session-a', params);
    const otherSessionList = usersQueryKeys.list('session-b', params);

    queryClient.setQueryData(ownList, 'a');
    queryClient.setQueryData(otherSessionList, 'b');

    await queryClient.invalidateQueries({ queryKey: usersQueryKeys.lists('session-a') });

    expect(queryClient.getQueryState(ownList)?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(otherSessionList)?.isInvalidated).toBe(false);

    queryClient.clear();
  });
});
