import { create } from 'zustand';
import type { AuthState, AuthStore } from './auth.types';

const initialState: AuthState = {
  user: null,
  accessToken: null,
  sessionId: null,
  status: 'unauthenticated',
};

export const useAuthStore = create<AuthStore>()((set) => ({
  ...initialState,
  setSession: ({ user, accessToken }) => {
    set({
      user,
      accessToken,
      sessionId: crypto.randomUUID(),
      status: 'authenticated',
    });
  },
  clearSession: () => {
    set(initialState);
  },
  setAccessToken: (accessToken) => {
    set((state) => {
      if (state.status !== 'authenticated') {
        return state;
      }
      return { accessToken };
    });
  },
}));
