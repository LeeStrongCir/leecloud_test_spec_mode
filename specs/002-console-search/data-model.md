# Data Model: Console Search

## Entity: SearchIndex

Represents a single searchable platform module or page in the console.

**Purpose**: Backend-managed index of all console functional modules, providing metadata for search matching, categorization, routing, and permission filtering.

| Field | Type | Description | Default | Validation |
|---|---|---|---|---|
| `id` | `String` | Primary key (auto-generated cuid) | `cuid()` | Not null, unique |
| `name` | `String` | Display name of the module (e.g., "LECS主机", "存储管理") | — | Not null, 1-100 chars |
| `keywords` | `String` | Pipe-delimited list of searchable terms (Chinese names, English abbreviations, synonyms, action verbs) e.g., `"LECS|云服务器|主机|创建|删除"` | `""` | 0-500 chars, pipe-delimited |
| `category` | `String` | Functional module group (e.g., "计算资源", "存储管理", "网络配置") | — | Not null, 1-50 chars |
| `route` | `String` | Target navigation path (e.g., `/console/lecs-hosts/list`) | — | Not null, starts with `/` |
| `permission` | `String` | Access level: `"public"` (all authenticated), `"admin"` (admin only), `"user"` (user and admin) | `"public"` | Enum: `public` \| `admin` \| `user` |
| `sortOrder` | `Int` | Display order within category (lower = higher priority) | `0` | Integer, ≥ 0 |
| `enabled` | `Boolean` | Whether this index entry is active | `true` | Boolean |
| `createdAt` | `DateTime` | Record creation timestamp | `now()` | Auto-set |
| `updatedAt` | `DateTime` | Last update timestamp | `updatedAt` | Auto-set |

**Relationships**: Standalone entity — no relationships to `User` or other models. The `SearchIndex` is fully self-contained.

**Validation Rules**:
- `name` must be unique within the index (no duplicate module names)
- `route` must be unique within the index
- `keywords` must contain at least the module name as a searchable term
- At least one entry must exist per console functional page

**State Transitions**:
- `enabled: true` → `enabled: false` — module temporarily hidden from search (e.g., during maintenance)
- `enabled: false` → `enabled: true` — module restored to search visibility

### Prisma Schema (proposed)

```prisma
model SearchIndex {
  id          String   @id @default(cuid())
  name        String   @unique
  keywords    String   @default("")
  category    String
  route       String   @unique
  permission  String   @default("public")
  sortOrder   Int      @default(0)
  enabled     Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("search_index")
}
```

---

## Entity: SearchHistory (Client-Side Only)

**Not stored in database.** User-specific recent search queries persisted in browser `localStorage`.

| Field | Type | Description |
|---|---|---|
| `keyword` | `String` | The search term entered by the user |
| `timestamp` | `Number` | Unix millisecond timestamp of the search |

**Storage key**: `console_search_history`
**Max size**: 3 entries per user per device
**Format**: JSON array, newest-first order
**Scope**: Per-browser only, lost on cache clear

---

## Entity: SearchResultItem (Response DTO)

Not stored — computed at query time from `SearchIndex` entries.

| Field | Type | Description |
|---|---|---|
| `name` | `String` | Module display name |
| `route` | `String` | Target navigation path |
| `category` | `String` | Module group label |
| `matchType` | `"exact" | "fuzzy" | "associative"` | How the result matched the query |
| `highlightRanges` | `{ start: number, end: number }[]` | Character offsets for client-side highlighting |
