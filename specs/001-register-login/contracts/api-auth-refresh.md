# Auth API Contract: Token Refresh

**Endpoint**: `POST /api/v1/auth/refresh`
**Target**: External services / programmatic access
**Content-Type**: `application/json`

## Request

```json
{
  "refreshToken": "string (previously issued refresh token)"
}
```

## Responses

### 200 OK — Success

```json
{
  "success": true,
  "data": {
    "accessToken": "string (new JWT token)",
    "refreshToken": "string (new refresh token, single-use)",
    "expiresIn": "number (seconds until JWT expiration)"
  }
}
```

### 400 Bad Request — Validation Error

```json
{
  "success": false,
  "error": {
    "message": "Invalid request body",
    "code": "VALIDATION_ERROR"
  }
}
```

### 401 Unauthorized — Expired or Invalid Refresh Token

```json
{
  "success": false,
  "error": {
    "message": "刷新令牌已过期",
    "code": "INVALID_REFRESH_TOKEN"
  }
}
```

## Headers

No authentication required for this endpoint (refresh token serves as auth credential).

## Behavior

- Original refresh token is invalidated immediately after successful use (single-use)
- New JWT Token and new refresh token are returned
- Refresh token expiration: 7 days from issuance
- Refresh allowed at any time before refresh token expiration (spec says < 50% remaining for optimal refresh, but server accepts valid token at any time)
