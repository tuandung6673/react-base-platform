import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assertActiveSession, isActiveSession } from '@/core/auth/session-scope';

import {
  deleteCategory,
  deleteCategoryDetail,
  saveCategory,
  saveCategoryDetail,
} from '../api/categories.api';
import { categoriesQueryKeys } from '../query-keys';

import type { SaveCategoryDetailRequest, SaveCategoryRequest } from '../types';

interface SessionVariables<T> {
  /** Session that started the operation, captured at the user action. */
  sessionId: string;
  input: T;
}

function useSessionMutation<T>(send: (input: T) => Promise<void>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId, input }: SessionVariables<T>) => {
      assertActiveSession(sessionId);
      return send(input);
    },
    // Also after a failure: the server may have applied it, or the record is gone.
    onSettled: async (_data, _error, { sessionId }) => {
      if (!isActiveSession(sessionId)) {
        return;
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: categoriesQueryKeys.list(sessionId) }),
        queryClient.invalidateQueries({ queryKey: categoriesQueryKeys.details(sessionId) }),
      ]);
    },
  });
}

export const useSaveCategory = () => useSessionMutation<SaveCategoryRequest>(saveCategory);
export const useSaveCategoryDetail = () =>
  useSessionMutation<SaveCategoryDetailRequest>(saveCategoryDetail);
export const useDeleteCategory = () => useSessionMutation<string>(deleteCategory);
export const useDeleteCategoryDetail = () => useSessionMutation<string>(deleteCategoryDetail);
