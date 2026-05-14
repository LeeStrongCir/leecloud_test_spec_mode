# 测试计划: 注册登录 (register-login)

> **版本**: `001-register-login`
> **创建日期**: 2026-05-14 
> **输入**: 功能测试规格文件 `/specs/001-register-login/spec.md`

> **说明**：本模板由 `/speckit-test.plan` 命令填充。测试计划是连接"测试规格说明"与"测试任务分解"的桥梁，定义测试策略、环境、范围和风险。

## 摘要

本测试计划覆盖 Lee云平台 **注册登录** 特性的完整测试方案，基于 `specs/001-register-login/spec.md`（含 30 个测试用例 TC-001~TC-030 和 6 个边缘场景 EC-001~EC-006）。测试分为两层：

- **集成测试**：后端 API 契约验证（pytest + httpx）、前端组件交互验证（Vitest + Testing Library + MSW）
- **端到端测试**：完整用户旅程验证（Playwright），覆盖注册→登录→控制台→退出登录的核心业务链路

技术方法依据宪章规定：后端使用 pytest 8+ / pytest-asyncio / httpx / pytest-mock，前端使用 Vitest 2+ / @testing-library/react / MSW 2+，E2E 使用 Playwright 1.45+。

## 技术上下文

**测试框架**: 
- 后端：pytest 8+ + pytest-asyncio 0.24+ + httpx 0.27+ + pytest-mock 5.0+（宪章第四条规定；注意生产后端为 TypeScript/Prisma/Node.js，宪章 pytest 用于集成契约测试层面）
- 前端：Vitest 2+ + @testing-library/react 16+ + @testing-library/user-event 14+
- E2E：Playwright 1.45+

> **技术栈对齐注记**: 生产后端代码为 TypeScript/Prisma（见 `data-model.md`），宪章规定使用 pytest 进行后端集成测试。pytest 通过启动 Node.js 子进程服务作为 HTTP 目标进行 API 契约层验证。如果宪章允许，后端也可补充使用 Vitest/Jest 进行 service 层单元测试。

**测试数据库**: SQLite 内存库（pytest 集成测试用），生产环境使用 Prisma ORM 连接的实际数据库

**浏览器自动化**: Playwright 1.45+，通过 `webServer` 配置同时启动前端 Next.js DevServer 和后端 Node.js 服务

**Mock 策略**: 
- 后端外部调用使用 pytest-mock 隔离
- 前端 API 请求使用 MSW handler 拦截
- JWT 签发、BCrypt 哈希使用真实实现（确定性算法，无外部依赖）
- 时间相关逻辑（锁定到期、Cookie 过期）使用 freezegun 冻结时间

## 宪章门禁

*门禁：必须在测试实现前通过。测试设计后需重新检查。*

| # | 门禁项 | 宪章依据 | 状态 | 备注 |
|---|--------|----------|------|------|
| G-001 | 测试分层：集成测试 + E2E 测试双层覆盖 | 宪章第一条 | ✅ 通过 | 后端 API 契约由集成测试覆盖，用户旅程由 E2E 覆盖 |
| G-002 | 双向可追溯：集成测试→架构设计，E2E 测试→用户故事 | 宪章第二条 | ✅ 通过 | 计划中包含 FR→Test 和用户故事→Test 映射表 |
| G-003 | 正向 ↔ 负向成对覆盖 | 宪章第二条 | ✅ 通过 | 每个正向场景均有对应负向场景（如 TC-012 ↔ TC-016/017） |
| G-004 | 目录规范：`leecloud_platform_tests/` 统一根目录，test-cases 按特性分组，integration 按技术层分组，e2e 扁平 | 宪章第三条 | ✅ 通过 | 所有测试产物路径均按宪章目录结构规划 |
| G-005 | 技术栈约束：严格使用宪章定义的工具层级 | 宪章第四条 | ✅ 通过 | 后端 pytest/httpx，前端 Vitest/RTL/MSW，E2E Playwright |
| G-006 | 前端定位规范：优先 data-testid，禁止依赖 Ant Design 内部 class | 宪章第五条 | ✅ 通过 | 所有前端/E2E 测试计划均使用 data-testid 优先策略 |

