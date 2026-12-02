export type ErrorKind = 'http' | 'network' | 'timeout' | 'cancelled' | 'unknown';

export interface AppErrorOptions {
  kind: ErrorKind;
  status?: number;
  code?: string;
  cause?: unknown;
}

export class AppError extends Error {
  readonly kind: ErrorKind;
  readonly status: number | undefined;
  readonly code: string | undefined;

  constructor(message: string, options: AppErrorOptions) {
    super(message, { cause: options.cause });

    this.name = 'AppError';
    this.kind = options.kind;
    this.status = options.status;
    this.code = options.code;
  }
}
