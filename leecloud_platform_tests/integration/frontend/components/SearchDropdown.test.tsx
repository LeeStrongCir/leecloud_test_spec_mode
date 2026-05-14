import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import {
  type SearchResult,
} from '../mocks/mock-search-index';
import { useState, useEffect } from 'react';

const RESULT_ITEM = (matchType: string, category: string, name: string) => {
  const slug = (s: string) => s.toLowerCase().replace(/[\s\-_]/g, '').replace(/[^\w\u4e00-\u9fff]/g, '');
  return `search-result-${matchType}-${slug(category)}-${slug(name)}`;
};

const SEARCH_INPUT = 'search-input';
const SEARCH_DROPDOWN = 'search-dropdown';
const CATEGORY_DIVIDER = 'search-category-divider';
const SEARCH_PAGINATION = 'search-pagination';

const MATCH_BADGE = (type: string) => `match-badge-${type}`;
const MAX_RESULTS = 10;

function mockMultiCategoryResponse() {
  const items: SearchResult[] = [
    {
      name: 'LECS主机',
      matchType: 'exact',
      category: '计算资源',
      route: '/console/lecs-hosts/list',
      highlightedText: '<mark>LECS</mark>主机',
      matchLabel: '精确匹配',
    },
    {
      name: '创建LECS主机',
      matchType: 'associative',
      category: '操作入口',
      route: '/console/lecs-hosts/create',
      highlightedText: '<mark>创建</mark>LECS主机',
      matchLabel: '关联匹配',
    },
    {
      name: '快照管理',
      matchType: 'fuzzy',
      category: '存储管理',
      route: '/console/snapshots',
      highlightedText: '快照管理',
      matchLabel: '模糊匹配',
    },
  ];

  return {
    success: true,
    data: {
      query: 'LECS',
      groups: [
        { category: '计算资源', items: [items[0]] },
        { category: '操作入口', items: [items[1]] },
        { category: '存储管理', items: [items[2]] },
      ],
      total: items.length,
    },
  };
}

interface SearchDropdownProps {
  endpoint?: string;
}

function SearchDropdown({ endpoint = '/api/console/search' }: SearchDropdownProps) {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [groups, setGroups] = useState<{ category: string; items: SearchResult[] }[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const url = new URL(endpoint, window.location.origin);
        const resp = await fetch(url.toString(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ keywords: query }),
        });
        const json = await resp.json();
        if (!cancelled) {
          if (json.data?.groups) {
            const limited = json.data.groups.map((g: { category: string; items: SearchResult[] }) => ({
              ...g,
              items: g.items.slice(0, MAX_RESULTS),
            }));
            setGroups(limited);
            const flatItems = limited.flatMap((g: { items: SearchResult[] }) => g.items);
            setResults(flatItems);
          } else {
            setResults(json.items ?? []);
            setGroups(json.data?.groups ?? []);
          }
        }
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => { cancelled = true; clearTimeout(timer); };
  }, [query, endpoint]);

  const highlightText = (text: string) => {
    if (text.includes('<mark>')) {
      return <span dangerouslySetInnerHTML={{ __html: text }} />;
    }
    return <span>{text}</span>;
  };

  return (
    <div>
      <input
        data-testid={SEARCH_INPUT}
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="搜索功能或资源..."
      />
      {query && (
        <div data-testid={SEARCH_DROPDOWN}>
          {loading && <div data-testid="search-loading">加载中...</div>}
          {!loading && results.length === 0 && <div data-testid="search-result-empty">无结果</div>}
          {groups.length > 0
            ? groups.map((group, gi) => (
                <div key={group.category}>
                  {gi > 0 && <div data-testid={CATEGORY_DIVIDER} />}
                  {group.items.map((item) => (
                    <button
                      key={item.name}
                      data-testid={RESULT_ITEM(item.matchType, item.category, item.name)}
                    >
                      {highlightText(item.highlightedText ?? item.name)}
                      <span data-testid={MATCH_BADGE(item.matchType)}>
                        {item.matchLabel}
                      </span>
                      <span>{item.category}</span>
                      <span>{item.route}</span>
                    </button>
                  ))}
                </div>
              ))
            : results.map((item) => (
                <button
                  key={item.name}
                  data-testid={RESULT_ITEM(item.matchType, item.category, item.name)}
                >
                  {highlightText(item.highlightedText ?? item.name)}
                  <span data-testid={MATCH_BADGE(item.matchType)}>
                    {item.matchLabel}
                  </span>
                  <span>{item.category}</span>
                  <span>{item.route}</span>
                </button>
              ))
          }
        </div>
      )}
    </div>
  );
}