## 测试策略总览

### 测试层次

本功能包含以下测试层次：

| 层级 | 职责 | 覆盖指引 | 失败定位 |
|------|------|----------|----------|
| **集成测试（后端）** | API 路由 → Service → DB 契约验证，请求/响应/错误处理 | 覆盖 30 个 TC 中的后端 API 契约（TC-022~TC-030、TC-007 后端逻辑、TC-012 后端逻辑等） | 定位到路由/Service 层交互边界 |
| **集成测试（前端）** | 组件交互、状态流转、表单校验、API 调用链 | 覆盖所有前端 UI 用例（TC-001~TC-009、TC-010~TC-015、TC-016~TC-021） | 定位到组件渲染/交互/状态逻辑 |
| **端到端测试** | 完整用户旅程（注册→登录→使用→退出） | 仅覆盖 P1 核心路径，控制在 10 条以内 | 定位到用户操作级别端到端链路 |

### 分层边界规则

- **集成测试（后端）**：使用真实 FastAPI 子应用 + 内存 SQLite，**不** mock 框架层，但 mock 外部服务（如 Redis 用于锁定/限速）
- **集成测试（前端）**：使用真实组件渲染 + MSW 拦截 API 请求，验证组件间交互与状态流转
- **端到端测试**：真实浏览器 + 完整应用栈，仅 mock 不可控外部依赖（如外部邮件服务——本版本不需要）。**不复测**集成测试已覆盖的 API 契约和边界条件

## 各层测试详细计划

### 集成测试

#### 后端集成测试

**目标**：验证认证路由层（`/api/v1/auth/*`）的契约正确性、Service 层业务逻辑、数据库状态变更

| 集成点 | 测试文件 | 验证范围 | 对应 TC | 依据合同 |
|--------|----------|----------|---------|---------|
| 登录 API 契约 | `leecloud_platform_tests/integration/backend/test_api/test_auth.py` | POST /api/v1/auth/login 请求→响应→DB 状态 | TC-022, TC-023, TC-024, TC-025 | `contracts/api-auth-login.md` |
| Token 刷新 API | `leecloud_platform_tests/integration/backend/test_api/test_auth.py` | POST /api/v1/auth/refresh 请求→新 Token→旧 refresh_token 失效 | TC-026, TC-027 | `contracts/api-auth-refresh.md` |
| 登出 API | `leecloud_platform_tests/integration/backend/test_api/test_auth.py` | POST /api/v1/auth/logout → Token 黑名单 | TC-028, TC-029 | `contracts/api-auth-logout.md` |
| CSRF 契约 | `leecloud_platform_tests/integration/backend/test_api/test_auth.py` | GET /api/auth/csrf → Token 生成/校验 | TC-API-001 | `contracts/web-auth-csrf.md` |
| 注册路由 | `leecloud_platform_tests/integration/backend/test_api/test_auth.py` | 注册请求 CSRF 校验、用户名唯一性、密码强度 | TC-API-001, TC-003, EC-003 |
| 统一 JSON 响应格式 | `leecloud_platform_tests/integration/backend/test_api/test_auth.py` | 所有 API 响应的 success/data/error 结构 | TC-030 |
| 速率限制中间件 | `leecloud_platform_tests/integration/backend/test_api/test_auth.py` | IP 级 10次/分钟 限制 | TC-025 |
| 认证中间件 | `leecloud_platform_tests/integration/backend/test_api/test_auth.py` | JWT Token 鉴权链路 | TC-029 |
| 账号锁定策略 | `leecloud_platform_tests/integration/backend/test_services/test_user_service.py` | 5次失败 → 15分钟锁定 | TC-018, TC-024 |
| 用户 Schema 校验 | `leecloud_platform_tests/integration/backend/test_schemas/test_user_schemas.py` | 用户名/密码/邮箱边界值、等价类 | TC-005, TC-006, EC-004, EC-005 |

