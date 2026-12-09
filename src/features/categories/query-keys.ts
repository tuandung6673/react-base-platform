export const categoriesQueryKeys = {
  all: (sessionId: string | null) => ['categories', sessionId] as const,
  list: (sessionId: string | null) => [...categoriesQueryKeys.all(sessionId), 'list'] as const,
  details: (sessionId: string | null) =>
    [...categoriesQueryKeys.all(sessionId), 'details'] as const,
  category: (sessionId: string | null, id: string) =>
    [...categoriesQueryKeys.all(sessionId), 'category', id] as const,
  detail: (sessionId: string | null, id: string) =>
    [...categoriesQueryKeys.all(sessionId), 'detail', id] as const,
};
