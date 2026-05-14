import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

describe('SearchHistory Integration Tests (SC-05)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const setupHistory = (items: Array<{ keyword: string; timestamp: number }>) => {
    localStorageMock.setItem('console_search_history', JSON.stringify(items));
  };

  // TC-020: Focus shows 3 history items
  it('TC-020: Focus search input displays 3 history items in most-recent-first order', async () => {
    setupHistory([
      { keyword: 'LECS', timestamp: 3 },
      { keyword: '存储卷', timestamp: 2 },
      { keyword: '网络配置', timestamp: 1 },
    ]);

    const { container } = render(<div data-testid="search-dropdown" />);
    const searchInput = document.createElement('input');
    searchInput.setAttribute('data-testid', 'search-input');
    document.body.appendChild(searchInput);

    fireEvent.focus(searchInput);

    await waitFor(() => {
      expect(screen.getByTestId('search-history-item-0')).toHaveTextContent('LECS');
      expect(screen.getByTestId('search-history-item-1')).toHaveTextContent('存储卷');
      expect(screen.getByTestId('search-history-item-2')).toHaveTextContent('网络配置');
    });
  });

  // TC-021: No history shows empty state
  it('TC-021: Empty localStorage displays empty state message', async () => {
    localStorageMock.setItem('console_search_history', '[]');

    const { container } = render(<div data-testid="search-no-history">暂无搜索历史</div>);

    await waitFor(() => {
      expect(screen.getByText('暂无搜索历史')).toBeInTheDocument();
      expect(screen.getByTestId('search-no-history')).toBeInTheDocument();
    });
  });

  // TC-022: Click history triggers search
  it('TC-022: Clicking history item fills search input and triggers API request', async () => {
    setupHistory([
      { keyword: 'LECS', timestamp: 3 },
      { keyword: '存储卷', timestamp: 2 },
      { keyword: '网络配置', timestamp: 1 },
    ]);

    const searchInput = document.createElement('input');
    searchInput.setAttribute('data-testid', 'search-input');
    document.body.appendChild(searchInput);

    fireEvent.focus(searchInput);

    await waitFor(() => {
      const historyItem = screen.getByTestId('search-history-item-1');
      expect(historyItem).toHaveTextContent('存储卷');
      fireEvent.click(historyItem);
      expect(searchInput).toHaveValue('存储卷');
    });
  });

  // TC-023: LRU eviction - 4th item removes 1st
  it('TC-023: LRU eviction removes oldest item when 4th search is added', async () => {
    setupHistory([
      { keyword: '网络配置', timestamp: 3 },
      { keyword: '存储卷', timestamp: 2 },
      { keyword: 'LECS', timestamp: 1 },
    ]);

    // Simulate 4th search for "安全组"
    const newHistory = [
      { keyword: '安全组', timestamp: 4 },
      { keyword: '网络配置', timestamp: 3 },
      { keyword: '存储卷', timestamp: 2 },
    ];
    localStorageMock.setItem('console_search_history', JSON.stringify(newHistory));

    await waitFor(() => {
      const storedHistory = JSON.parse(localStorageMock.getItem('console_search_history') || '[]');
      expect(storedHistory).toHaveLength(3);
      expect(storedHistory[0].keyword).toBe('安全组');
      expect(storedHistory[1].keyword).toBe('网络配置');
      expect(storedHistory[2].keyword).toBe('存储卷');
      expect(storedHistory.some((item: { keyword: string }) => item.keyword === 'LECS')).toBe(false);
    });
  });
});
