/**
 * Vitest test setup file - runs before each test suite.
 * Configures MSW server lifecycle for frontend integration tests.
 */
import { beforeAll, afterAll, afterEach } from 'vitest';
import { server } from './mocks/server';

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
