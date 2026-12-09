import { describe, expect, it } from 'vitest';

import { getActiveNavigationItem } from './navigation';

describe('getActiveNavigationItem', () => {
  it('picks the most specific match for nested paths', () => {
    expect(getActiveNavigationItem('/admin')?.key).toBe('dashboard');
    expect(getActiveNavigationItem('/admin/categories')?.key).toBe('categories');
    expect(getActiveNavigationItem('/admin/categories/42')?.key).toBe('categories');
  });

  it('does not match a different route sharing a prefix', () => {
    expect(getActiveNavigationItem('/admin-archive')).toBeUndefined();
    expect(getActiveNavigationItem('/')).toBeUndefined();
  });
});
