import { useMutation, useQueryClient } from '@tanstack/react-query';
import { assertActiveSession, isActiveSession } from '@/core/auth/session-scope';
import { createProduct } from '../api/products.api';
import { productsQueryKeys } from '../query-keys';
import type { CreateProductRequest } from '../types';

interface CreateProductVariables {
  /** Session that started the operation, captured at the user action. */
  sessionId: string;
  payload: CreateProductRequest;
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, payload }: CreateProductVariables) => {
      assertActiveSession(sessionId);
      return createProduct(payload);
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
