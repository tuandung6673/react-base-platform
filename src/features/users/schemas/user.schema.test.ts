import { describe, expect, it } from 'vitest';

import { userSchema } from './user.schema';

const valid = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  role: 'user',
  status: 'active',
};

function errorFor(input: Record<string, unknown>, field: string) {
  const result = userSchema.safeParse({ ...valid, ...input });

  return result.success
    ? undefined
    : result.error.issues.find((issue) => issue.path[0] === field)?.message;
}

describe('userSchema', () => {
  it('accepts valid input', () => {
    expect(userSchema.parse(valid)).toEqual(valid);
  });

  it('trims name and email', () => {
    expect(userSchema.parse({ ...valid, name: '  Jane  ', email: ' jane@example.com ' })).toEqual({
      ...valid,
      name: 'Jane',
      email: 'jane@example.com',
    });
  });

  it.each([
    ['', 'Name must contain at least 2 characters.'],
    ['   ', 'Name must contain at least 2 characters.'],
    ['A', 'Name must contain at least 2 characters.'],
    ['A'.repeat(101), 'Name must not exceed 100 characters.'],
  ])('rejects name %j', (name, message) => {
    expect(errorFor({ name }, 'name')).toBe(message);
  });

  it('accepts name boundaries of 2 and 100 characters', () => {
    expect(errorFor({ name: 'Al' }, 'name')).toBeUndefined();
    expect(errorFor({ name: 'A'.repeat(100) }, 'name')).toBeUndefined();
  });

  it.each([
    ['', 'Email is required.'],
    ['not-an-email', 'Please enter a valid email address.'],
    [`${'a'.repeat(243)}@example.com`, 'Email must not exceed 254 characters.'],
  ])('rejects email %j', (email, message) => {
    expect(errorFor({ email }, 'email')).toBe(message);
  });

  it('accepts an email of exactly 254 characters', () => {
    const email = `${'a'.repeat(242)}@example.com`;

    expect(email).toHaveLength(254);
    expect(errorFor({ email }, 'email')).toBeUndefined();
  });

  it('rejects unknown role and status values', () => {
    expect(errorFor({ role: 'owner' }, 'role')).toBe('Please select a valid role.');
    expect(errorFor({ status: 'banned' }, 'status')).toBe('Please select a valid status.');
  });
});
