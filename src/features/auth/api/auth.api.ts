import { z } from 'zod';

import { USER_ROLES } from '@/core/auth/auth.types';
import { unwrapApiResponse } from '@/core/http/api-response';
import { httpClient } from '@/core/http/http-client';

import type { AuthSession } from '@/core/auth/auth.types';

export interface LoginRequest {
  username: string;
  password: string;
}

const loginResultSchema = z.object({
  id: z.string(),
  username: z.string(),
  role: z.enum(USER_ROLES),
  token: z.string().min(1),
});

export async function login(payload: LoginRequest): Promise<AuthSession> {
  const response = await httpClient.post<unknown>('/Login/PostLogin', payload);

  // The documented sample is the bare object; the other endpoints use the envelope.
  const bare = loginResultSchema.safeParse(response.data);
  const result = bare.success ? bare.data : unwrapApiResponse(response.data, loginResultSchema);

  return {
    accessToken: result.token,
    user: { id: result.id, name: result.username, role: result.role },
  };
}
