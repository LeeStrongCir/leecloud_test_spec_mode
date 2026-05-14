# Contract: Console Search API

## Endpoint

```
GET /api/console/search
```

## Request

### Query Parameters

| Parameter | Type | Required | Description | Validation |
|---|---|---|---|---|
| `q` | `string` | Yes | Search query keyword | 1-100 chars, sanitized server-side |

### Authentication

Requires valid JWT in `auth_token` cookie (HttpOnly). Unauthenticated requests receive `401 Unauthorized`.

### Example Request

```
GET /api/console/search?q=LECS
Cookie: auth_token=eyJhbGci...
```

## Response

### Success (200)

```typescript
{
  success: true,
  data: {
    query: string,                    // sanitized query echo
    groups: {
      category: string,               // e.g., "计算资源"
      items: {
        name: string,                 // e.g., "LECS主机"
        route: string,                // e.g., "/console/lecs-hosts/list"
        matchType: "exact" | "fuzzy" | "associative",
        matchLabel: string,           // e.g., "精确匹配", "模糊匹配", "关联匹配"
      }[],
    }[],
    total: number,                    // total items across all groups
  }
}
```

### No Results (200)

```typescript
{
  success: true,
  data: {
    query: string,
    groups: [],
    total: 0,
  }
}
```

### Error Responses

| Status | Body | Condition |
|---|---|---|
| 401 | `{ success: false, error: { message: string } }` | Missing or invalid JWT |
| 400 | `{ success: false, error: { message: string } }` | Missing `q` parameter, empty query, or query > 100 chars |
| 500 | `{ success: false, error: { message: string } }` | Internal server error (database unavailable, etc.) |

### Sorting & Ranking

1. Results are grouped by `category` (alphabetical by category name)
2. Within each group, items are sorted by `matchType` priority: `exact` > `fuzzy` > `associative`
3. Within same match type, items further sorted by `sortOrder` (ascending), then `name` (alphabetical)
4. Maximum 10 total items across all groups — excess items are truncated, not paginated

## Client Contract: SearchBar Component

### Props

None — the `SearchBar` is a self-contained client component that reads auth context from cookies and manages its own state.

### Events Emitted

None — navigation is handled via client-side `window.location` or Next.js router push on item selection.
