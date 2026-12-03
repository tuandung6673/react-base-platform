import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { z } from 'zod';

import { env } from '@/core/config/env';
import { userSchema } from '@/features/users/schemas/user.schema';

import { USER_SORT_FIELDS, USER_STATUSES } from '@/features/users/types';

import type { User, UsersResponse } from '@/features/users/types';

import { usersData } from '../data/users.data';

const BASE_URL = `${env.apiBaseUrl.replace(/\/+$/, '')}/users`;

// Simulated latency for the browser mock; tests run without delay.
const RESPONSE_DELAY = import.meta.env.MODE === 'test' ? 0 : 500;

const usersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),

  pageSize: z.coerce
    .number()
    .pipe(z.union([z.literal(10), z.literal(20), z.literal(50)]))
    .default(10),

  search: z.string().trim().default(''),

  status: z.enum(USER_STATUSES).optional(),

  sortBy: z.enum(USER_SORT_FIELDS).default('createdAt'),

  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

let users = usersData.map((user) => ({ ...user }));

/** Restores the mutable mock database to the seed data. Used by tests. */
export function resetMockUsers() {
  users = usersData.map((user) => ({ ...user }));
}

function isAuthenticated(request: Request): boolean {
  return request.headers.get('Authorization') === 'Bearer demo-access-token';
}

function unauthorizedResponse() {
  return HttpResponse.json(
    {
      code: 'UNAUTHORIZED',
      message: 'Authentication is required.',
    },
    { status: 401 },
  );
}

function notFoundResponse() {
  return HttpResponse.json(
    {
      code: 'USER_NOT_FOUND',
      message: 'User not found.',
    },
    { status: 404 },
  );
}

function emailExists(email: string, excludedId?: string) {
  return users.some(
    (user) => user.email.toLowerCase() === email.toLowerCase() && user.id !== excludedId,
  );
}

function emailConflictResponse() {
  return HttpResponse.json(
    {
      code: 'EMAIL_ALREADY_EXISTS',
      message: 'Email already exists.',
    },
    { status: 409 },
  );
}

export const usersHandlers = [
  // GET /users
  http.get(BASE_URL, async ({ request }) => {
    await delay(RESPONSE_DELAY);

    if (!isAuthenticated(request)) {
      return unauthorizedResponse();
    }

    const url = new URL(request.url);

    const result = usersQuerySchema.safeParse(Object.fromEntries(url.searchParams));

    if (!result.success) {
      return HttpResponse.json(
        {
          code: 'INVALID_QUERY_PARAMS',
          message: 'Invalid query parameters.',
        },
        { status: 400 },
      );
    }

    const { page, pageSize, search, status, sortBy, sortOrder } = result.data;

    const keyword = search.toLowerCase();

    const filteredUsers = users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(keyword) || user.email.toLowerCase().includes(keyword);

      const matchesStatus = !status || user.status === status;

      return matchesSearch && matchesStatus;
    });

    const sortedUsers = filteredUsers.sort((a, b) => {
      const comparison = a[sortBy].localeCompare(b[sortBy]);

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    const startIndex = (page - 1) * pageSize;

    const items = sortedUsers.slice(startIndex, startIndex + pageSize);

    const response: UsersResponse = {
      items,
      total: filteredUsers.length,
      page,
      pageSize,
    };

    return HttpResponse.json(response);
  }),

  // GET /users/:id
  http.get(`${BASE_URL}/:id`, async ({ request, params }) => {
    await delay(RESPONSE_DELAY);

    if (!isAuthenticated(request)) {
      return unauthorizedResponse();
    }

    const user = users.find((item) => item.id === params.id);

    if (!user) {
      return notFoundResponse();
    }

    return HttpResponse.json(user);
  }),

  // POST /users
  http.post(BASE_URL, async ({ request }) => {
    await delay(RESPONSE_DELAY);

    if (!isAuthenticated(request)) {
      return unauthorizedResponse();
    }

    const body: unknown = await request.json().catch(() => undefined);

    const result = userSchema.safeParse(body);

    if (!result.success) {
      return HttpResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: 'Invalid user data.',
        },
        { status: 422 },
      );
    }

    if (emailExists(result.data.email)) {
      return emailConflictResponse();
    }

    const now = new Date().toISOString();

    const newUser: User = {
      id: crypto.randomUUID(),
      ...result.data,
      createdAt: now,
      updatedAt: now,
    };

    users.push(newUser);

    return HttpResponse.json(newUser, {
      status: 201,
    });
  }),

  // PUT /users/:id
  http.put(`${BASE_URL}/:id`, async ({ request, params }) => {
    await delay(RESPONSE_DELAY);

    if (!isAuthenticated(request)) {
      return unauthorizedResponse();
    }

    const existingUser = users.find((user) => user.id === params.id);

    if (!existingUser) {
      return notFoundResponse();
    }

    const body: unknown = await request.json().catch(() => undefined);

    const result = userSchema.safeParse(body);

    if (!result.success) {
      return HttpResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: 'Invalid user data.',
        },
        { status: 422 },
      );
    }

    if (emailExists(result.data.email, existingUser.id)) {
      return emailConflictResponse();
    }

    const updatedUser: User = {
      ...existingUser,
      ...result.data,
      updatedAt: new Date().toISOString(),
    };

    users = users.map((user) => (user.id === updatedUser.id ? updatedUser : user));

    return HttpResponse.json(updatedUser);
  }),

  // DELETE /users/:id
  http.delete(`${BASE_URL}/:id`, async ({ request, params }) => {
    await delay(RESPONSE_DELAY);

    if (!isAuthenticated(request)) {
      return unauthorizedResponse();
    }

    const userExists = users.some((user) => user.id === params.id);

    if (!userExists) {
      return notFoundResponse();
    }

    users = users.filter((user) => user.id !== params.id);

    return new HttpResponse(null, {
      status: 204,
    });
  }),
];
