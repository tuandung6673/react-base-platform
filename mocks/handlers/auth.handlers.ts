import { http, HttpResponse } from 'msw/http';
import { z } from 'zod';

import { env } from '@/core/config/env';

const base = env.apiBaseUrl.replace(/\/+$/, '');

// Accounts that exist only in the mock.
const credentialsSchema = z.object({
  username: z.enum(['admin', 'customer']),
  password: z.literal('secret'),
});

const REFRESH_COOKIE = 'refresh_token';
const ROLES = ['admin', 'customer'] as const;

// The mock keeps the refresh "token" in a cookie so a page reload can restore the session,
// like the real backend's httpOnly cookie would.
const sessionBody = (username: string) => ({
  id: 'u1',
  username,
  role: username,
  token: 'demo-access-token',
});

export const authHandlers = [
  http.post(`${base}/Login/PostLogin`, async ({ request }) => {
    const result = credentialsSchema.safeParse(await request.json());

    if (!result.success) {
      return new HttpResponse(null, { status: 401 });
    }

    const { username } = result.data;

    return HttpResponse.json(sessionBody(username), {
      headers: { 'Set-Cookie': `${REFRESH_COOKIE}=demo-refresh-${username}; Path=/` },
    });
  }),

  http.post(`${base}/Login/PostRefreshToken`, ({ cookies }) => {
    const username = ROLES.find((role) => cookies[REFRESH_COOKIE] === `demo-refresh-${role}`);

    return username
      ? HttpResponse.json(sessionBody(username))
      : new HttpResponse(null, { status: 401 });
  }),

  http.post(`${base}/Login/PostLogout`, () => {
    return new HttpResponse(null, {
      headers: { 'Set-Cookie': `${REFRESH_COOKIE}=; Path=/; Max-Age=0` },
    });
  }),
];
