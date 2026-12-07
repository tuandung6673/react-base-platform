import type { ProductsQueryParams } from './types';

export const productsQueryKeys = {
  all: (sessionId: string | null) => ['products', sessionId] as const,
  lists: (sessionId: string | null) => [...productsQueryKeys.all(sessionId), 'list'] as const,
  list: (sessionId: string | null, params: ProductsQueryParams) =>
    [...productsQueryKeys.lists(sessionId), params] as const,
};
