# Auth API Contract: Logout

**Endpoint**: `POST /api/v1/auth/logout`
**Target**: External services / programmatic access
**Content-Type**: `application/json`

## Request

**Authentication**: Bearer token required via `Authorization` header or `accessToken` in request body

```json
{
  "accessToken": "string (JWT token to revoke)"
}
```

## Responses

### 200 OK — Success

```json
{
  "success": true,
  "data": {
    "message": "Token revoked successfully"
  }
}
```

### 400 Bad Request — No Token Provided

```json
{
  "success": false,
  "error": {
    "message": "Missing authentication token",
    "code": "MISSING_TOKEN"
  }
}
```

### 401 Unauthorized — Invalid Token

```json
{
  "success": false,
  "error": {
    "message": "Invalid or expired token",
    "code": "INVALID_TOKEN"
  }
}
```

## Headers

- `Authorization`: `Bearer <accessToken>` (alternative to body)
- OR send `accessToken` in request body

## Behavior

- Token is immediately added to the blacklist
- Subsequent requests with the same token are rejected with 401
- Blacklist entries are automatically removed when the original JWT expiration time passes
- This is a one-way operation — logged-out tokens cannot be reactivated
