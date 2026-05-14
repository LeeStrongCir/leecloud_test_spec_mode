# Data Model: User Registration & Login

## Entity: User

**Description**: Platform registered user account. Prisma model is the single source of truth.

| Field | Type | Constraints | Description |
|---|---|---|---|
| `id` | `String` (CUID) | PK, auto-generated | Unique user identifier |
| `username` | `String` | Unique, 2-32 chars, required | Login identifier, stored as lowercase |
| `passwordHash` | `String` | Required, bcrypt hashed | Password stored as bcrypt hash, never plaintext |
| `email` | `String` | Unique, required | User email address |
| `role` | `Enum` | Default: `USER` | User role: `ADMIN` or `USER` |
| `status` | `Enum` | Default: `ACTIVE` | Account status: `ACTIVE` or `LOCKED` |
| `loginFailCount` | `Int` | Default: 0 | Consecutive login failure count |
| `lastFailureAt` | `DateTime?` | Nullable | Timestamp of most recent login failure |
| `lastLoginAt` | `DateTime?` | Nullable | Timestamp of most recent successful login |
| `lastLoginIp` | `String?` | Nullable | IP address of most recent successful login |
| `createdAt` | `DateTime` | Default: now | Account registration timestamp |
| `updatedAt` | `DateTime` | Default: now, auto-update | Last profile update timestamp |

**Relationships**: None (v1 scope — future features may add User → Hosts, User → Projects, etc.)

**Validation Rules** (enforced at both client and server via zod):
- `username`: 2-32 characters, alphanumeric + hyphens + underscores only, unique across all users
- `password`: 8-32 characters, must contain at least one letter, one digit, and one special character
- `email`: Valid RFC 5322 email format, unique across all users

**State Transitions**:
- `ACTIVE` → `LOCKED`: After 5 consecutive login failures (temporary, auto-unlocks after 15 min)
- `LOCKED` → `ACTIVE`: Automatic after 15-minute lock period expires

### Prisma Model

```prisma
enum Role {
  ADMIN
  USER
}

enum UserStatus {
  ACTIVE
  LOCKED
}

model User {
  id             String      @id @default(cuid())
  username       String      @unique @db.VarChar(32)
  passwordHash   String      @db.VarChar(255)
  email          String      @unique @db.VarChar(255)
  role           Role        @default(USER)
  status         UserStatus  @default(ACTIVE)
  loginFailCount Int         @default(0)
  lastFailureAt  DateTime?
  lastLoginAt    DateTime?
  lastLoginIp    String?     @db.VarChar(45)
  createdAt      DateTime    @default(now())
  updatedAt      DateTime    @updatedAt

  @@map("users")
}
```

## In-Memory Entity: RateLimitEntry

**Description**: Tracks per-IP login request frequency. Not persisted to database.

| Field | Type | Description |
|---|---|---|
| `key` | `string` | Composite key: `ip:${ipAddress}:auth` |
| `count` | `number` | Request count within current window |
| `windowStart` | `number` | Unix timestamp of window start (milliseconds) |

**Lifecycle**: Reset when `Date.now() - windowStart > 60000`. Evicted by cleanup interval every 30 seconds if older than 1 hour.

## In-Memory Entity: LockoutEntry

**Description**: Tracks per-username login failure count and lock state. Not persisted to database.

| Field | Type | Description |
|---|---|---|
| `key` | `string` | Composite key: `user:${username}` |
| `count` | `number` | Consecutive failure count |
| `lastFailure` | `number` | Unix timestamp of last failure (milliseconds) |
| `lockedUntil` | `number \| null` | Unix timestamp when lock expires, or null if not locked |

**Lifecycle**: Reset to `{ count: 0, lastFailure: 0, lockedUntil: null }` on successful login. Evicted by cleanup interval every 30 seconds if older than 1 hour.

## In-Memory Entity: RefreshTokenEntry

**Description**: Tracks active refresh tokens for API auth. Not persisted to database.

| Field | Type | Description |
|---|---|---|
| `tokenId` | `string` | Unique token identifier (CUID) |
| `userId` | `string` | Associated user ID |
| `expiresAt` | `number` | Unix expiration timestamp (milliseconds) |
| `issuedAt` | `number` | Unix issued-at timestamp (milliseconds) |
| `used` | `boolean` | Single-use flag — set to `true` after consumption |

**Lifecycle**: Created on API login or successful refresh. Deleted after single use or expiration check. Evicted by cleanup interval every 30 seconds if older than 7 days.

## In-Memory Entity: BlacklistEntry

**Description**: Tracks revoked JWT tokens (API logout). Not persisted to database.

| Field | Type | Description |
|---|---|---|
| `jti` | `string` | JWT token identifier |
| `expiresAt` | `number` | Unix expiry timestamp (same as original JWT expiration) |

**Lifecycle**: Created on API logout. Automatically removed when `Date.now() > expiresAt`. Evicted by cleanup interval every 30 seconds.

## In-Memory Entity: AuditLogEntry

**Description**: Audit log for login/logout/register operations. In-memory circular buffer (max 10,000 entries).

| Field | Type | Description |
|---|---|---|
| `timestamp` | `number` | Unix timestamp of the event (milliseconds) |
| `username` | `string` | User who performed the action |
| `ip` | `string` | Client IP address |
| `action` | `string` | Action type: `login`, `logout`, `register` |
| `result` | `string` | Result: `success`, `failure`, `locked` |

**Lifecycle**: Append-only. When buffer reaches 10,000 entries, oldest entries are dropped (circular buffer).
