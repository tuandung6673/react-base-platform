import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '@/core/auth/auth.store';

import {
  getCategories,
  getCategory,
  getCategoryDetail,
  getCategoryDetails,
} from '../api/categories.api';
import { categoriesQueryKeys } from '../query-keys';

export function useCategories() {
  const sessionId = useAuthStore((state) => state.sessionId);

  return useQuery({
    queryKey: categoriesQueryKeys.list(sessionId),
    queryFn: ({ signal }) => getCategories(signal),
    enabled: sessionId !== null,
  });
}

export function useCategoryDetails() {
  const sessionId = useAuthStore((state) => state.sessionId);

  return useQuery({
    queryKey: categoriesQueryKeys.details(sessionId),
    queryFn: ({ signal }) => getCategoryDetails(signal),
    enabled: sessionId !== null,
  });
}

// Records opened for editing are not kept in cache, so a form cannot start stale.

export function useCategory(id: string) {
  const sessionId = useAuthStore((state) => state.sessionId);

  return useQuery({
    queryKey: categoriesQueryKeys.category(sessionId, id),
    queryFn: ({ signal }) => getCategory(id, signal),
    enabled: sessionId !== null && id !== '',
    gcTime: 0,
  });
}

export function useCategoryDetail(id: string) {
  const sessionId = useAuthStore((state) => state.sessionId);

  return useQuery({
    queryKey: categoriesQueryKeys.detail(sessionId, id),
    queryFn: ({ signal }) => getCategoryDetail(id, signal),
    enabled: sessionId !== null && id !== '',
    gcTime: 0,
  });
}
