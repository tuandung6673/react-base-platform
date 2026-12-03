import type { UsersQueryParams } from './types';

export const usersQueryKeys = {
  all: (sessionId: string | null) => ['users', sessionId] as const,
  lists: (sessionId: string | null) => [...usersQueryKeys.all(sessionId), 'list'] as const,
  list: (sessionId: string | null, params: UsersQueryParams) =>
    [...usersQueryKeys.lists(sessionId), params] as const,
};
