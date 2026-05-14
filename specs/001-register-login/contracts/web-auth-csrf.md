# Web Auth Contract: CSRF Token

**Endpoint**: `GET /api/auth/csrf`
**Target**: Web login and registration forms
**Authentication**: None (public endpoint)

## Request

No request body required.

## Response

### 200 OK

```json
{
  "success": true,
  "data": {
    "csrfToken": "string (random 32-byte hex token)"
  }
}
```

**Side Effect**: Sets a `csrf-token` cookie (non-HttpOnly, SameSite=Lax) with the same token value.

## Usage

Client calls this endpoint before submitting login or registration forms. The returned `csrfToken` is:
1. Stored in a hidden form field
2. Also sent as the `X-CSRF-Token` header on form submission
3. Server validates that both cookie and body/header values match

## Error Responses

No error responses expected for this endpoint (always succeeds with a new token).
