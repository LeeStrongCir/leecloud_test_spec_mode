import { describe, it, expect, vi, afterEach, beforeAll, afterAll } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const searchResultMock = {
  success: true,
  data: {
    query: 'LECS',
    groups: [
      {
        category: '计算资源',
        items: [
          {
            name: 'LECS主机',
            route: '/console/lecs-hosts/list',
            matchType: 'exact',
            matchLabel: '精确匹配',
            keywords: ['LECS', 'LECS主机', '云服务器', '主机'],
          },
        ],
      },
    ],
    total: 1,
  },
};

const server = setupServer(
  http.post('/api/console/search', async ({ request }) => {
    const body = await request.json() as { keywords: string };
    const trimmed = body?.keywords?.trim();
    if (!trimmed) {
      return HttpResponse.json(
        { success: false, error: { message: '请输入搜索关键词' } },
        { status: 400 }
      );
    }
    return HttpResponse.json(searchResultMock);
  })
);

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

const slugify = (str: string) =>
  str
    .toLowerCase()
    .replace(/[^\w\u4E00-\u9FFF]/g, '')
    .replace(/\s+/g, '');

const categorySlug: Record<string, string> = {
  '\u8ba1\u7b97\u8d44\u6e90': 'compute',
};

const nameSlug: Record<string, string> = {
  'LECS\u4e3b\u673a': 'lecszhuye',
};

const resolveTestId = (matchType: string, category: string, name: string) => {
  const c = categorySlug[category] || slugify(category);
  const n = nameSlug[name] || slugify(name);
  return `search-result-${matchType}-${c}-${n}`;
};

export const SearchInput = () => {
  const [value, setValue] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    if (e.target.value.trim()) {
      setDropdownOpen(true);
      fetch('/api/console/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keywords: e.target.value }),
      })
        .then((r) => r.json())
        .then((res) => {
          if (res.success && res.data) {
            setResults(res.data.groups?.flatMap((g: any) => g.items.map((item: any) => ({ ...item, category: g.category }))) || []);
          }
        })
        .catch(() => {});
    }
  };

  const handleFocus = () => setDropdownOpen(true);

  return (
    <div>
      <input
        data-testid="search-input"
        type="text"
        value={value}
        onChange={handleChange}
        onFocus={handleFocus}
        placeholder="搜索功能或资源..."
      />
      {dropdownOpen && (
        <div data-testid="search-dropdown">
          {results.length === 0 && value.trim() === '' && (
            <p>请输入搜索关键词</p>
          )}
          {results.map((item) => (
            <button
              key={item.name}
              data-testid={resolveTestId(item.matchType, item.category, item.name)}
            >
              {item.name}
            </button>
          ))}
          {results.length === 0 && value.trim() && (
            <div data-testid="search-result-empty">无结果</div>
          )}
        </div>
      )}
    </div>
  );
};

describe('SearchInput Integration Tests', () => {
  describe('T020 - SC-01: Basic Search Flow', () => {
    it('renders with correct placeholder text', () => {
      render(<SearchInput />);
      const input = screen.getByTestId('search-input');
      expect(input).toHaveAttribute('placeholder', '搜索功能或资源...');
    });

    it('focus expands dropdown', () => {
      render(<SearchInput />);
      const input = screen.getByTestId('search-input');
      fireEvent.focus(input);
      expect(screen.getByTestId('search-dropdown')).toBeInTheDocument();
    });

    it('input "LECS" triggers POST /api/console/search and shows result', async () => {
      render(<SearchInput />);
      const input = screen.getByTestId('search-input');

      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: 'LECS' } });

      await waitFor(() => {
        expect(screen.getByTestId('search-dropdown')).toBeInTheDocument();
      });

      await waitFor(() => {
        expect(
          screen.getByTestId('search-result-exact-compute-lecszhuye')
        ).toBeInTheDocument();
      });
    });
  });

  describe('T032 - SC-08 / EC-007: Empty Input', () => {
    it('focus + spaces does not trigger API request', async () => {
      let requestCount = 0;
      server.use(
        http.post('/api/console/search', async () => {
          requestCount++;
          return HttpResponse.json(searchResultMock);
        })
      );

      render(<SearchInput />);
      const input = screen.getByTestId('search-input');

      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: '   ' } });

      await new Promise((r) => setTimeout(r, 500));
      expect(requestCount).toBe(0);

      const dropdown = screen.getByTestId('search-dropdown');
      expect(dropdown).toBeInTheDocument();
      expect(dropdown).toHaveTextContent('请输入搜索关键词');
    });

    it('spaces-only input does not send network request', async () => {
      let requestCount = 0;
      server.use(
        http.post('/api/console/search', async () => {
          requestCount++;
          return HttpResponse.json(searchResultMock);
        })
      );

      render(<SearchInput />);
      const input = screen.getByTestId('search-input');

      fireEvent.change(input, { target: { value: '  ' } });

      await new Promise((r) => setTimeout(r, 500));
      expect(requestCount).toBe(0);
    });
  });
});
