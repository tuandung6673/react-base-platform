import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { assertApiSuccess, unwrapApiResponse } from './api-response';

const schema = z.object({ id: z.string() });
const ok = { statusCode: 200, status: 'success', message: null, data: { id: '1' } };

describe('api response envelope', () => {
  it('returns the parsed data', () => {
    expect(unwrapApiResponse(ok, schema)).toEqual({ id: '1' });
  });

  it('rejects a failure reported inside a successful HTTP response', () => {
    expect(() => assertApiSuccess({ statusCode: 400, status: 'error' })).toThrow(
      'The server rejected the request.',
    );
    expect(() => assertApiSuccess({ status: 'error' })).toThrow('The server rejected the request.');
  });

  it('rejects data that does not match the schema', () => {
    expect(() => unwrapApiResponse({ ...ok, data: { id: 1 } }, schema)).toThrow(
      'The server returned an unexpected response.',
    );
  });
});
