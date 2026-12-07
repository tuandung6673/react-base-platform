import { describe, expect, it } from 'vitest';

import { getActiveNavigationItem } from './navigation';

describe('getActiveNavigationItem', () => {
  it('matches a route and its nested paths', () => {
    expect(getActiveNavigationItem('/users')?.key).toBe('users');
    expect(getActiveNavigationItem('/users/42')?.key).toBe('users');
    expect(getActiveNavigationItem('/products/7')?.key).toBe('products');
    expect(getActiveNavigationItem('/dashboard')?.key).toBe('dashboard');
  });

  it('does not match a different route sharing a prefix', () => {
    expect(getActiveNavigationItem('/users-archive')).toBeUndefined();
    expect(getActiveNavigationItem('/')).toBeUndefined();
  });
});