**Mock 策略**

| 依赖类型 | 处理方式 | 理由 |
|----------|----------|------|
| 内存锁定存储（LockoutEntry） | `pytest-mock` mocker.patch | 生产后端为内存存储（见 `data-model.md`），集成测试聚焦路由→Service→DB，锁定状态可 mock |
| 内存限速存储（RateLimitEntry） | `pytest-mock` mocker.patch | 同上，内存存储隔离不影响契约测试 |
| 内存刷新令牌存储（RefreshTokenEntry） | `pytest-mock` mocker.patch | 同上 |
| 内存黑名单（BlacklistEntry） | `pytest-mock` mocker.patch | 同上 |
| 审计日志缓冲（AuditLogEntry） | `pytest-mock` mocker.patch | 异步只追加操作，不影响响应延迟 |
| BCrypt 密码哈希 | 真实调用 | 确定性算法，无外部依赖 |
| JWT 签发 | 真实调用，使用固定 secret | 签发逻辑在测试范围内 |
| CSRF Token 生成/校验 | 真实调用 | 业务逻辑 |
| 时间（锁定到期、Token 过期） | `freezegun` 冻结时间 | 确定性测试需要时间冻结 |

**测试数据隔离**

- **Fixture 作用域**: 每个测试使用独立的内存 SQLite 数据库会话，通过 `@pytest.fixture(scope="function")` 保证
- **数据工厂**: 自定义 builder 模式创建测试用户（用户名、密码、邮箱组合）
- **事务回滚**: 每个测试在独立事务中执行，测试完成后自动回滚

#### 前端集成测试

**目标**：验证登录页、注册页组件的表单校验、交互状态、API 调用链和错误展示

| 集成点 | 测试文件 | 验证范围 | 对应 TC |
|--------|----------|----------|---------|
| 登录面板组件 | `leecloud_platform_tests/integration/frontend/components/LoginPanel.test.tsx` | 表单展示、空校验、正确/错误凭据登录、"记住我"、加载状态 | TC-010~TC-015, TC-016~TC-019 |
| 注册面板组件 | `leecloud_platform_tests/integration/frontend/components/RegisterPanel.test.tsx` | 表单展示、各项校验、注册成功、CSRF | TC-001~TC-009, TC-API-001 |
| 退出登录交互 | `leecloud_platform_tests/integration/frontend/components/UserMenu.test.tsx` | 退出登出交互、Cookie 清除、重定向 | TC-020, TC-021 |
| Auth Hook | `leecloud_platform_tests/integration/frontend/hooks/useAuth.test.tsx` | 登录/登出状态流转、Token 管理 | TC-012, TC-020 |
| API Service | `leecloud_platform_tests/integration/frontend/services/api.test.ts` | Axios 请求构造、响应解析、错误处理 | TC-022~TC-030 前端请求侧 |

**前端 Mock 策略**

| 依赖类型 | 处理方式 | 理由 |
|----------|----------|------|
| 后端 API 请求 | MSW handlers（`mocks/handlers.ts`） | 网络层拦截，与开发环境共享 handler 定义 |
| Cookie 操作 | `js-cookie` mock 或真实操作（JSDOM 支持） | 验证 Cookie 写入/清除 |
| 路由跳转 | `react-router` MemoryRouter | 测试内路由隔离 |
| Token 签发 | 使用 MSW 返回固定 JWT | 签发逻辑不涉及前端 |

**定位规范**

