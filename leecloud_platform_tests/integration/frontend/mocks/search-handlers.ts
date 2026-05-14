import { http, HttpResponse, delay } from "msw";
import type { RequestHandler } from "msw";
import {
  createMockSearchResult,
  filterMockIndex,
  type SearchItem,
  type SearchResult,
} from "./mock-search-index";

const SEARCH_ENDPOINT = "/api/console/search";

/**
 * Default handler — normal response with configurable results and optional delay.
 */
export function createSearchHandler(
  results: SearchResult[],
  delayMs?: number,
): RequestHandler {
  return http.post(SEARCH_ENDPOINT, async () => {
    if (delayMs) {
      await delay(delayMs);
    }
    return HttpResponse.json({
      total: results.length,
      items: results,
    });
  });
}

/**
 * Dynamic handler — matches against mockSearchIndex based on request keywords.
 * Useful for integration tests that want real-ish matching behavior.
 */
export function createDynamicSearchHandler(
  options?: { delayMs?: number; filterPermission?: SearchItem["permission"] },
): RequestHandler {
  return http.post(SEARCH_ENDPOINT, async (ctx) => {
    if (options?.delayMs) {
      await delay(options.delayMs);
    }

    const body = (await ctx.request.json()) as { keywords?: string };
    const keyword = body?.keywords ?? "";

    let matched = filterMockIndex(keyword);

    if (options?.filterPermission) {
      const allowed = options.filterPermission;
      matched = matched.filter(
        (item) =>
          item.permission === allowed ||
          item.permission === "public",
      );
    }

    return HttpResponse.json(createMockSearchResult(matched, keyword));
  });
}

/**
 * Timeout handler — simulates a response that never arrives within a normal window.
 * Use with vi.useFakeTimers() to advance past the timeout threshold.
 */
export function createTimeoutHandler(): RequestHandler {
  return http.post(SEARCH_ENDPOINT, async () => {
    // Simulate a hanging request by delaying beyond any reasonable timeout (10s).
    await delay(10_000);
    return HttpResponse.json({
      total: 0,
      items: [],
    });
  });
}

/**
 * Error handler — simulates server-side errors (5xx / 4xx).
 */
export function createErrorHandler(
  status: number,
  message: string,
): RequestHandler {
  return http.post(SEARCH_ENDPOINT, () =>
    HttpResponse.json(
      { success: false, error: { message } },
      { status },
    ),
  );
}

/**
 * Permission handler — returns only results whose categories are in the allowed list.
 */
export function createPermissionHandler(
  allowedCategories: string[],
): RequestHandler {
  return http.post(SEARCH_ENDPOINT, async (ctx) => {
    const body = (await ctx.request.json()) as { keywords?: string };
    const keyword = body?.keywords ?? "";

    const matched = filterMockIndex(keyword).filter((item) =>
      allowedCategories.includes(item.category),
    );

    return HttpResponse.json(createMockSearchResult(matched, keyword));
  });
}

/**
 * Aggregate all search handlers into a single array for MSW setup.
 */
export function createSearchHandlers(): RequestHandler[] {
  return [
    createDynamicSearchHandler(),
    createTimeoutHandler(),
    createErrorHandler(500, "Internal Server Error"),
    createPermissionHandler(["计算资源", "存储管理"]),
  ];
}
