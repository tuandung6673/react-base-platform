import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/core/auth/auth.store';
import { getUsers } from '../api/users.api';
import { usersQueryKeys } from '../query-keys';
import type { UsersQueryParams } from '../types';

export function useUsers(params: UsersQueryParams) {
  const sessionId = useAuthStore((state) => state.sessionId);
  const status = useAuthStore((state) => state.status);
  return useQuery({
    queryKey: usersQueryKeys.list(sessionId, params),
    queryFn: ({ signal }) => getUsers(params, signal),
    enabled: status === 'authenticated' && sessionId !== null,
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1] === sessionId ? keepPreviousData(previousData) : undefined,
  });
}
