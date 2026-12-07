import { describe, expect, it } from 'vitest';

import { getActiveNavigationItem } from './navigation';

describe('getActiveNavigationItem', () => {
  it('matches a route and its nested paths', () => {
    expect(getActiveNavigationItem('/dashboard')?.key).toBe('dashboard');
    expect(getActiveNavigationItem('/dashboard/42')?.key).toBe('dashboard');
  });

  it('does not match a different route sharing a prefix', () => {
    expect(getActiveNavigationItem('/dashboard-archive')).toBeUndefined();
    expect(getActiveNavigationItem('/')).toBeUndefined();
  });
});
