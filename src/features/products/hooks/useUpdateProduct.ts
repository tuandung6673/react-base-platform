import { useMutation, useQueryClient } from '@tanstack/react-query';
import { assertActiveSession, isActiveSession } from '@/core/auth/session-scope';
import { updateProduct } from '../api/products.api';
import { productsQueryKeys } from '../query-keys';
import type { UpdateProductRequest } from '../types';

interface UpdateProductVariables {
  /** Session that started the operation, captured at the user action. */
  sessionId: string;
  id: string;
  payload: UpdateProductRequest;
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, id, payload }: UpdateProductVariables) => {
      assertActiveSession(sessionId);
      return updateProduct(id, payload);
    },
    onSuccess: async (_, { sessionId }) => {
      if (!isActiveSession(sessionId)) {
        return;
      }
      await queryClient.invalidateQueries({
        queryKey: productsQueryKeys.lists(sessionId),
      });
    },
  });
}
