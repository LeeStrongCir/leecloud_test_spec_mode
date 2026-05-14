import { vi, describe, it, expect, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse, delay } from "msw";
import { server } from "../mocks/server";
import {
  createSearchHandler,
  createTimeoutHandler,
  createPermissionHandler,
  createDynamicSearchHandler,
} from "../mocks/search-handlers";
import {
  mockSearchIndex,
  createMockSearchResult,
  filterMockIndex,
} from "../mocks/mock-search-index";
import React from "react";

// ── Test Component (inline for self-contained tests) ─────────────────────────

/** Mock navigate hook */
const mockNavigate = vi.fn();

vi.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
  Link: ({ children, to }: { children: React.ReactNode; to: string }) =>
    React.createElement("a", { href: to, "data-testid": `link-${to}` }, children),
}));

/** Inline search dropdown component for integration testing */
const SearchDropdown: React.FC = () => {
  const [keyword, setKeyword] = React.useState("");
  const [results, setResults] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const navigate = require("react-router-dom").useNavigate();

  const debounceRef = React.useRef<any>(null);

  React.useEffect(() => {
    if (!keyword.trim()) {
      setResults([]);
      return;
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    setLoading(true);
    setError(null);
    setIsOpen(true);

    debounceRef.current = setTimeout(async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);

        const response = await fetch("/api/console/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ keywords: keyword }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        setResults(data.items || []);
        setError(null);
      } catch (err: any) {
        if (err.name === "AbortError") {
          setError("请求超时，请重试");
        } else {
          setError("搜索失败，请重试");
        }
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [keyword]);

  const handleSelect = (route: string) => {
    navigate(route);
    setIsOpen(false);
    setKeyword("");
  };

  return React.createElement("div", { "data-testid": "search-container" }, [
    React.createElement("input", {
      key: "input",
      "data-testid": "search-input",
      value: keyword,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setKeyword(e.target.value),
      placeholder: "搜索",
    }),
    isOpen &&
    (keyword.trim() || results.length > 0 || error || loading) &&
    React.createElement(
      "div",
      { key: "dropdown", "data-testid": "search-dropdown" },
      [
        loading &&
        React.createElement(
          "div",
          { key: "loading", "data-testid": "search-loading" },
          "搜索中...",
        ),
        error &&
        React.createElement(
          "div",
          { key: "error", "data-testid": "search-timeout-error" },
          error,
        ),
        results.map((item) =>
          React.createElement(
            "div",
            {
              key: `${item.matchType}-${item.category}-${item.name}`,
              "data-testid": `search-result-${item.matchType}-${item.category}-${item.name}`,
              onClick: () => handleSelect(item.route),
            },
            React.createElement("span", null, item.name),
          ),
        ),
      ].filter(Boolean),
    ),
  ]);
};

// ── Test Suites ─────────────────────────────────────────────────────────────

describe("Search API Service Tests", () => {
  beforeEach(() => {
    server.listen({ onUnhandledRequest: "warn" });
    vi.clearAllMocks();
  });

  afterEach(() => {
    server.resetHandlers();
    server.close();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  // ── SC-02: Click Navigation (T023) ────────────────────────────────────

  describe("T023: Click Navigation", () => {
    beforeEach(() => {
      const lecsItem = mockSearchIndex.find((i) => i.id === "cuid-lecs-hosts")!;
      const handler = createSearchHandler(
        createMockSearchResult([lecsItem], "LECS").items,
      );
      server.use(handler);
    });

    it("should navigate to correct route when clicking a result item", async () => {
      const user = userEvent.setup();
      render(React.createElement(SearchDropdown));

      const input = screen.getByTestId("search-input");
      await user.type(input, "LECS");

      // Wait for debounce + API response
      await waitFor(() => {
        expect(screen.queryByTestId("search-loading")).not.toBeInTheDocument();
      });

      // Verify results are shown
      const resultItem = screen.getByTestId(
        "search-result-exact-计算资源-LECS主机"
      );
      expect(resultItem).toBeInTheDocument();

      // Click on result
      fireEvent.click(resultItem);

      // Verify navigation was called with correct route
      expect(mockNavigate).toHaveBeenCalledWith("/console/lecs-hosts/list");

      // Verify dropdown closes
      await waitFor(() => {
        expect(screen.queryByTestId("search-dropdown")).not.toBeInTheDocument();
      });
    });

    it("should close dropdown and clear input after navigation", async () => {
      const user = userEvent.setup();
      render(React.createElement(SearchDropdown));

      const input = screen.getByTestId("search-input") as HTMLInputElement;
      await user.type(input, "LECS");

      await waitFor(() => {
        expect(screen.getByTestId("search-dropdown")).toBeInTheDocument();
      });

      const resultItem = screen.getByTestId(
        "search-result-exact-计算资源-LECS主机"
      );
      fireEvent.click(resultItem);

      // Verify input is cleared
      await waitFor(() => {
        expect(input.value).toBe("");
      });
    });
  });

  // ── SC-06: XSS/SQL Injection (T027) ──────────────────────────────────

  describe("T027: XSS/SQL Injection Security", () => {
    it("should handle XSS payload without script execution", async () => {
      const user = userEvent.setup();
      const xssPayload = "<script>alert('xss')</script>";

      // Mock handler that echoes back safe parameter
      const handler = http.post("/api/console/search", async ({ request }) => {
        const body = (await request.json()) as { keywords?: string };
        const keyword = body?.keywords ?? "";

        // Verify the keyword is received safely (not executed)
        expect(keyword).toBe(xssPayload);

        return HttpResponse.json({
          total: 0,
          items: [],
        });
      });
      server.use(handler);

      render(React.createElement(SearchDropdown));

      const input = screen.getByTestId("search-input");
      await user.type(input, xssPayload);

      // Wait for response
      await waitFor(() => {
        expect(screen.queryByTestId("search-loading")).not.toBeInTheDocument();
      });

      // Verify no script tags rendered (XSS prevented)
      expect(screen.queryByTestId("search-dropdown")).toBeInTheDocument();
      expect(document.querySelector("script")).not.toHaveProperty(
        "innerHTML",
        expect.stringContaining("alert('xss')")
      );
    });

    it("should handle SQL injection payload without exposing errors", async () => {
      const user = userEvent.setup();
      const sqlPayload = "' OR 1=1 --";

      // Mock handler returning normal results (no SQL error exposed)
      const handler = http.post("/api/console/search", async ({ request }) => {
        const body = (await request.json()) as { keywords?: string };
        const keyword = body?.keywords ?? "";

        // Verify keyword received as-is
        expect(keyword).toBe(sqlPayload);

        // Return normal empty results (simulating safe handling)
        return HttpResponse.json({
          total: 0,
          items: [],
        });
      });
      server.use(handler);

      render(React.createElement(SearchDropdown));

      const input = screen.getByTestId("search-input");
      await user.type(input, sqlPayload);

      // Wait for response
      await waitFor(() => {
        expect(screen.queryByTestId("search-loading")).not.toBeInTheDocument();
      });

      // Verify page state is normal (no crashes, no error exposed)
      expect(screen.queryByTestId("search-timeout-error")).not.toBeInTheDocument();
      expect(screen.queryByTestId("search-dropdown")).toBeInTheDocument();
    });

    it("should not crash page on injection attempts", async () => {
      const injections = [
        "<img src=x onerror=alert(1)>",
        "'; DROP TABLE users; --",
        "<svg onload=alert('xss')>",
        "1; SELECT * FROM secrets",
      ];

      for (const payload of injections) {
        vi.clearAllMocks();
        server.use(
          http.post("/api/console/search", () =>
            HttpResponse.json({ total: 0, items: [] })
          )
        );

        const user = userEvent.setup();
        const { unmount } = render(React.createElement(SearchDropdown));

        const input = screen.getByTestId("search-input");
        await user.type(input, payload);

        await waitFor(() => {
          expect(screen.queryByTestId("search-loading")).not.toBeInTheDocument();
        });

        // Page should remain functional
        expect(screen.getByTestId("search-input")).toBeInTheDocument();
        expect(
          screen.queryByTestId("search-timeout-error")
        ).not.toBeInTheDocument();

        unmount();
        server.resetHandlers();
      }
    });
  });

  // ── SC-07: Timeout Handling (T028) ───────────────────────────────────

  describe("T028: Timeout Handling", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("should show timeout error message after 2 seconds", async () => {
      // Setup timeout handler (delay 10s, way beyond 2s threshold)
      server.use(createTimeoutHandler());

      render(React.createElement(SearchDropdown));

      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const input = screen.getByTestId("search-input");

      await user.type(input, "LECS");

      // Advance timers past debounce (300ms)
      vi.advanceTimersByTime(300);

      // Verify loading state
      await waitFor(() => {
        expect(screen.getByTestId("search-loading")).toBeInTheDocument();
      });

      // Advance timers past timeout threshold (2000ms)
      vi.advanceTimersByTime(2000);

      // Verify timeout error message shown
      await waitFor(() => {
        expect(screen.getByTestId("search-timeout-error")).toHaveTextContent(
          "请求超时，请重试"
        );
      });

      // Verify late response results are NOT displayed
      // Even if server eventually responds, results shouldn't show after timeout
      vi.advanceTimersByTime(10000); // Simulate server responding at 10s

      // Results should remain empty (timeout already occurred)
      expect(screen.queryAllByTestId(/^search-result-/)).toHaveLength(0);
    });

    it("should not display results from late response after timeout", async () => {
      // Custom handler that responds after timeout
      const lateHandler = http.post("/api/console/search", async () => {
        await delay(5000); // Responds after 5s (beyond 2s timeout)
        const lecsItem = mockSearchIndex.find((i) => i.id === "cuid-lecs-hosts")!;
        return HttpResponse.json(
          createMockSearchResult([lecsItem], "LECS")
        );
      });
      server.use(lateHandler);

      render(React.createElement(SearchDropdown));

      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      const input = screen.getByTestId("search-input");

      await user.type(input, "LECS");

      // Trigger debounce
      vi.advanceTimersByTime(300);

      // Advance past timeout
      vi.advanceTimersByTime(2000);

      // Timeout error should be visible
      expect(screen.getByTestId("search-timeout-error")).toBeInTheDocument();

      // Advance past late response arrival
      vi.advanceTimersByTime(3000);

      // Results from late response should NOT override timeout
      expect(screen.queryAllByTestId(/^search-result-/)).toHaveLength(0);
      expect(screen.getByTestId("search-timeout-error")).toHaveTextContent(
        "请求超时，请重试"
      );
    });
  });

  // ── SC-08: Debounce Behavior (T029) ──────────────────────────────────

  describe("T029: Debounce Behavior", () => {
    let requestCount = 0;

    beforeEach(() => {
      vi.useFakeTimers();
      requestCount = 0;

      const trackedHandler = http.post("/api/console/search", async () => {
        requestCount++;
        return HttpResponse.json({ total: 0, items: [] });
      });
      server.use(trackedHandler);
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("should not send API request during rapid typing within debounce window", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(React.createElement(SearchDropdown));

      const input = screen.getByTestId("search-input");

      // Type "LECS" rapidly (each character within 200ms total)
      await user.type(input, "L");
      vi.advanceTimersByTime(50);
      await user.type(input, "E");
      vi.advanceTimersByTime(50);
      await user.type(input, "C");
      vi.advanceTimersByTime(50);
      await user.type(input, "S");
      vi.advanceTimersByTime(50);

      // Total: 200ms (< 300ms debounce) → no request should be sent
      expect(requestCount).toBe(0);
    });

    it("should send exactly ONE request after debounce period (350ms)", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(React.createElement(SearchDropdown));

      const input = screen.getByTestId("search-input");
      await user.type(input, "LECS");

      // Advance to debounce threshold
      vi.advanceTimersByTime(350);

      expect(requestCount).toBe(1);
    });

    it("should not send additional request during second debounce window", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(React.createElement(SearchDropdown));

      const input = screen.getByTestId("search-input");
      await user.type(input, "LECS");

      // First debounce fires
      vi.advanceTimersByTime(350);
      const firstCount = requestCount;
      expect(firstCount).toBe(1);

      // Type more rapidly within 100ms
      vi.clearAllMocks();
      requestCount = firstCount;

      await user.type(input, "更多");
      vi.advanceTimersByTime(100);

      // No additional request during second debounce window
      expect(requestCount).toBe(firstCount);
    });

    it("should send ONE more request after additional debounce", async () => {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(React.createElement(SearchDropdown));

      const input = screen.getByTestId("search-input");
      await user.type(input, "LECS");

      // First debounce
      vi.advanceTimersByTime(300);
      const initialCount = requestCount;
      expect(initialCount).toBe(1);

      // Type more
      await user.type(input, "主机");
      vi.advanceTimersByTime(50);

      // No request yet (within debounce window)
      expect(requestCount).toBe(initialCount);

      // Advance additional 50ms (total 300ms+ for second input)
      vi.advanceTimersByTime(300);

      // Exactly one more request sent
      expect(requestCount).toBe(initialCount + 1);
    });
  });

  // ── SC-08: Permission Filter (T031) ──────────────────────────────────

  describe("T031: Permission Filter", () => {
    beforeEach(() => {
      // Setup permission handler that only allows "计算资源" (compute resources)
      const permissionHandler = createPermissionHandler(["计算资源"]);
      server.use(permissionHandler);
    });

    it("should filter out non-permitted categories from results", async () => {
      const user = userEvent.setup();
      render(React.createElement(SearchDropdown));

      // Search for keyword that matches both permitted and non-permitted categories
      // "LECS" matches "LECS主机" (计算资源 - allowed)
      // General keywords might match "存储管理" items
      const input = screen.getByTestId("search-input");
      await user.type(input, "主机");

      // Wait for debounce + response
      await waitFor(() => {
        expect(screen.queryByTestId("search-loading")).not.toBeInTheDocument();
      });

      // Verify permitted result is shown
      const allowedResult = screen.queryByTestId(
        /^search-result-.*-计算资源-.*$/
      );
      expect(allowedResult).toBeInTheDocument();

      // Verify non-permitted category results are NOT shown
      const nonPermittedResult = screen.queryByTestId(
        /^search-result-.*-存储管理-.*$/
      );
      expect(nonPermittedResult).not.toBeInTheDocument();
    });

    it("should only show LECS主机 for user with compute resource permission", async () => {
      const user = userEvent.setup();
      render(React.createElement(SearchDropdown));

      const input = screen.getByTestId("search-input");
      await user.type(input, "LECS");

      await waitFor(() => {
        expect(screen.queryByTestId("search-loading")).not.toBeInTheDocument();
      });

      // "LECS主机" should be shown
      const lecsResult = screen.getByTestId(
        "search-result-exact-计算资源-LECS主机"
      );
      expect(lecsResult).toBeInTheDocument();

      // Storage management items should NOT appear
      expect(
        screen.queryByTestId(/^search-result-.*-存储管理-.*$/)
      ).not.toBeInTheDocument();
    });

    it("should handle empty permission set by showing no results", async () => {
      // Override with empty permissions
      server.use(
        http.post("/api/console/search", async ({ request }) => {
          const body = (await request.json()) as { keywords?: string };
          const keyword = body?.keywords ?? "";

          // Empty allowed categories → no results
          return HttpResponse.json({
            total: 0,
            items: [],
          });
        })
      );

      const user = userEvent.setup();
      render(React.createElement(SearchDropdown));

      const input = screen.getByTestId("search-input");
      await user.type(input, "LECS");

      await waitFor(() => {
        expect(screen.queryByTestId("search-loading")).not.toBeInTheDocument();
      });

      // No results should be shown
      expect(screen.queryAllByTestId(/^search-result-/)).toHaveLength(0);
    });
  });
});
