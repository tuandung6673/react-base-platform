import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/core/auth/auth.store';
import { getProducts } from '../api/products.api';
import { productsQueryKeys } from '../query-keys';
import type { ProductsQueryParams } from '../types';

export function useProducts(params: ProductsQueryParams) {
  const sessionId = useAuthStore((state) => state.sessionId);
  const status = useAuthStore((state) => state.status);
  return useQuery({
    queryKey: productsQueryKeys.list(sessionId, params),
    queryFn: ({ signal }) => getProducts(params, signal),
    enabled: status === 'authenticated' && sessionId !== null,
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1] === sessionId ? keepPreviousData(previousData) : undefined,
  });
}
