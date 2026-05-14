import { setupServer } from "msw/node";
import type { RequestHandler } from "msw";
import {
  createSearchHandlers,
  createSearchHandler,
  createTimeoutHandler,
  createErrorHandler,
  createPermissionHandler,
  createDynamicSearchHandler,
} from "./search-handlers";

export {
  createSearchHandlers,
  createSearchHandler,
  createTimeoutHandler,
  createErrorHandler,
  createPermissionHandler,
  createDynamicSearchHandler,
};

export type { SearchResult, SearchItem, SearchApiResponse } from "./mock-search-index";

export const server = setupServer(...createSearchHandlers());

export function setupMockServer(...additionalHandlers: RequestHandler[]) {
  const handlers = [...createSearchHandlers(), ...additionalHandlers];
  const testServer = setupServer(...handlers);

  return {
    server: testServer,
    listen: () => {
      testServer.listen({ onUnhandledRequest: "bypass" });
    },
    close: () => testServer.close(),
    reset: () => testServer.resetHandlers(),
    use: (...handlers: RequestHandler[]) => testServer.use(...handlers),
  };
}