| data-testid | 页面/组件元素 | 来源 |
|-------------|-------------|------|
| `username-input` | 登录/注册页用户名输入框 | `testids/inventory.md` |
| `password-input` | 登录/注册页密码输入框 | `testids/inventory.md` |
| `confirm-password-input` | 注册页确认密码输入框 | `testids/inventory.md` |
| `email-input` | 注册页邮箱输入框 | `testids/inventory.md` |
| `login-button` | 登录页"登录"按钮 | `testids/inventory.md` |
| `register-button` | 注册页"注册"按钮 | `testids/inventory.md` |
| `remember-me-checkbox` | 登录页"记住我"复选框 | `testids/inventory.md` |
| `login-error-generic` | 登录页通用错误提示 | `testids/inventory.md` |
| `register-error-username-duplicate` | 注册页重复用户名错误 | `testids/inventory.md` |
| `register-error-password-mismatch` | 注册页密码不一致错误 | `testids/inventory.md` |
| `login-form-loading` | 登录页加载状态指示器 | `testids/inventory.md` |
| `register-form-loading` | 注册页加载状态指示器 | `testids/inventory.md` |
| `register-link` | 登录页注册链接 | `testids/inventory.md` |
| `login-link` | 注册页登录链接 | `testids/inventory.md` |
| `user-avatar-button` | 仪表盘用户头像按钮 | `testids/inventory.md` |
| `user-menu` | 仪表盘用户菜单 | `testids/inventory.md` |
| `logout-button` | 仪表盘退出登录按钮 | `testids/inventory.md` |
| `login-success-flash` | 登录页成功提示弹窗 | `testids/inventory.md` |
| `username-error` | 用户名错误提示 | `testids/inventory.md` |
| `password-error` | 密码错误提示 | `testids/inventory.md` |
| `confirm-password-error` | 确认密码错误提示 | `testids/inventory.md` |
| `email-error` | 邮箱错误提示 | `testids/inventory.md` |

### 端到端测试

**目标**：验证完整的用户认证生命周期——从注册到登录到退出的端到端流程

| 场景 | 测试文件 | 路径 | 对应 TC |
|------|----------|------|---------|
| 新用户注册并进入控制台 | `leecloud_platform_tests/e2e/auth-flow.spec.ts` | 访问 /auth/register → 填写表单 → 注册成功 → 重定向到 /console | TC-001, TC-002, TC-007 |
| 已有用户登录 | `leecloud_platform_tests/e2e/auth-flow.spec.ts` | 访问 /auth/login → 输入正确凭据 → 重定向到 /console → 验证 Cookie | TC-010, TC-012 |
| 登录失败处理 | `leecloud_platform_tests/e2e/auth-flow.spec.ts` | 输入错误凭据 → 显示错误 → 密码框清空 → 用户名框保留 | TC-016, TC-017 |
| 失败锁定流程 | `leecloud_platform_tests/e2e/auth-flow.spec.ts` | 连续5次失败 → 第6次被锁定提示 | TC-018 |
| 退出登录 | `leecloud_platform_tests/e2e/auth-flow.spec.ts` | 控制台 → 点击退出 → 重定向登录页 → 提示退出成功 | TC-020, TC-021 |
| "记住我"持久化 | `leecloud_platform_tests/e2e/auth-flow.spec.ts` | 勾选记住我登录 → 关闭浏览器 → 重新打开 → 自动登录 | TC-013 |
| 未认证重定向 | `leecloud_platform_tests/e2e/auth-flow.spec.ts` | 直接访问 /console → 重定向 /auth/login → 登录后返回 | TC-015, TC-009 |
| 已认证用户访问登录/注册页 | `leecloud_platform_tests/e2e/auth-flow.spec.ts` | 持有 Cookie 访问 /auth/login 或 /auth/register → 重定向到 /console | TC-009, TC-015 |
| 密码强度边界 | `leecloud_platform_tests/e2e/auth-flow.spec.ts` | 注册时尝试弱密码/超长密码 → 前端和后端均拒绝 | TC-005, EC-004 |
| 重复用户名注册 | `leecloud_platform_tests/e2e/auth-flow.spec.ts` | 使用已存在用户名注册 → 后端拒绝 → 显示错误 | TC-003 |

#### Playwright 策略

