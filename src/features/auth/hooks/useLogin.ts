import { useMutation } from '@tanstack/react-query';

import { useAuthStore } from '@/core/auth/auth.store';

import { login } from '../api/auth.api';

export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: login,
    // The variables contain the password: do not keep them in the mutation cache.
    gcTime: 0,
    onSuccess: (session) => setSession(session),
  });
}
