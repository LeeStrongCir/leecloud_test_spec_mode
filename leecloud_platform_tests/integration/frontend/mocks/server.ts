import { setupServer } from 'msw/node';
import { createSearchHandlers } from './handlers';

export const server = setupServer(...createSearchHandlers());
