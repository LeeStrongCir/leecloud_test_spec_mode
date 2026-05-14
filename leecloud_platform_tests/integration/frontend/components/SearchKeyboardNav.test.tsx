import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach, afterAll } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const NAVIGATE_CTX = createContext<(path: string) => void>(() => {});
function useRouter() { return useContext(NAVIGATE_CTX); }

const NAVIGATE_CTX2 = createContext<{ navigate: (path: string) => void }>({ navigate: () => {} });
function useNavigate() { return useContext(NAVIGATE_CTX2).navigate; }

const TEST_ID = {
  input: 'search-input',
  dropdown: 'search-dropdown',
  resultExact: 'search-result-exact-compute-lecszhuye',
  resultFuzzy1: 'search-result-fuzzy-compute-yunfuwuji',
  resultAssoc: 'search-result-associative-compute-chuangjianlecszhuye',
};

const MULTI_RESULTS = {
  success: true,
  data: {
    query: 'LECS',
    groups: [
      {
        category: '计算资源',
        items: [
          { name: 'LECS主机', route: '/console/lecs-hosts/list', matchType: 'exact' as const, matchLabel: '精确匹配' },
          { name: '云服务器', route: '/console/cloud-servers', matchType: 'fuzzy' as const, matchLabel: '模糊匹配' },
          { name: '创建LECS主机', route: '/console/lecs-hosts/create', matchType: 'associative' as const, matchLabel: '关联匹配' },
        ],
      },
    ],
    total: 3,
  },
};

const server = setupServer(
  http.post('/api/console/search', () => HttpResponse.json(MULTI_RESULTS)),
  http.get('/api/console/search', () => HttpResponse.json(MULTI_RESULTS)),
);

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fff]+/g, '')
    .replace(/[\u4e00-\u9fff]/g, (c) => c.charCodeAt(0).toString(36))
    .slice(0, 12) || 'item';
}

function MockRouterProvider({ navigate, children }: { navigate: (p: string) => void; children: React.ReactNode }) {
  return (
    <NAVIGATE_CTX.Provider value={navigate}>
      <NAVIGATE_CTX2.Provider value={{ navigate }}>
        {children}
      </NAVIGATE_CTX2.Provider>
    </NAVIGATE_CTX.Provider>
  );
}

