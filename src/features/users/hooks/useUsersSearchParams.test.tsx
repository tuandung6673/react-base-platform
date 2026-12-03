import { act, renderHook } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';

import { useUsersSearchParams } from './useUsersSearchParams';

import type { ReactNode } from 'react';

function renderSearchParams(url: string) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
  );

  return renderHook(() => ({ ...useUsersSearchParams(), search: useLocation().search }), {
    wrapper,
  });
}

describe('useUsersSearchParams', () => {
  it('uses defaults when the URL has no parameters', () => {
    const { result } = renderSearchParams('/users');

    expect(result.current.params).toEqual({
      page: 1,
      pageSize: 10,
      search: undefined,
      status: undefined,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  });

  it('parses valid parameters', () => {
    const { result } = renderSearchParams(
      '/users?page=3&pageSize=50&search=alex&status=inactive&sortBy=name&sortOrder=asc',
    );

    expect(result.current.params).toEqual({
      page: 3,
      pageSize: 50,
      search: 'alex',
      status: 'inactive',
      sortBy: 'name',
      sortOrder: 'asc',
    });
  });

  it.each(['-1', '0', '1.5', 'abc', '9007199254740993'])('falls back to page 1 for %s', (page) => {
    const { result } = renderSearchParams(`/users?page=${page}`);

    expect(result.current.params.page).toBe(1);
  });

  it('falls back for unsupported page size, status and sort values', () => {
    const { result } = renderSearchParams(
      '/users?pageSize=999&status=unknown&sortBy=password&sortOrder=random',
    );

    expect(result.current.params).toMatchObject({
      pageSize: 10,
      status: undefined,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  });

  it('treats a whitespace-only search as no search and trims others', () => {
    expect(renderSearchParams('/users?search=%20%20').result.current.params.search).toBeUndefined();
    expect(renderSearchParams('/users?search=%20alex%20').result.current.params.search).toBe(
      'alex',
    );
  });

  it('updateParams merges with current parameters and omits empty optional ones', () => {
    const { result } = renderSearchParams('/users?status=active&search=alex&page=2');

    act(() => result.current.updateParams({ page: 3 }));

    expect(result.current.params).toMatchObject({ page: 3, status: 'active', search: 'alex' });

    act(() => result.current.updateParams({ search: undefined, status: undefined, page: 1 }));

    const query = new URLSearchParams(result.current.search);
    expect(query.has('search')).toBe(false);
    expect(query.has('status')).toBe(false);
    expect(query.get('page')).toBe('1');
  });

  it('resetParams clears all parameters', () => {
    const { result } = renderSearchParams('/users?status=active&page=2');

    act(() => result.current.resetParams());

    expect(result.current.search).toBe('');
    expect(result.current.params.page).toBe(1);
  });
});
