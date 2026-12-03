import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { z } from 'zod';

import { USER_SORT_FIELDS, USER_STATUSES } from '../types';

import type { UsersQueryParams } from '../types';

const usersSearchParamsSchema = z.object({
  page: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER).catch(1),
  pageSize: z.coerce
    .number()
    .pipe(z.union([z.literal(10), z.literal(20), z.literal(50)]))
    .catch(10),
  search: z
    .string()
    .trim()
    .catch('')
    .transform((value) => value || undefined),
  status: z.enum(USER_STATUSES).optional().catch(undefined),
  sortBy: z.enum(USER_SORT_FIELDS).catch('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).catch('desc'),
});

interface UpdateParamsOptions {
  replace?: boolean;
}

function toSearchParams(params: UsersQueryParams) {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    pageSize: String(params.pageSize),
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
  });

  if (params.search) {
    searchParams.set('search', params.search);
  }

  if (params.status) {
    searchParams.set('status', params.status);
  }

  return searchParams;
}

export function useUsersSearchParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo<UsersQueryParams>(
    () => usersSearchParamsSchema.parse(Object.fromEntries(searchParams)),
    [searchParams],
  );

  const updateParams = useCallback(
    (updates: Partial<UsersQueryParams>, options?: UpdateParamsOptions) => {
      const next = toSearchParams({ ...params, ...updates }).toString();

      if (next === toSearchParams(params).toString()) {
        return;
      }

      setSearchParams(new URLSearchParams(next), { replace: options?.replace ?? false });
    },
    [params, setSearchParams],
  );

  const resetParams = useCallback(() => {
    if (searchParams.size === 0) {
      return;
    }

    setSearchParams(new URLSearchParams());
  }, [searchParams, setSearchParams]);

  return { params, updateParams, resetParams };
}
