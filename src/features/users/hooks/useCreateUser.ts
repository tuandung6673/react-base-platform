import { useMutation, useQueryClient } from '@tanstack/react-query';
import { assertActiveSession, isActiveSession } from '@/core/auth/session-scope';
import { createUser } from '../api/users.api';
import { usersQueryKeys } from '../query-keys';
import type { CreateUserRequest } from '../types';

interface CreateUserVariables {
  /** Session that started the operation, captured at the user action. */
  sessionId: string;
  payload: CreateUserRequest;
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, payload }: CreateUserVariables) => {
      assertActiveSession(sessionId);
      return createUser(payload);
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
