import { render } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { createMockSearchResult, type SearchItem, type SearchResult } from "./mocks/mock-search-index";

export function createMockNavigate() {
  const navigate = vi.fn();
  const router = {
    push: navigate,
    replace: navigate,
    prefetch: vi.fn(),
    back: vi.fn(),
    pathname: "/",
    query: {},
  };
  return { navigate, router };
}

export function MockRouterProvider({
  children,
  router,
}: {
  children: ReactNode;
  router?: ReturnType<typeof createMockNavigate>["router"];
}) {
  const defaultRouter = createMockNavigate().router;
  const mockRouter = router ?? defaultRouter;

  return (
    <div data-testid="mock-router-root">
      {children}
      <script
        dangerouslySetInnerHTML={{
          __html: `window.__MOCK_ROUTER__ = ${JSON.stringify(mockRouter)}`,
        }}
      />
    </div>
  );
}

const STORAGE_KEY = "console_search_history";

export function setupLocalStorageMock(
  initialHistory: Array<{ keyword: string; timestamp: number }> = [],
) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialHistory));
}

export function clearLocalStorage() {
  localStorage.removeItem(STORAGE_KEY);
}

export interface RenderSearchComponentOptions {
  router?: ReturnType<typeof createMockNavigate>["router"];
  initialHistory?: Array<{ keyword: string; timestamp: number }>;
  wrapper?: ({ children }: { children: ReactNode }) => ReactElement;
}

export function renderSearchComponent(
  ui: ReactElement,
  options: RenderSearchComponentOptions = {},
) {
  const { router, initialHistory = [] } = options;

  clearLocalStorage();
  if (initialHistory.length > 0) {
    setupLocalStorageMock(initialHistory);
  }

  const Wrapper = options.wrapper ?? MockRouterProvider;
  const mockRouter = router ?? createMockNavigate().router;

  return render(ui, {
    wrapper: ({ children }) => (
      <Wrapper router={mockRouter}>{children}</Wrapper>
    ),
  });
}

export { createMockSearchResult, type SearchItem, type SearchResult };
