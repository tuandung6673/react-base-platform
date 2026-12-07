import { describe, expect, it } from 'vitest';

import { productSchema } from './product.schema';

const valid = {
  name: 'Wireless Mouse',
  code: 'SKU-001',
  price: 150000,
  status: 'active',
};

function errorFor(input: Record<string, unknown>, field: string) {
  const result = productSchema.safeParse({ ...valid, ...input });

  return result.success
    ? undefined
    : result.error.issues.find((issue) => issue.path[0] === field)?.message;
}

describe('productSchema', () => {
  it('accepts valid input', () => {
    expect(productSchema.parse(valid)).toEqual(valid);
  });

  it('trims the name and normalizes the code to uppercase', () => {
    expect(productSchema.parse({ ...valid, name: '  Mouse  ', code: ' sku-abc ' })).toEqual({
      ...valid,
      name: 'Mouse',
      code: 'SKU-ABC',
    });
  });

  it('rejects an invalid name', () => {
    expect(errorFor({ name: 'A' }, 'name')).toBe('Name must contain at least 2 characters.');
    expect(errorFor({ name: 'x'.repeat(151) }, 'name')).toBe(
      'Name must not exceed 150 characters.',
    );
  });

  it('rejects an invalid code', () => {
    expect(errorFor({ code: 'AB' }, 'code')).toBe('Code must contain at least 3 characters.');
    expect(errorFor({ code: 'SKU 001' }, 'code')).toBe(
      'Code may only contain letters, digits and hyphens.',
    );
    expect(errorFor({ code: '-SKU' }, 'code')).toBe(
      'Code may only contain letters, digits and hyphens.',
    );
  });

  it('rejects an invalid price', () => {
    expect(errorFor({ price: null }, 'price')).toBe('Price is required.');
    expect(errorFor({ price: -1 }, 'price')).toBe('Price must not be negative.');
    expect(errorFor({ price: 1.5 }, 'price')).toBe('Price must be a whole number.');
    expect(errorFor({ price: 1_000_000_001 }, 'price')).toBe(
      'Price must not exceed 1,000,000,000.',
    );
  });

  it('rejects an unknown status', () => {
    expect(errorFor({ status: 'archived' }, 'status')).toBe('Please select a valid status.');
  });
});
