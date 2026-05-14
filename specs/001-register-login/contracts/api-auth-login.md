# Auth API Contract: Login

**Endpoint**: `POST /api/v1/auth/login`
**Target**: External services / programmatic access
**Content-Type**: `application/json`

## Request

```json
{
  "username": "string (2-32 chars, alphanumeric + hyphens + underscores)",
  "password": "string (8-32 chars, letter + digit + special char)"
}
```

## Responses

### 200 OK — Success

```json
{
  "success": true,
  "data": {
    "accessToken": "string (JWT token)",
    "refreshToken": "string (refresh token, single-use)",
    "expiresIn": "number (seconds until JWT expiration)",
    "user": {
      "id": "string (CUID)",
      "username": "string",
      "role": "string (ADMIN or USER)"
    }
  }
}
```

### 400 Bad Request — Validation Error

```json
{
  "success": false,
  "error": {
    "message": "Invalid request body",
    "code": "VALIDATION_ERROR",
    "details": ["Field-specific error messages"]
  }
}
```

### 401 Unauthorized — Invalid Credentials

```json
{
  "success": false,
  "error": {
    "message": "用户名或密码错误",
    "code": "INVALID_CREDENTIALS"
  }
}
```

### 423 Locked — Account Temporarily Locked

```json
{
  "success": false,
  "error": {
    "message": "账号已被临时锁定，请 15 分钟后再试",
    "code": "ACCOUNT_LOCKED",
    "retryAfter": "number (seconds until unlock)"
  }
}
```

### 429 Too Many Requests — Rate Limited

```json
{
  "success": false,
  "error": {
    "message": "请求过于频繁，请稍后重试",
    "code": "RATE_LIMITED",
    "retryAfter": "number (seconds until retry allowed)"
  }
}
```

## Headers

No authentication required for this endpoint.

## Rate Limiting

- Maximum 10 requests per minute per IP address
- Returns 429 after threshold exceeded

## Account Lockout

- 5 consecutive failures for the same username lock the account for 15 minutes
- Lockout is shared with web login — failures from API and web both count toward lockout
