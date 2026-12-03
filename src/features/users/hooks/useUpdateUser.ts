import { useMutation, useQueryClient } from '@tanstack/react-query';
import { assertActiveSession, isActiveSession } from '@/core/auth/session-scope';
import { updateUser } from '../api/users.api';
import { usersQueryKeys } from '../query-keys';
import type { UpdateUserRequest } from '../types';

interface UpdateUserVariables {
  /** Session that started the operation, captured at the user action. */
  sessionId: string;
  id: string;
  payload: UpdateUserRequest;
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, id, payload }: UpdateUserVariables) => {
      assertActiveSession(sessionId);
      return updateUser(id, payload);
    },
    onSuccess: async (_, { sessionId }) => {
      if (!isActiveSession(sessionId)) {
        return;
      }
      await queryClient.invalidateQueries({
        queryKey: usersQueryKeys.lists(sessionId),
      });
    },
  });
}
