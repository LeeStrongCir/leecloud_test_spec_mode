# 测试用例: 通过 API 完成登录与登出 (SC-05)

**优先级**: P1
**追溯来源**: `specs/001-register-login/spec.md#用户故事 5`
**宪章质量维度**: 正向 + 负向场景成对覆盖
**API 合约依据**: `contracts/api-auth-login.md`, `contracts/api-auth-refresh.md`, `contracts/api-auth-logout.md`

## TC-022: API 登录成功验证

**优先级**: P1
**追溯**: FR-022
**Related**: TC-023 (负向)

### 前置条件

- 系统中存在用户 `apiuser`，密码 `ApiPass1!`
- API 基础 URL 为 `/api/v1`

### 操作步骤与预期结果

| 步骤 | 操作 | 预期结果 |
|------|------|----------|
| 1 | POST `/api/v1/auth/login`，请求体：`{ "username": "apiuser", "password": "ApiPass1!" }` | 请求发送 |
| 2 | 检查响应状态码 | HTTP 200 |
| 3 | 检查响应体结构 | 包含 `success: true`，`data.accessToken`，`data.refreshToken`，`data.expiresIn`，`data.user`（含 id、username、role） |
| 4 | 检查响应头 | **不**设置 Set-Cookie 头 |

---

## TC-023: API 登录失败验证（错误凭据）

**优先级**: P1
**追溯**: FR-023
**Related**: TC-022 (正向)

### 前置条件

- 使用任意错误或不存在的凭据

### 操作步骤与预期结果

| 步骤 | 操作 | 预期结果 |
|------|------|----------|
| 1 | POST `/api/v1/auth/login`，请求体：`{ "username": "apiuser", "password": "WrongPassword!" }` | 请求发送 |
| 2 | 检查响应状态码 | HTTP 401 |
| 3 | 检查响应体 | `success: false`，`error.message` 为"用户名或密码错误"，`error.code` 为 `"INVALID_CREDENTIALS"` |

---

## TC-024: API 登录失败锁定验证

**优先级**: P1
**追溯**: FR-024
**Related**: TC-023

### 前置条件

- 同一用户名连续5次 API 登录失败

### 操作步骤与预期结果

| 步骤 | 操作 | 预期结果 |
|------|------|----------|
| 1 | 第6次调用 POST `/api/v1/auth/login`（含正确凭据） | 请求被拒绝 |
| 2 | 检查响应状态码 | HTTP 423 |
| 3 | 检查响应体 | `error.message` 为"账号已被临时锁定，请 15 分钟后再试"，`error.code` 为 `"ACCOUNT_LOCKED"`，含 `retryAfter` 字段 |

---

## TC-025: API 登录 IP 速率限制验证

**优先级**: P2
**追溯**: FR-025
**Related**: TC-022

### 前置条件

- 同一 IP 在1分钟内已连续10次登录请求

### 操作步骤与预期结果

| 步骤 | 操作 | 预期结果 |
|------|------|----------|
| 1 | 发起第11次 POST `/api/v1/auth/login` 请求 | 请求被拒绝 |
| 2 | 检查响应状态码 | HTTP 429 |
| 3 | 检查响应体 | `error.message` 为"请求过于频繁，请稍后重试"，`error.code` 为 `"RATE_LIMITED"`，含 `retryAfter` 字段 |

---

## TC-026: API Token 刷新验证

**优先级**: P1
**追溯**: FR-026
**Related**: TC-027 (负向)

### 前置条件

- 已完成 API 登录，获取 `refreshToken`

### 操作步骤与预期结果

| 步骤 | 操作 | 预期结果 |
|------|------|----------|
| 1 | POST `/api/v1/auth/refresh`，请求体：`{ "refreshToken": "<有效值>" }` | 请求发送 |
| 2 | 检查响应状态码 | HTTP 200 |
| 3 | 检查响应体 | `success: true`，`data.accessToken`（新 JWT），`data.refreshToken`（新），`data.expiresIn` |
| 4 | 使用原 `refreshToken` 再次调用刷新接口 | 请求被拒绝 |
| 5 | 检查响应状态码 | HTTP 401（原 refresh_token 已失效） |

---

## TC-027: 过期 refresh_token 续签失败验证

**优先级**: P1
**追溯**: FR-027
**Related**: TC-026 (正向)

### 前置条件

- 持有已过期的 `refreshToken`

### 操作步骤与预期结果

| 步骤 | 操作 | 预期结果 |
|------|------|----------|
| 1 | POST `/api/v1/auth/refresh`，请求体：`{ "refreshToken": "<过期值>" }` | 请求发送 |
| 2 | 检查响应状态码 | HTTP 401 |
| 3 | 检查响应体 | `error.message` 为"刷新令牌已过期"，`error.code` 为 `"INVALID_REFRESH_TOKEN"` |

---

## TC-028: API 登出验证

**优先级**: P1
**追溯**: FR-028, FR-029
**Related**: TC-022 (正向)

### 前置条件

- 持有有效 `accessToken`

### 操作步骤与预期结果

| 步骤 | 操作 | 预期结果 |
|------|------|----------|
| 1 | POST `/api/v1/auth/logout`，请求体：`{ "accessToken": "<有效值>" }` | 请求发送 |
| 2 | 检查响应状态码 | HTTP 200，`success: true` |
| 3 | 使用同一 accessToken 调用任意需认证的 API 端点 | 请求被拒绝 |
| 4 | 检查响应状态码 | HTTP 401（Token 已加入黑名单） |

---

## TC-029: API 无认证凭据访问保护端点验证

**优先级**: P1
**追溯**: FR-029
**Related**: TC-028

### 前置条件

- 不携带任何认证凭据

### 操作步骤与预期结果

| 步骤 | 操作 | 预期结果 |
|------|------|----------|
| 1 | 发送请求至任意需认证的 API 端点（除登录外），不携带 Authorization 或 accessToken | 请求发送 |
| 2 | 检查响应状态码 | HTTP 401 |

---

## TC-030: API 统一 JSON 响应格式验证

**优先级**: P2
**追溯**: FR-030
**Related**: TC-022~TC-029

### 前置条件

- 调用任意 API 端点

### 操作步骤与预期结果

| 步骤 | 操作 | 预期结果 |
|------|------|----------|
| 1 | 调用 API 成功请求 | 响应返回 |
| 2 | 检查响应体顶层结构 | 包含 `success`（boolean）、`data`（object）、`error`（null） |
| 3 | 调用 API 失败请求 | 响应返回 |
| 4 | 检查响应体顶层结构 | 包含 `success`（false）、`data`（null）、`error`（object，含 `code` string + `message` string） |
