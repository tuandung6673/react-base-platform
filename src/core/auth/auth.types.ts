export interface AuthUser {
  id: string;
  name: string;
}

export interface AuthSession {
  accessToken: string;
  user: AuthUser;
}

export type AuthStatus = 'authenticated' | 'unauthenticated';

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  sessionId: string | null;
  status: AuthStatus;
}

export interface AuthActions {
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
  setAccessToken: (accessToken: string) => void;
}

export type AuthStore = AuthState & AuthActions;
