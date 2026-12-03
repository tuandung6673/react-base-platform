import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/core/auth/auth.store';
import { AppError } from '@/core/error/app-error';
import { updateUser } from '../api/users.api';
import { usersQueryKeys } from '../query-keys';
import type { UpdateUserRequest } from '../types';

interface UpdateUserVariables {
  id: string;
  payload: UpdateUserRequest;
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    onMutate: () => {
      const { sessionId, status } = useAuthStore.getState();
      if (status !== 'authenticated' || sessionId === null) {
        throw new AppError('Authentication is required.', {
          kind: 'http',
          status: 401,
        });
      }
      return { sessionId };
    },
    mutationFn: ({ id, payload }: UpdateUserVariables) => updateUser(id, payload),
    onSuccess: async (_, __, context) => {
      if (!context || useAuthStore.getState().sessionId !== context.sessionId) {
        return;
      }
      await queryClient.invalidateQueries({
        queryKey: usersQueryKeys.lists(context.sessionId),
      });
    },
  });
}
