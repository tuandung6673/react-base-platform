import { useAuthStore } from '@/core/auth/auth.store';
import { queryClient } from './query-client';

export function subscribeSessionLifecycle() {
  return useAuthStore.subscribe((state, previousState) => {
    const hasChangedSession = state.sessionId !== previousState.sessionId;
    if (hasChangedSession) {
      void queryClient.cancelQueries();
      queryClient.clear();
    }
  });
}