- **页面交互**: 优先使用 `data-testid` 定位元素（`getByTestId()`），其次 `getByRole()` / `getByLabelText()`
- **状态验证**: 验证 URL 变化、页面文本内容、Cookie 状态（`context.cookies()`）、Network 请求响应
- **等待策略**: 使用 Playwright 自动等待（auto-wait），避免 `page.waitForTimeout()` 硬编码 sleep
- **截图/录屏**: 失败时自动截图；不启用全程录屏（节省存储）
- **storageState**: 登录态通过 `storageState` 复用，避免重复执行登录流程
- **视觉回归**: 不启用——v1 聚焦功能验证

#### 端到端测试范围约束

- 端到端测试 **不复测** 集成测试已验证的接口契约和边界条件（如密码强度精确字符数校验、API 响应 JSON 结构等）
- 端到端测试仅覆盖「用户操作 → 系统响应 → 页面状态变更」的完整路径
- 共 10 条 E2E 用例，均对应 spec.md 中的 P1 用户故事或关键验收场景

## 测试基础设施

### Fixture 设计

**后端 conftest.py**

```python
# leecloud_platform_tests/integration/backend/conftest.py

@pytest.fixture
async def app():
    """启动 Node.js 生产子进程服务（Next.js + Prisma），用于 httpx 测试"""
    ...

@pytest.fixture
async def client(app):
    """httpx AsyncClient，自动跟随重定向，指向子进程服务端口"""
    ...

@pytest.fixture
async def db_session(app):
    """每个测试独立的 Prisma 事务会话，测试后回滚"""
    # 通过 Prisma Client 操作真实数据库（内存 SQLite 或测试用 PostgreSQL）
    ...

@pytest.fixture
def test_user(db_session):
    """标准测试用户（用户名、密码、邮箱），使用真实 BCrypt 哈希密码
        
    User 模型见 data-model.md
    """
    ...

@pytest.fixture
def admin_user(db_session):
    """管理员用户（role=ADMIN）"""
    ...

@pytest.fixture
async def authenticated_http_client(client, test_user):
    """已登录状态的 httpx AsyncClient
    
    调用 POST /api/v1/auth/login 获取 accessToken，
    后续请求通过 Authorization: Bearer <token> 附加
    """
    ...

@pytest.fixture
def mock_in_memory_stores(mocker):
    """Mock 内存存储（LockoutEntry/RateLimitEntry/RefreshTokenEntry/BlacklistEntry/AuditLogEntry）
    
    生产后端使用内存存储而非 Redis，但集成测试聚焦路由→Service→DB 契约层，
    内存状态可通过 mock 控制
    """
    ...

@pytest.fixture
def frozen_time(freezer):
    """freezegun 时间冻结，用于测试锁定到期和 Cookie 过期"""
    ...
```

**前端 conftest/setup**

```typescript
// leecloud_platform_tests/integration/frontend/test-utils.tsx

// 自定义 render 函数，包裹 MemoryRouter + ConfigProvider
// 提供 ms setup 和 renderWithAuth 辅助函数

// leecloud_platform_tests/integration/frontend/mocks/handlers.ts

// MSW handlers by module: auth / user / instance...
// handlers: login, register, refreshToken, logout...

// leecloud_platform_tests/integration/frontend/setup.ts

// Vitest global setup: MSW server init, Testing Library globals...
```

**E2E fixtures**

```typescript
// leecloud_platform_tests/e2e/pages/login.page.ts

// Page Object: LoginPage
// Methods: navigate(), fillUsername(), fillPassword(), clickLogin(), getErrorMessage(), ...

// leecloud_platform_tests/e2e/pages/register.page.ts

// Page Object: RegisterPage
// Methods: navigate(), fillUsername(), fillPassword(), fillConfirmPassword(), fillEmail(), clickRegister(), ...

// leecloud_platform_tests/e2e/pages/console.page.ts

// Page Object: ConsolePage
// Methods: navigate(), getUserMenu(), clickLogout(), ...
```

### 并行执行策略

