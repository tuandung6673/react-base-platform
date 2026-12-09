import { z } from 'zod';

import { unwrapApiResponse } from '@/core/http/api-response';

import { USER_ROLES } from './auth.types';

import type { AuthSession } from './auth.types';

const sessionResultSchema = z.object({
  id: z.string(),
  username: z.string(),
  role: z.enum(USER_ROLES),
  token: z.string().min(1),
});

/** Reads the body returned by login and by refresh into an AuthSession. */
export function parseSessionResponse(body: unknown): AuthSession {
  // The documented sample is the bare object; the other endpoints use the envelope.
  const bare = sessionResultSchema.safeParse(body);
  const result = bare.success ? bare.data : unwrapApiResponse(body, sessionResultSchema);

  return {
    accessToken: result.token,
    user: { id: result.id, name: result.username, role: result.role },
  };
}
