import { z } from 'zod';

import { AppError } from '@/core/error/app-error';

/**
 * The backend wraps responses as { statusCode, status, message, data }. A failure may
 * arrive with HTTP 200, so the envelope has to be checked too. The server message is
 * deliberately not surfaced to the UI.
 */
const envelopeSchema = z.object({
  statusCode: z.number().optional(),
  status: z.string().optional(),
  data: z.unknown().optional(),
});

/** Throws when the body reports a failure. Bodies without an envelope are accepted. */
export function assertApiSuccess(body: unknown): void {
  const result = envelopeSchema.safeParse(body);

  if (!result.success) {
    return;
  }

  const { statusCode, status } = result.data;

  if (statusCode !== undefined && statusCode >= 400) {
    throw new AppError('The server rejected the request.', { kind: 'http', status: statusCode });
  }

  if (status !== undefined && status !== 'success') {
    throw new AppError('The server rejected the request.', { kind: 'unknown' });
  }
}

/** Validates the envelope and returns its `data`, parsed with the given schema. */
export function unwrapApiResponse<T>(body: unknown, schema: z.ZodType<T>): T {
  assertApiSuccess(body);

  const result = schema.safeParse(envelopeSchema.safeParse(body).data?.data);

  if (!result.success) {
    throw new AppError('The server returned an unexpected response.', {
      kind: 'unknown',
      cause: result.error,
    });
  }

  return result.data;
}
