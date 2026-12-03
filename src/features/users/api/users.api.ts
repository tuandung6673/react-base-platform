import { httpClient } from '@/core/http/http-client';

import type {
  CreateUserRequest,
  UpdateUserRequest,
  User,
  UsersQueryParams,
  UsersResponse,
} from '../types';

const USERS_ENDPOINT = '/users';

export async function getUsers(
  params: UsersQueryParams,
  signal?: AbortSignal,
): Promise<UsersResponse> {
  const response = await httpClient.get<UsersResponse>(USERS_ENDPOINT, {
    params,
    signal,
  });

  return response.data;
}

export async function getUserById(id: string, signal?: AbortSignal): Promise<User> {
  const response = await httpClient.get<User>(`${USERS_ENDPOINT}/${encodeURIComponent(id)}`, {
    signal,
  });

  return response.data;
}

export async function createUser(payload: CreateUserRequest): Promise<User> {
  const response = await httpClient.post<User>(USERS_ENDPOINT, payload);

  return response.data;
}

export async function updateUser(id: string, payload: UpdateUserRequest): Promise<User> {
  const response = await httpClient.put<User>(
    `${USERS_ENDPOINT}/${encodeURIComponent(id)}`,
    payload,
  );

  return response.data;
}

export async function deleteUser(id: string): Promise<void> {
  await httpClient.delete(`${USERS_ENDPOINT}/${encodeURIComponent(id)}`);
}