- 后端集成测试使用 pytest-xdist 并行执行（`-n auto`），每个 worker 独立内存数据库
- 前端集成测试（Vitest）串行执行（浏览器上下文隔离）
- E2E 测试串行执行（避免浏览器实例冲突）

## 项目结构

### 文档结构（本特性）

```text
specs/001-register-login/
├── spec.md              # 测试规格（由 /speckit-test.specify 命令输出）
├── plan.md              # 本文件（由 /speckit-test.plan 命令输出）
├── research.md          # 阶段 0 输出（技术调研）
├── checklists/
│   └── requirements.md  # 规格质量检查清单
└── tasks.md             # 测试执行任务分解（由 /speckit-test.tasks 命令生成）
```

### 测试工件结构（仓库根目录）

```text
leecloud_platform_tests/
├── test-cases/                              # 手工/文本测试用例
│   └── 001-register-login/                  # 特性 001：注册登录
│       ├── TC-001-register-page-ui.md
│       ├── TC-002-register-empty-form.md
│       ├── TC-003-register-duplicate-username.md
│       ├── TC-004-register-password-mismatch.md
│       ├── TC-005-register-password-strength.md
│       ├── TC-006-register-email-format.md
│       ├── TC-007-register-success.md
│       ├── TC-008-register-back-to-login.md
│       ├── TC-009-authenticated-redirect-register.md
│       ├── TC-010-login-page-ui.md
│       ├── TC-011-login-empty-form.md
│       ├── TC-012-login-success.md
│       ├── TC-013-login-remember-me.md
│       ├── TC-014-login-cookie-expiry.md
│       ├── TC-015-authenticated-redirect-login.md
│       ├── TC-016-login-nonexistent-user.md
│       ├── TC-017-login-wrong-password.md
│       ├── TC-018-login-account-locked.md
│       ├── TC-019-login-lock-expired.md
│       ├── TC-020-logout-success.md
│       ├── TC-021-logout-back-protection.md
│       ├── TC-API-001-register-csrf.md
│       ├── TC-022-api-login-success.md
│       ├── TC-023-api-login-invalid.md
│       ├── TC-024-api-login-locked.md
│       ├── TC-025-api-login-rate-limit.md
│       ├── TC-026-api-token-refresh.md
│       ├── TC-027-api-refresh-expired.md
│       ├── TC-028-api-logout.md
│       ├── TC-029-api-no-credential.md
│       ├── TC-030-api-response-format.md
│       ├── EC-001-cookie-expired.md
│       ├── EC-002-csrf-mismatch.md
│       ├── EC-003-xss-injection.md
│       ├── EC-004-password-strength-boundary.md
│       ├── EC-005-email-format-boundary.md
│       └── EC-006-double-submit.md
│
├── integration/                          # 按技术层分组
│   ├── backend/                          # 后端集成测试
│   │   ├── conftest.py
│   │   ├── test_api/
│   │   │   ├── __init__.py
│   │   │   └── test_auth.py              # 认证路由契约：login/refresh/logout/register
│   │   ├── test_services/
│   │   │   ├── __init__.py
│   │   │   └── test_user_service.py      # 用户 Service：锁定策略、用户名唯一性
│   │   └── test_schemas/
│   │       ├── __init__.py
│   │       └── test_user_schemas.py      # Schema 校验：密码强度、邮箱格式
│   └── frontend/                         # 前端集成测试
│       ├── setup.ts
│       ├── test-utils.tsx
│       ├── mocks/
│       │   ├── handlers.ts
│       │   ├── server.ts
│       │   └── browser.ts
│       ├── components/
│       │   ├── LoginPanel.test.tsx
│       │   ├── RegisterPanel.test.tsx
│       │   └── UserMenu.test.tsx
│       ├── hooks/
│       │   └── useAuth.test.tsx
│       └── services/
│           └── api.test.ts
│
├── e2e/                                  # Playwright E2E（扁平结构）
│   ├── auth-flow.spec.ts                 # 认证端到端核心场景（10 条）
│   └── pages/
│       ├── login.page.ts
│       ├── register.page.ts
│       └── console.page.ts
│
├── pytest.ini
├── vitest.config.ts
└── playwright.config.ts
```

