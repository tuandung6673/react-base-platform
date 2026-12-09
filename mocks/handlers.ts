import { authHandlers } from './handlers/auth.handlers';
import { categoriesHandlers } from './handlers/categories.handlers';

export const handlers = [...authHandlers, ...categoriesHandlers];
