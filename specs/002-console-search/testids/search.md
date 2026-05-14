# data-testid Inventory: Console Search

## SearchBar Component (`src/components/layout/search-bar.tsx`)

| data-testid | Element | Description | Page/Component |
|---|---|---|---|
| `search-input` | `<input>` | Main search text input in header | `src/components/layout/search-bar.tsx` |
| `search-dropdown` | `<div>` | Dropdown container for results + history | `src/components/layout/search-bar.tsx` |
| `search-history-item-{index}` | `<button>` | Individual search history entry (index: 0-2) | `src/components/layout/search-bar.tsx` |
| `search-no-history` | `<div>` | "No history" placeholder when empty | `src/components/layout/search-bar.tsx` |
| `search-result-{matchType}-{category}-{name}` | `<button>` | Individual search result item (composite ID from matchType, category slugified, and name slugified) | `src/components/layout/search-bar.tsx` |
| `search-category-divider` | `<div>` | Visual separator between category groups | `src/components/layout/search-bar.tsx` |
| `search-result-empty` | `<div>` | No results message | `src/components/layout/search-bar.tsx` |
| `search-timeout-error` | `<div>` | Request timeout error message | `src/components/layout/search-bar.tsx` |

## Match-Type Badges (within result items)

| data-testid | Element | Description | Page/Component |
|---|---|---|---|
| `match-badge-exact` | `<span>` | Badge showing "精确匹配" | Inline in result item |
| `match-badge-fuzzy` | `<span>` | Badge showing "模糊匹配" | Inline in result item |
| `match-badge-associative` | `<span>` | Badge showing "关联匹配" | Inline in result item |

## Header Integration (`src/components/layout/header.tsx`)

| data-testid | Element | Description | Page/Component |
|---|---|---|---|
| `search-wrapper` | `<div>` | Container wrapping the search input within the header | `src/components/layout/header.tsx` |

## Coverage Verification

### Cross-Reference with Functional Requirements (FR-001 to FR-013)

| FR | Interactive Elements | data-testid Coverage |
|---|---|---|
| FR-001 (search input) | Input field | ✅ `search-input` |
| FR-002 (dropdown results) | Result items | ✅ `search-result-{type}-{cat}-{name}` |
| FR-003 (keyboard nav) | Input + result items | ✅ `search-input` + `search-result-*` |
| FR-004 (max 10 results) | Result items | ✅ `search-result-*` (truncation is logic, not UI) |
| FR-005 (category grouping) | Category dividers | ✅ `search-category-divider` |
| FR-006 (match type badges) | Badge spans | ✅ `match-badge-{type}` |
| FR-007 (click to navigate) | Result items | ✅ `search-result-*` clickable buttons |
| FR-008 (XSS sanitization) | Non-interactive (server-side) | N/A — no UI interaction |
| FR-009 (timeout error) | Error display | ✅ `search-timeout-error` |
| FR-010 (search history) | History items | ✅ `search-history-item-{index}`, `search-no-history` |
| FR-011 (click history to search) | History items | ✅ `search-history-item-{index}` clickable buttons |
| FR-012 (debounce input) | Input field | ✅ `search-input` (debounce is logic, not UI) |
| FR-013 (permission filtering) | Result items | ✅ `search-result-*` (filtering is server-side) |

**Total interactive elements**: 10+ identifiers
**Coverage**: 100% of user-facing interactive elements have `data-testid` attributes
