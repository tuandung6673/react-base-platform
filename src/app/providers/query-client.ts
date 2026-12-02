import { AppError } from '@/core/error/app-error';
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 5 * 60 * 1000,

      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchOnMount: true,

      retry: (failureCount, error) => {
        if (!(error instanceof AppError)) {
          return false;
        }

        if (error.kind === 'network' || error.kind === 'timeout') {
          return failureCount < 2;
        }

        if (
          error.kind === 'http' &&
          error.status !== undefined &&
          error.status >= 500 &&
          error.status < 600
        ) {
          return failureCount < 2;
        }

        return false;
      },

      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },

    mutations: {
      retry: false,
    },
  },
});
