import { AxiosError, AxiosHeaders, CanceledError } from 'axios';
import { describe, expect, it } from 'vitest';

import { AppError } from './app-error';
import { normalizeError } from './normalize-error';

import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';

const config: InternalAxiosRequestConfig = { headers: new AxiosHeaders() };

function httpError(status: number) {
  const response: AxiosResponse = {
    status,
    statusText: '',
    data: { message: 'raw backend message', token: 'secret' },
    headers: {},
    config,
  };

  return new AxiosError('Request failed', AxiosError.ERR_BAD_RESPONSE, config, {}, response);
}

describe('normalizeError', () => {
  it('returns an existing AppError unchanged', () => {
    const error = new AppError('Already normalized.', { kind: 'http', status: 418 });

    expect(normalizeError(error)).toBe(error);
  });

  it.each([
    [400, 'Invalid request.'],
    [401, 'Authentication is required.'],
    [403, 'You do not have permission.'],
    [404, 'Resource not found.'],
    [409, 'A conflict occurred.'],
    [422, 'Invalid request data.'],
    [429, 'Too many requests.'],
    [500, 'Internal server error.'],
    [503, 'Service unavailable.'],
    [418, 'Request failed.'],
  ])('maps HTTP %i to a safe message', (status, message) => {
    const source = httpError(status);
    const error = normalizeError(source);

    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({ kind: 'http', status, message });
    expect(error.message).not.toContain('raw backend message');
    expect(error.cause).toBe(source);
  });

  it('maps a timeout', () => {
    const source = new AxiosError('timeout', 'ECONNABORTED', config, {});

    expect(normalizeError(source)).toMatchObject({
      kind: 'timeout',
      code: 'ECONNABORTED',
      message: 'Request timed out.',
    });
  });

  it('maps a cancellation', () => {
    expect(normalizeError(new CanceledError(undefined, undefined, config))).toMatchObject({
      kind: 'cancelled',
      message: 'Request was cancelled.',
    });
  });

  it('maps a network failure without a response', () => {
    const source = new AxiosError('Network Error', AxiosError.ERR_NETWORK, config, {});

    expect(normalizeError(source)).toMatchObject({
      kind: 'network',
      status: undefined,
      message: 'Unable to connect to the server.',
    });
  });

  it('maps an Axios error without request or response as unknown', () => {
    expect(normalizeError(new AxiosError('setup failed'))).toMatchObject({
      kind: 'unknown',
      message: 'Unable to complete the request.',
    });
  });

  it('maps any other value as unknown and keeps it only as the cause', () => {
    const source = new Error('internal details');
    const error = normalizeError(source);

    expect(error).toMatchObject({ kind: 'unknown', message: 'An unexpected error occurred.' });
    expect(error.cause).toBe(source);
  });
});
