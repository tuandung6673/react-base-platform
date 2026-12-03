import { setupServer } from 'msw/node';

import { handlers } from './handlers';

/** MSW server for tests (Node). The browser worker is defined in browser.ts. */
export const server = setupServer(...handlers);
