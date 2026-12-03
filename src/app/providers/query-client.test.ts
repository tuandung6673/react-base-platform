import { describe, expect, it } from 'vitest';

import { AppError } from '@/core/error/app-error';

import { queryClient } from './query-client';

const { queries, mutations } = queryClient.getDefaultOptions();

function shouldRetry(failureCount: number, error: Error) {
  const retry = queries?.retry;

  if (typeof retry !== 'function') {
    throw new Error('Expected a retry function');
  }

  return retry(failureCount, error);
}

describe('application query client', () => {
  it('never retries mutations automatically', () => {
    expect(mutations?.retry).toBe(false);
  });

  it('retries server, network and timeout errors up to two times', () => {
    const serverError = new AppError('Internal server error.', { kind: 'http', status: 500 });
    const networkError = new AppError('Offline', { kind: 'network' });
    const timeout = new AppError('Timeout', { kind: 'timeout' });

    for (const error of [serverError, networkError, timeout]) {
      expect(shouldRetry(0, error)).toBe(true);
      expect(shouldRetry(1, error)).toBe(true);
      expect(shouldRetry(2, error)).toBe(false);
    }
  });

  it('does not retry client errors, cancellations or unknown errors', () => {
    expect(shouldRetry(0, new AppError('Unauthorized', { kind: 'http', status: 401 }))).toBe(false);
    expect(shouldRetry(0, new AppError('Not found', { kind: 'http', status: 404 }))).toBe(false);
    expect(shouldRetry(0, new AppError('Cancelled', { kind: 'cancelled' }))).toBe(false);
    expect(shouldRetry(0, new Error('unknown'))).toBe(false);
  });
});
