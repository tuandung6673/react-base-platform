import axios from 'axios';

import { AppError } from './app-error';

export function normalizeError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (axios.isCancel(error)) {
    return new AppError('Request was cancelled.', {
      kind: 'cancelled',
      code: 'ERR_CANCELED',
      cause: error,
    });
  }

  if (axios.isAxiosError(error)) {
    const code = error.code;

    if (code === 'ECONNABORTED' || code === 'ETIMEDOUT') {
      return new AppError('Request timed out.', {
        kind: 'timeout',
        code,
        cause: error,
      });
    }

    if (error.response) {
      return new AppError(getHttpErrorMessage(error.response.status), {
        kind: 'http',
        status: error.response.status,
        code,
        cause: error,
      });
    }

    if (code === 'ERR_NETWORK' || error.request) {
      return new AppError('Unable to connect to the server.', {
        kind: 'network',
        code,
        cause: error,
      });
    }

    return new AppError('Unable to complete the request.', {
      kind: 'unknown',
      code,
      cause: error,
    });
  }

  return new AppError('An unexpected error occurred.', {
    kind: 'unknown',
    cause: error,
  });
}

function getHttpErrorMessage(status: number): string {
  switch (status) {
    case 400:
      return 'Invalid request.';
    case 401:
      return 'Authentication is required.';
    case 403:
      return 'You do not have permission.';
    case 404:
      return 'Resource not found.';
    case 409:
      return 'A conflict occurred.';
    case 422:
      return 'Invalid request data.';
    case 429:
      return 'Too many requests.';
    case 500:
      return 'Internal server error.';
    case 502:
      return 'Bad gateway.';
    case 503:
      return 'Service unavailable.';
    case 504:
      return 'Gateway timeout.';
    default:
      return 'Request failed.';
  }
}