## 测试数据准备

| 数据类型 | 来源 | 刷新频率 | 清理策略 |
|----------|------|----------|----------|
| 测试用户数据（用户名/密码/邮箱组合） | 自定义 builder 模式，硬编码测试账号 | 每次测试运行前自动创建 | 事务回滚自动清理（后端）；MSW handler 自动清除（前端） |
| 已存在用户（`existinguser`） | builder 预创建，用于重复用户名和错误凭据测试 | 测试套运行前预创建 | 测试结束后由 Fixture teardown 自动删除 |
| 锁定状态下用户 | builder 创建 + 手动设置失败计数 | 按需创建 | 事务回滚 |
| JWT Token（后端集成测试） | 真实签发，使用固定 secret | 每次测试运行时重新签发 | Token 随请求生命周期自动过期 |
| CSRF Token | 真实生成 | 每次表单加载 | 单次请求生命周期 |
| MSW Mock 响应数据 | `mocks/handlers.ts` 硬编码 JSON | 测试文件加载时初始化 | 测试结束后 MSW server 自动重置 |
| E2E 登录态 storageState | 预先执行登录流程生成 | E2E 测试套运行前生成一次 | E2E 测试结束后清除 |

## 测试可追溯性

### FR → Test 映射

| Spec 中的 FR | 测试层级 | 测试文件 | 对应 TC |
|--------------|----------|----------|---------|
| FR-001 | 前端集成 | `LoginPanel.test.tsx` | TC-010 |
| FR-002 | 后端集成 | `test_auth.py` | TC-012 |
| FR-003 | 后端集成 + E2E | `test_auth.py` + `auth-flow.spec.ts` | TC-012 |
| FR-004 | 前端集成 | `LoginPanel.test.tsx` | TC-011 |
| FR-005 | 前端集成 + 后端集成 + E2E | `LoginPanel.test.tsx` + `test_auth.py` + `auth-flow.spec.ts` | TC-016, TC-017 |
| FR-006 | 后端集成 | `test_user_service.py` | TC-018, TC-024 |
| FR-007 | 前端集成 + E2E | `UserMenu.test.tsx` + `auth-flow.spec.ts` | TC-020 |
| FR-008 | 后端集成 | `test_auth.py` | TC-013, TC-014 |
| FR-009 | 后端集成 + E2E | `test_auth.py` + `auth-flow.spec.ts` | TC-009, TC-015, EC-001 |
| FR-010 | 后端集成 + 前端集成 | `test_auth.py` + `RegisterPanel.test.tsx` | TC-API-001 |
| FR-011 | 后端集成 | `test_auth.py` | TC-025 |
| FR-012 | 后端集成 + E2E | `test_auth.py` + `auth-flow.spec.ts` | TC-015, TC-009 |
| FR-013 | 后端集成 | `test_auth.py` | （隐式覆盖，日志验证作为附加断言） |
| FR-014 | 前端集成 | `RegisterPanel.test.tsx` | TC-001 |
| FR-015 | 后端集成 + E2E | `test_auth.py` + `auth-flow.spec.ts` | TC-003 |
| FR-016 | 前端集成 + 后端集成 + Schema 集成 | `RegisterPanel.test.tsx` + `test_auth.py` + `test_user_schemas.py` | TC-005, EC-004 |
| FR-017 | 前端集成 | `RegisterPanel.test.tsx` | TC-004 |
| FR-018 | 前端集成 + Schema 集成 | `RegisterPanel.test.tsx` + `test_user_schemas.py` | TC-006, EC-005 |
| FR-019 | 后端集成 + E2E | `test_auth.py` + `auth-flow.spec.ts` | TC-007 |
| FR-020 | 前端集成 + 后端集成 | `RegisterPanel.test.tsx` + `test_auth.py` | TC-API-001 |
| FR-021 | 后端集成 + E2E | `test_auth.py` + `auth-flow.spec.ts` | TC-009 |
| FR-022 | 后端集成 | `test_auth.py` | TC-022 |
| FR-023 | 后端集成 | `test_auth.py` | TC-023 |
| FR-024 | 后端集成 | `test_auth.py` | TC-024 |
| FR-025 | 后端集成 | `test_auth.py` | TC-025 |
| FR-026 | 后端集成 | `test_auth.py` | TC-026 |
| FR-027 | 后端集成 | `test_auth.py` | TC-027 |
| FR-028 | 后端集成 | `test_auth.py` | TC-028 |
| FR-029 | 后端集成 | `test_auth.py` | TC-029 |
| FR-030 | 后端集成 | `test_auth.py` | TC-030 |

