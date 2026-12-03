import { useMutation, useQueryClient } from '@tanstack/react-query';
import { assertActiveSession, isActiveSession } from '@/core/auth/session-scope';
import { AppError } from '@/core/error/app-error';
import { deleteUser } from '../api/users.api';
import { usersQueryKeys } from '../query-keys';

interface DeleteUserVariables {
  /** Session that started the operation, captured at the user action. */
  sessionId: string;
  id: string;
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  const invalidateLists = (sessionId: string) =>
    queryClient.invalidateQueries({
      queryKey: usersQueryKeys.lists(sessionId),
    });

  return useMutation({
    mutationFn: ({ sessionId, id }: DeleteUserVariables) => {
      assertActiveSession(sessionId);
      return deleteUser(id);
    },
    onSuccess: async (_, { sessionId }) => {
      if (!isActiveSession(sessionId)) {
        return;
      }
      // A failed refetch does not reject here (refetch errors are not thrown),
      // so a successful DELETE is never reported as a failure.
      await invalidateLists(sessionId);
    },
    onError: async (error, { sessionId }) => {
      // 404: the record is already gone, so the cached list is out of date.
      if (error instanceof AppError && error.status === 404 && isActiveSession(sessionId)) {
        await invalidateLists(sessionId);
      }
    },
  });
}
