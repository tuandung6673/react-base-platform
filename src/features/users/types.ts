export const USER_ROLES = ['admin', 'user'] as const;
export const USER_STATUSES = ['active', 'inactive'] as const;
export const USER_SORT_FIELDS = ['name', 'email', 'createdAt', 'updatedAt'] as const;
export const USER_PAGE_SIZES = [10, 20, 50] as const;
export type UserRole = (typeof USER_ROLES)[number];
export type UserStatus = (typeof USER_STATUSES)[number];
export type UserSortField = (typeof USER_SORT_FIELDS)[number];
export type UserPageSize = (typeof USER_PAGE_SIZES)[number];
export type SortOrder = 'asc' | 'desc';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface UsersQueryParams {
  page: number;
  pageSize: UserPageSize;
  search?: string;
  status?: UserStatus;
  sortBy: UserSortField;
  sortOrder: SortOrder;
}

export interface UsersResponse {
  items: User[];
  total: number;
  page: number;
  pageSize: number;
}

export type CreateUserRequest = Pick<User, 'name' | 'email' | 'role' | 'status'>;

export type UpdateUserRequest = CreateUserRequest;
