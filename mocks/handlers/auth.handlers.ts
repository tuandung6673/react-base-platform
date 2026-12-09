import { http, HttpResponse } from 'msw/http';
import { z } from 'zod';

import { env } from '@/core/config/env';

const base = env.apiBaseUrl.replace(/\/+$/, '');

// Accounts that exist only in the mock.
const credentialsSchema = z.object({
  username: z.enum(['admin', 'customer']),
  password: z.literal('secret'),
});

export const authHandlers = [
  http.post(`${base}/Login/PostLogin`, async ({ request }) => {
    const result = credentialsSchema.safeParse(await request.json());

    if (!result.success) {
      return new HttpResponse(null, { status: 401 });
    }

    const { username } = result.data;

    return HttpResponse.json({ id: 'u1', username, role: username, token: 'demo-access-token' });
  }),
];
