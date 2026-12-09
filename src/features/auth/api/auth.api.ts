import { parseSessionResponse } from '@/core/auth/session-response';
import { httpClient } from '@/core/http/http-client';

import type { AuthSession } from '@/core/auth/auth.types';

export interface LoginRequest {
  username: string;
  password: string;
}

export async function login(payload: LoginRequest): Promise<AuthSession> {
  const response = await httpClient.post<unknown>('/Login/PostLogin', payload);

  return parseSessionResponse(response.data);
}
