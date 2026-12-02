import { useAuthStore } from '@/core/auth/auth.store';
import { queryClient } from './query-client';

export function subscribeSessionLifecycle() {
  return useAuthStore.subscribe((state, previousState) => {
    const hasLoggedOut =
      previousState.status === 'authenticated' && state.status === 'unauthenticated';
    const hasChangedUser = previousState.user?.id !== state.user?.id;
    if (hasLoggedOut || hasChangedUser) {
      void queryClient.cancelQueries();
      queryClient.clear();
    }
  });
}
