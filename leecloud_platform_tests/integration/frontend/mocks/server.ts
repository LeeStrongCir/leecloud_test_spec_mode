import { setupServer } from 'msw/node';
import { searchHandlers } from './handlers';

export const server = setupServer(...searchHandlers);