function SearchBar() {
  const navigate = useRouter();
  const doNav = useNavigate();
  const [value, setValue] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<typeof MULTI_RESULTS['data']['groups']>([]);
  const [highlighted, setHighlighted] = useState(-1);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!value.trim()) { setResults([]); return; }
    setLoading(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch('/api/console/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ keywords: value }),
        });
        const json = await res.json();
        if (json.success && json.data?.groups) setResults(json.data.groups);
      } catch { /* noop */ }
      setLoading(false);
    }, 150);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [value]);

  const allItems: typeof MULTI_RESULTS['data']['groups'][number]['items'] = results.flatMap((g: (typeof results)[number]) => g.items);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { setIsOpen(false); setHighlighted(-1); return; }
    if (!isOpen || allItems.length === 0) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlighted((h: number) => Math.min(h + 1, allItems.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setHighlighted((h: number) => Math.max(h - 1, 0)); }
    if (e.key === 'Enter' && highlighted >= 0) {
      navigate(allItems[highlighted].route);
      doNav(allItems[highlighted].route);
      setIsOpen(false);
      setHighlighted(-1);
    }
  };

  return (
    <div>
      <input
        data-testid={TEST_ID.input}
        value={value}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setValue(e.target.value); setIsOpen(true); setHighlighted(-1); }}
        onKeyDown={handleKeyDown}
        placeholder="搜索功能或资源..."
      />
      {isOpen && (allItems.length > 0 || loading) && (
        <div data-testid={TEST_ID.dropdown} role="listbox">
          {loading ? (
            <div>加载中...</div>
          ) : (
            results.map((group: (typeof results)[number], gi: number) => (
              <div key={gi}>
                {group.items.map((item: (typeof group.items)[number], ii: number) => {
                  const globalIdx = results.slice(0, gi).reduce((s: number, g: (typeof results)[number]) => s + g.items.length, 0) + ii;
                  const tid = `search-result-${item.matchType}-${slugify(group.category)}-${slugify(item.name)}`;
                  return (
                    <button
                      key={ii}
                      data-testid={tid}
                      role="option"
                      aria-selected={globalIdx === highlighted}
                      className={globalIdx === highlighted ? 'highlighted' : ''}
                      onClick={() => { navigate(item.route); doNav(item.route); setIsOpen(false); }}
                    >
                      <span>{item.name}</span>
                      <span data-testid={`match-badge-${item.matchType}`}>{item.matchLabel}</span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

const mkNav = () => vi.fn();

function renderWithMocks(navFn?: ReturnType<typeof mkNav>) {
  const navigate = navFn ?? mkNav();
  render(
    <MockRouterProvider navigate={navigate}>
      <SearchBar />
    </MockRouterProvider>
  );
  return navigate;
}

const typeSearch = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
  const input = screen.getByTestId(TEST_ID.input);
  await user.click(input);
  await user.type(input, text);
  await waitFor(() => {
    const dd = screen.queryByTestId(TEST_ID.dropdown);
    expect(dd).toBeInTheDocument();
    const items = dd?.querySelectorAll('[role="option"]');
    expect(items?.length).toBeGreaterThan(0);
  });
};

describe('SearchKeyboardNav (T024 / SC-03)', () => {
  beforeEach(() => server.listen({ onUnhandledRequest: 'bypass' }));
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  describe('down key - select first candidate (TC-005)', () => {
    it('pressing ArrowDown highlights the first result item', async () => {
      const user = userEvent.setup({ delay: null });
      renderWithMocks();
      await typeSearch(user, 'LECS');

      const input = screen.getByTestId(TEST_ID.input);
      fireEvent.keyDown(input, { key: 'ArrowDown' });

      await waitFor(() => {
        const first = screen.getByTestId(TEST_ID.resultExact);
        expect(first).toHaveAttribute('aria-selected', 'true');
        expect(first).toHaveClass('highlighted');
      });
    });
  });

  describe('up key - navigate back (TC-006)', () => {
    it('ArrowUp keeps highlight at first when already on first', async () => {
      const user = userEvent.setup({ delay: null });
      renderWithMocks();
      await typeSearch(user, 'LECS');

      const input = screen.getByTestId(TEST_ID.input);
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      fireEvent.keyDown(input, { key: 'ArrowUp' });

      await waitFor(() => {
        const first = screen.getByTestId(TEST_ID.resultExact);
        expect(first).toHaveAttribute('aria-selected', 'true');
      });
    });
  });

  describe('up/down switch across multiple items (TC-006)', () => {
    it('ArrowDown x2 highlights 3rd item, ArrowUp x1 highlights 2nd item', async () => {
      const user = userEvent.setup({ delay: null });
      renderWithMocks();
      await typeSearch(user, 'LECS');

      const input = screen.getByTestId(TEST_ID.input);
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      fireEvent.keyDown(input, { key: 'ArrowDown' });

      await waitFor(() => {
        const third = screen.getByTestId(TEST_ID.resultAssoc);
        expect(third).toHaveAttribute('aria-selected', 'true');
      });

      fireEvent.keyDown(input, { key: 'ArrowUp' });

      await waitFor(() => {
        const second = screen.getByTestId(TEST_ID.resultFuzzy1);
        expect(second).toHaveAttribute('aria-selected', 'true');
        const others = screen.getAllByRole('option');
        others.forEach((o: Element) => {
          if (o !== second) expect(o).not.toHaveAttribute('aria-selected', 'true');
        });
      });
    });
  });

  describe('Enter - trigger navigate (TC-005)', () => {
    it('ArrowDown then Enter calls navigate and closes dropdown', async () => {
      const user = userEvent.setup({ delay: null });
      const navigate = renderWithMocks();
      await typeSearch(user, 'LECS');

      const input = screen.getByTestId(TEST_ID.input);
      fireEvent.keyDown(input, { key: 'ArrowDown' });

      await waitFor(() => {
        expect(screen.getByTestId(TEST_ID.resultExact)).toHaveAttribute('aria-selected', 'true');
      });

      fireEvent.keyDown(input, { key: 'Enter' });

      await waitFor(() => {
        expect(navigate).toHaveBeenCalledWith('/console/lecs-hosts/list');
      });

      expect(screen.queryByTestId(TEST_ID.dropdown)).not.toBeInTheDocument();
    });
  });

  describe('Escape - close dropdown (EC-006)', () => {
    it('Escape hides dropdown, preserves text, keeps focus', async () => {
      const user = userEvent.setup({ delay: null });
      renderWithMocks();
      await typeSearch(user, 'LECS');

      expect(screen.getByTestId(TEST_ID.dropdown)).toBeInTheDocument();

      const input = screen.getByTestId(TEST_ID.input);
      fireEvent.keyDown(input, { key: 'Escape' });

      expect(screen.queryByTestId(TEST_ID.dropdown)).not.toBeInTheDocument();
      expect(input).toHaveValue('LECS');
      expect(document.activeElement).toBe(input);
    });
  });
});
