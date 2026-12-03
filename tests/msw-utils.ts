import { server } from '../mocks/server';

interface RecordedRequest {
  method: string;
  url: URL;
  authorization: string | null;
}

/**
 * Records the requests MSW receives from now until `stop()` is called.
 * Use it to assert what the application sent (method, path, query, auth header).
 */
export function recordRequests() {
  const requests: RecordedRequest[] = [];

  const listener = ({ request }: { request: Request }) => {
    requests.push({
      method: request.method,
      url: new URL(request.url),
      authorization: request.headers.get('Authorization'),
    });
  };

  server.events.on('request:start', listener);

  return {
    requests,
    /** Requests with the given method whose path ends with `pathSuffix`. */
    find: (method: string, pathSuffix: string) =>
      requests.filter((item) => item.method === method && item.url.pathname.endsWith(pathSuffix)),
    stop: () => server.events.removeListener('request:start', listener),
  };
}

/**
 * Resolves after MSW has sent a mocked response for the given request and the
 * application has processed it (one macrotask later).
 */
export function waitForMockedResponse(method: string, pathSuffix: string) {
  return new Promise<void>((resolve) => {
    const listener = ({ request }: { request: Request }) => {
      if (request.method === method && new URL(request.url).pathname.endsWith(pathSuffix)) {
        server.events.removeListener('response:mocked', listener);
        setTimeout(resolve, 0);
      }
    };

    server.events.on('response:mocked', listener);
  });
}