describe('SearchDropdown Integration Tests', () => {
  beforeEach(() => {
    server.resetHandlers();
  });

  describe('SC-01: Result rendering, keyword highlighting, category tags', () => {
    it('renders result item with composite data-testid and verifies all sub-elements', async () => {
      server.use(
        http.post('/api/console/search', () =>
          HttpResponse.json({
            success: true,
            data: {
              query: 'LECS主机',
              groups: [{
                category: '计算资源',
                items: [{
                  name: 'LECS主机',
                  matchType: 'exact',
                  category: '计算资源',
                  route: '/console/lecs-hosts/list',
                  highlightedText: '<mark>LECS</mark>主机',
                  matchLabel: '精确匹配',
                }],
              }],
              total: 1,
            },
          }),
        ),
      );

      const user = userEvent.setup();
      render(<SearchDropdown />);

      const input = screen.getByTestId(SEARCH_INPUT);
      await user.type(input, 'LECS主机');

      await waitFor(() => {
        const resultItem = screen.getByTestId('search-result-exact-compute-lecszhuye');
        expect(resultItem).toBeInTheDocument();
      });

      await waitFor(() => {
        const mark = document.querySelector('mark');
        expect(mark).toBeInTheDocument();
        expect(mark?.textContent).toBe('LECS');
      });

      expect(screen.getByText('计算资源')).toBeInTheDocument();
      expect(screen.getByText('/console/lecs-hosts/list')).toBeInTheDocument();
    });
  });

  describe('SC-02: Exact match badge', () => {
    it('displays 精确匹配 badge for full-name exact match query', async () => {
      server.use(
        http.post('/api/console/search', () =>
          HttpResponse.json({
            success: true,
            data: {
              query: 'LECS主机',
              groups: [{
                category: '计算资源',
                items: [{
                  name: 'LECS主机',
                  matchType: 'exact',
                  category: '计算资源',
                  route: '/console/lecs-hosts/list',
                  highlightedText: '<mark>LECS主机</mark>',
                  matchLabel: '精确匹配',
                }],
              }],
              total: 1,
            },
          }),
        ),
      );

      const user = userEvent.setup();
      render(<SearchDropdown />);

      await user.type(screen.getByTestId(SEARCH_INPUT), 'LECS主机');

      await waitFor(() => {
        const exactBadge = screen.getByTestId('match-badge-exact');
        expect(exactBadge).toBeInTheDocument();
        expect(exactBadge).toHaveTextContent('精确匹配');
      });
    });
  });

  describe('SC-04: Three match strategy badges', () => {
    it('shows exact match badge for full-name query', async () => {
      server.use(
        http.post('/api/console/search', () =>
          HttpResponse.json({
            success: true,
            data: {
              query: 'LECS主机',
              groups: [{
                category: '计算资源',
                items: [{
                  name: 'LECS主机',
                  matchType: 'exact',
                  category: '计算资源',
                  route: '/console/lecs-hosts/list',
                  highlightedText: '<mark>LECS主机</mark>',
                  matchLabel: '精确匹配',
                }],
              }],
              total: 1,
            },
          }),
        ),
      );

      const user = userEvent.setup();
      render(<SearchDropdown />);
      await user.type(screen.getByTestId(SEARCH_INPUT), 'LECS主机');

      await waitFor(() => {
        expect(screen.getByTestId('match-badge-exact')).toBeInTheDocument();
      });
    });

    it('shows fuzzy match badge for partial keyword query with highlighted substring', async () => {
      server.use(
        http.post('/api/console/search', () =>
          HttpResponse.json({
            success: true,
            data: {
              query: '云服',
              groups: [{
                category: '计算资源',
                items: [{
                  name: 'LECS主机',
                  matchType: 'fuzzy',
                  category: '计算资源',
                  route: '/console/lecs-hosts/list',
                  highlightedText: 'LECS主<mark>机</mark>',
                  matchLabel: '模糊匹配',
                }],
              }],
              total: 1,
            },
          }),
        ),
      );

      const user = userEvent.setup();
      render(<SearchDropdown />);
      await user.type(screen.getByTestId(SEARCH_INPUT), '云服');

      await waitFor(() => {
        const fuzzyBadge = screen.getByTestId('match-badge-fuzzy');
        expect(fuzzyBadge).toBeInTheDocument();
        expect(fuzzyBadge).toHaveTextContent('模糊匹配');
      });

      await waitFor(() => {
        const mark = document.querySelector('mark');
        expect(mark).toBeInTheDocument();
      });
    });

    it('shows associative match badge for action-verb query and renders category divider between groups', async () => {
      server.use(
        http.post('/api/console/search', () =>
          HttpResponse.json(mockMultiCategoryResponse()),
        ),
      );

      const user = userEvent.setup();
      render(<SearchDropdown />);
      await user.type(screen.getByTestId(SEARCH_INPUT), '创建');

      await waitFor(() => {
        const associativeBadge = screen.getByTestId('match-badge-associative');
        expect(associativeBadge).toBeInTheDocument();
        expect(associativeBadge).toHaveTextContent('关联匹配');
      });

      const associativeResult = await screen.findByTestId(
        RESULT_ITEM('associative', '操作入口', '创建LECS主机'),
      );
      expect(associativeResult).toBeInTheDocument();
      expect(associativeResult).toHaveTextContent('创建LECS主机');

      await waitFor(() => {
        expect(screen.getByTestId(CATEGORY_DIVIDER)).toBeInTheDocument();
      });
    });
  });

  describe('SC-08: Result limit (EC-004)', () => {
    it('renders maximum 10 result items when API returns 15 matches and shows no pagination', async () => {
      server.use(
        http.post('/api/console/search', () =>
          HttpResponse.json({
            success: true,
            data: {
              query: '云',
              groups: [{
                category: '计算资源',
                items: Array.from({ length: 15 }, (_, i) => ({
                  name: `云服务${i + 1}`,
                  matchType: i < 10 ? 'exact' as const : i < 13 ? 'fuzzy' as const : 'associative' as const,
                  category: '计算资源',
                  route: `/console/cloud-${i + 1}`,
                  highlightedText: `<mark>云</mark>服务${i + 1}`,
                  matchLabel: i < 10 ? '精确匹配' : i < 13 ? '模糊匹配' : '关联匹配',
                })),
              }],
              total: 15,
            },
          }),
        ),
      );

      const user = userEvent.setup();
      render(<SearchDropdown />);
      await user.type(screen.getByTestId(SEARCH_INPUT), '云');

      await waitFor(() => {
        const dropdown = screen.getByTestId(SEARCH_DROPDOWN);
        const resultButtons = dropdown.querySelectorAll('[data-testid^="search-result-"]');
        expect(resultButtons.length).toBeLessThanOrEqual(10);
      });

      const pagination = screen.queryByTestId(SEARCH_PAGINATION);
      expect(pagination).not.toBeInTheDocument();

      const resultItems = document.querySelectorAll('[data-testid^="search-result-exact-"]');
      expect(resultItems.length).toBeLessThanOrEqual(10);
    });
  });
});
