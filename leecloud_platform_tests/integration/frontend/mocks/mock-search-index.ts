/**
 * Mock search index data for console search testing.
 *
 * Provides `SearchItem` entries that mirror the real SearchIndex data model,
 * plus helper builders for constructing API-compatible search responses.
 */

// ── Data model ──────────────────────────────────────────────────────────────

export interface SearchItem {
  id: string;
  name: string;
  keywords: string[];
  category: string;
  route: string;
  permission: "public" | "admin" | "user";
  sortOrder: number;
  enabled: boolean;
}

// Client-facing result shape returned by the search API.
export interface SearchResult {
  name: string;
  matchType: "exact" | "fuzzy" | "associative";
  category: string;
  route: string;
  highlightedText?: string;
  matchLabel?: string;
}

// API response envelope { total, items }.
export interface SearchApiResponse {
  total: number;
  items: SearchResult[];
}

// ── Mock search index ───────────────────────────────────────────────────────

export const mockSearchIndex: SearchItem[] = [
  {
    id: "cuid-lecs-hosts",
    name: "LECS主机",
    keywords: ["LECS", "LECS主机", "云服务器", "主机"],
    category: "计算资源",
    route: "/console/lecs-hosts/list",
    permission: "public",
    sortOrder: 1,
    enabled: true,
  },
  {
    id: "cuid-snapshots",
    name: "快照管理",
    keywords: ["快照", "snapshot", "备份"],
    category: "存储管理",
    route: "/console/snapshots",
    permission: "public",
    sortOrder: 2,
    enabled: true,
  },
  {
    id: "cuid-network",
    name: "网络配置",
    keywords: ["网络", "network", "VPC"],
    category: "网络配置",
    route: "/console/network",
    permission: "public",
    sortOrder: 1,
    enabled: true,
  },
  {
    id: "cuid-users",
    name: "用户管理",
    keywords: ["用户", "user", "权限"],
    category: "用户管理",
    route: "/console/users",
    permission: "admin",
    sortOrder: 1,
    enabled: true,
  },
  {
    id: "cuid-volumes",
    name: "存储卷",
    keywords: ["存储卷", "volume", "存储"],
    category: "存储管理",
    route: "/console/volumes",
    permission: "public",
    sortOrder: 3,
    enabled: true,
  },
];

// ── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Determine the match type for a search item given a keyword.
 * Simple heuristic used in tests — real server uses full-text matching.
 */
function determineMatchType(item: SearchItem, keyword: string): SearchResult["matchType"] {
  const lowerKeyword = keyword.toLowerCase();
  const lowerKeywords = item.keywords.map((k) => k.toLowerCase());

  // Exact: keyword matches one of the item's defined keywords exactly
  if (lowerKeywords.includes(lowerKeyword)) {
    return "exact";
  }

  // Fuzzy: keyword is a substring of any defined keyword
  if (lowerKeywords.some((k) => k.includes(lowerKeyword))) {
    return "fuzzy";
  }

  // Associative: keyword appears in the item name
  if (item.name.toLowerCase().includes(lowerKeyword)) {
    return "associative";
  }

  return "fuzzy"; // default for mock purposes
}

/**
 * Build an API-compatible response from a list of `SearchItem`s and a keyword.
 *
 * @param items  Filtered search items (already matched by keyword)
 * @param keyword  The original search keyword
 * @returns  { total, items } shaped response
 */
export function createMockSearchResult(
  items: SearchItem[],
  keyword: string = "",
): SearchApiResponse {
  return {
    total: items.length,
    items: items.map((item) => {
      const matchType = keyword ? determineMatchType(item, keyword) : "fuzzy";
      return createSearchResultItem(item, matchType);
    }),
  };
}

/**
 * Convert a single `SearchItem` into a `SearchResult` with the given match type.
 */
export function createSearchResultItem(
  item: SearchItem,
  matchType: SearchResult["matchType"] = "fuzzy",
): SearchResult {
  const matchLabels: Record<SearchResult["matchType"], string> = {
    exact: "精确匹配",
    fuzzy: "模糊匹配",
    associative: "关联匹配",
  };

  return {
    name: item.name,
    matchType,
    category: item.category,
    route: item.route,
    highlightedText: `<mark>${item.name}</mark>`,
    matchLabel: matchLabels[matchType],
  };
}

/**
 * Filter `mockSearchIndex` by keyword for test purposes.
 * Returns items whose name or any keyword contains the keyword (case-insensitive).
 */
export function filterMockIndex(keyword: string): SearchItem[] {
  const lowerKeyword = keyword.toLowerCase();
  return mockSearchIndex.filter((item) => {
    const nameMatch = item.name.toLowerCase().includes(lowerKeyword);
    const keywordMatch = item.keywords.some((k) =>
      k.toLowerCase().includes(lowerKeyword),
    );
    return nameMatch || keywordMatch;
  });
}