### 用户故事 → Test 映射

| 用户故事 | 优先级 | 对应测试 | 独立验证方式 |
|----------|--------|----------|--------------|
| 1 - 注册新账户 | P1 | TC-001~TC-009 + TC-API-001，覆盖前端 `RegisterPanel.test.tsx` + 后端 `test_auth.py` + E2E `auth-flow.spec.ts` | 新用户名+密码+邮箱提交 → 账户创建验证 + Cookie 签发验证 + /console 重定向验证 |
| 2 - 输入凭据完成登录 | P1 | TC-010~TC-015，覆盖前端 `LoginPanel.test.tsx` + 后端 `test_auth.py` + E2E `auth-flow.spec.ts` | 正确凭据提交 → 登录成功验证 + Cookie 签发验证 + "记住我"持久化验证 |
| 3 - 处理登录失败 | P1 | TC-016~TC-019，覆盖前端 `LoginPanel.test.tsx` + 后端 `test_user_service.py` + E2E `auth-flow.spec.ts` | 错误凭据提交 → 通用错误提示验证 + 用户名保留/密码清空验证 + 锁定流程验证 |
| 4 - 退出登录 | P1 | TC-020~TC-021，覆盖前端 `UserMenu.test.tsx` + E2E `auth-flow.spec.ts` | 已登录状态执行退出 → Cookie 清除验证 + 重定向验证 + 后退防护验证 |
| 5 - 通过 API 完成登录与登出 | P1 | TC-022~TC-030，覆盖后端 `test_auth.py` | API 调用 → 响应契约验证 + Token 生命周期验证 + 速率限制验证 |

## 测试风险与缓解

| 风险 | 影响 | 缓解措施 |
|------|------|----------|
| 异步操作时序不确定性（如 CSRF Token 生成、Cookie 设置） | 测试结果不稳定 | 使用 `await` 和 Playwright auto-wait，后端使用确定性 async/await 流程 |
| 内存存储 Mock 与实际行为差异（LockoutEntry/RateLimitEntry）| 集成测试通过但实际内存存储行为不同 | Mock 行为严格对齐 `data-model.md` 定义的生命周期 |
| 时间冻结（freezegun）与实际时间流逝差异 | 锁定到期和 Cookie 过期测试不准确 | freezegun 冻结精确时间点，使用 tick() 模拟时间推进，与真实时间行为对齐 |
| MSW handler 与实际后端 API 响应不一致 | 前端集成测试通过但实际后端行为不同 | MSW handlers 从后端实际响应结构派生；计划阶段定义统一 response schema |
| 数据库状态跨测试污染 | 测试间相互影响导致结果不稳定 | 每个测试独立事务 + 回滚；pytest fixture `scope="function"` 保证隔离 |
| 无实际源码导致测试框架和路径假设错误 | 测试无法执行 | 当前为绿色项目，计划阶段定义假设性结构；tasks 阶段与实际代码对齐时修正 |

## 复杂度追踪

> **仅在宪章门禁存在需要证明的违反项时填写**

| 违反项 | 为什么需要 | 拒绝更简单方案的理由 |
|--------|-----------|---------------------|
| 无 | 本计划无宪章违反项 | — |
