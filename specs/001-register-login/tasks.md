---
description: "测试任务清单：注册登录"
---

# 测试任务: 注册登录 (register-login)

**输入**：来自 `/specs/001-register-login/` 的设计文档  
**前置条件**：`plan.md`（必需）、`spec.md`（必需，用于测试场景）、`data-model.md`（必需）、`contracts/`（必需）

**组织**：测试分为四个阶段：阶段 1：测试用例编写 → 阶段 2：测试自动化代码编写 → 阶段 3：测试执行。阶段间**严格串行**，但阶段 1、2、3**内部任务可并行** `[P]`。

## 格式: `[ID] [P?] [LABEL] Description`

- **[P]**: 可并行执行（不同文件、无依赖关系，阶段内部可同时执行）
- **[LABEL]**: 阶段标签前缀
  - `[CASE-SC-01]`, `[CASE-SC-02]` — 阶段 1 测试用例编写（按场景）
  - `[AUTO-SC-01]`, `[AUTO-SC-02]` — 阶段 2 测试自动化代码编写（按场景）
  - `[EVT-SC-01]`, `[EVT-SC-02]` — 阶段 3 测试执行（按场景）
- 描述中必须包含准确的文件路径

## 场景映射

| 场景编号 | 场景名称 | spec TC 覆盖 | 优先级 |
|----------|----------|--------------|--------|
| SC-01 | 注册新账户 | TC-001~TC-009, TC-API-001 | P1 |
| SC-02 | 输入凭据完成登录 | TC-010~TC-015 | P1 |
| SC-03 | 处理登录失败 | TC-016~TC-019 | P1 |
| SC-04 | 退出登录 | TC-020~TC-021 | P1 |
| SC-05 | 通过 API 完成登录与登出 | TC-022~TC-030 | P1 |
| SC-06 | 边缘情况与异常处理 | EC-001~EC-006 | P2 |

## 依赖图

```
阶段 1: [P] CASE-SC-01 ─┐
       [P] CASE-SC-02 ─┤
       [P] CASE-SC-03 ─┤
       [P] CASE-SC-04 ─┤  → 全部完成
       [P] CASE-SC-05 ─┤
       [P] CASE-SC-06 ─┘
                        ↓
阶段 2: [P] AUTO-SC-01 ─┐
       [P] AUTO-SC-02 ─┤
       [P] AUTO-SC-03 ─┤
       [P] AUTO-SC-04 ─┤  → 全部完成
       [P] AUTO-SC-05 ─┤
       [P] AUTO-SC-06 ─┘
                        ↓
阶段 3: [P] EVT-SC-01 ─┐
       [P] EVT-SC-02 ─┤
       [P] EVT-SC-03 ─┤
       [P] EVT-SC-04 ─┤  → 全部完成
       [P] EVT-SC-05 ─┤
       [P] EVT-SC-06 ─┘
```

---

## 阶段 1: 测试用例编写（内部可并行 `[P]`）

**说明**：不同场景的测试用例编写可并行执行，但需等待本阶段全部完成后，阶段 2 才能开始

### 阶段 1.1: SC-01 注册新账户 用例编写

**目标**：编写注册流程完整的手工测试步骤，覆盖页面展示、表单校验、注册成功、自动登录和重定向

- [X] T001 [P] [CASE-SC-01] 在 `leecloud_platform_tests/test-cases/001-register-login/case-sc01-register.md` 中编写 TC-001(页面UI)、TC-002(空表单)、TC-003(重复用户名)、TC-004(密码不一致)、TC-005(密码强度)、TC-006(邮箱格式)、TC-007(注册成功)、TC-008(返回登录链接)、TC-009(已认证重定向)、TC-API-001(CSRF) 的手工测试步骤，包含前置条件、操作步骤、预期结果，依据 `specs/001-register-login/spec.md#TC-001`~`TC-API-001`
- [X] T002 [P] [CASE-SC-01] 在 `leecloud_platform_tests/test-cases/001-register-login/case-sc01-register.md` 中标注每条用例的优先级(P1/P2)、追溯来源(TC编号)、负向用例关联(`Related:` 字段)，依据宪章第二条双向可追溯要求

### 阶段 1.2: SC-02 输入凭据完成登录 用例编写

**目标**：编写登录流程完整的手工测试步骤，覆盖页面展示、空表单拦截、登录成功、"记住我"持久化

- [X] T003 [P] [CASE-SC-02] 在 `leecloud_platform_tests/test-cases/001-register-login/case-sc02-login.md` 中编写 TC-010(页面UI)、TC-011(空表单拦截)、TC-012(正确凭据登录)、TC-013("记住我"持久化)、TC-014(Cookie有效期)、TC-015(已认证重定向) 的手工测试步骤，包含前置条件、操作步骤、预期结果，依据 `specs/001-register-login/spec.md#TC-010`~`TC-015`
- [X] T004 [P] [CASE-SC-02] 在 `leecloud_platform_tests/test-cases/001-register-login/case-sc02-login.md` 中标注每条用例的优先级(P1/P2)、追溯来源、负向用例关联，TC-012 正面对应 TC-016/TC-017 负向

### 阶段 1.3: SC-03 处理登录失败 用例编写

**目标**：编写登录失败处理的手工测试步骤，覆盖错误凭据提示、安全防枚举、账号锁定与自动解锁

- [X] T005 [P] [CASE-SC-03] 在 `leecloud_platform_tests/test-cases/001-register-login/case-sc03-login-failure.md` 中编写 TC-016(不存在用户名)、TC-017(存在用户名但错误密码)、TC-018(连续5次失败锁定)、TC-019(锁定到期解锁) 的手工测试步骤，包含前置条件、操作步骤、预期结果，依据 `specs/001-register-login/spec.md#TC-016`~`TC-019`
- [X] T006 [P] [CASE-SC-03] 在 `leecloud_platform_tests/test-cases/001-register-login/case-sc03-login-failure.md` 中标注每条用例优先级、追溯来源、负向关联，TC-016 和 TC-017 共同验证"不区分错误类型"的安全要求

### 阶段 1.4: SC-04 退出登录 用例编写

**目标**：编写退出登录手工测试步骤，覆盖正常退出、Cookie清除、重定向、浏览器后退防护

- [X] T007 [P] [CASE-SC-04] 在 `leecloud_platform_tests/test-cases/001-register-login/case-sc04-logout.md` 中编写 TC-020(正常退出)、TC-021(后退防护) 的手工测试步骤，包含前置条件、操作步骤、预期结果，依据 `specs/001-register-login/spec.md#TC-020`~`TC-021`
- [X] T008 [P] [CASE-SC-04] 在 `leecloud_platform_tests/test-cases/001-register-login/case-sc04-logout.md` 中标注优先级和追溯来源

### 阶段 1.5: SC-05 通过 API 完成登录与登出 用例编写

**目标**：编写 API 认证流程手工测试步骤，覆盖登录、刷新、登出、认证鉴权、速率限制、统一响应格式

- [X] T009 [P] [CASE-SC-05] 在 `leecloud_platform_tests/test-cases/001-register-login/case-sc05-api.md` 中编写 TC-022(API登录成功)、TC-023(API登录失败)、TC-024(API登录锁定)、TC-025(API IP限速)、TC-026(Token刷新)、TC-027(过期刷新失败)、TC-028(API登出)、TC-029(无凭据访问)、TC-030(统一JSON格式) 的手工测试步骤，包含前置条件、操作步骤、预期结果，依据 `specs/001-register-login/spec.md#TC-022`~`TC-030` 和 `contracts/api-auth-login.md`、`contracts/api-auth-refresh.md`、`contracts/api-auth-logout.md`
- [X] T010 [P] [CASE-SC-05] 在 `leecloud_platform_tests/test-cases/001-register-login/case-sc05-api.md` 中标注 API 请求/响应结构（对齐 `contracts/` 中定义的 JSON schema），标注优先级和追溯来源

### 阶段 1.6: SC-06 边缘情况与异常处理 用例编写

**目标**：编写边缘场景手工测试步骤，覆盖Cookie过期、CSRF不匹配、XSS注入、密码强度边界、邮箱格式边界、重复提交

- [X] T011 [P] [CASE-SC-06] 在 `leecloud_platform_tests/test-cases/001-register-login/case-sc06-edge-cases.md` 中编写 EC-001(Cookie过期)、EC-002(CSRF不匹配)、EC-003(XSS注入)、EC-004(密码强度边界)、EC-005(邮箱格式边界)、EC-006(重复提交) 的手工测试步骤，包含前置条件、操作步骤、预期结果，依据 `specs/001-register-login/spec.md#EC-001`~`EC-006`
- [X] T012 [P] [CASE-SC-06] 在 `leecloud_platform_tests/test-cases/001-register-login/case-sc06-edge-cases.md` 中标注严重程度(高/中/低)、追溯来源，EC-001/EC-002/EC-003 为高严重度

**检查点**：所有 6 个场景的测试用例编写完成——阶段 2 测试自动化代码编写可以开始

---

## 阶段 2: 测试自动化代码编写（内部可并行 `[P]`）

**说明**：不同场景的自动化代码编写可并行执行，但需等待阶段 1 全部完成后才能开始，且本阶段全部完成后阶段 3 才能开始

### 阶段 2.0: 测试基础设施搭建

**目标**：搭建 `leecloud_platform_tests/` 目录结构和共享 fixture，为后续自动化代码编写提供基础设施

- [X] T013 [ENV] 创建 `leecloud_platform_tests/` 目录结构，包含 `test-cases/001-register-login/`、`integration/backend/{test_api,test_services,test_schemas}/`、`integration/frontend/{components,hooks,services,mocks}/`、`e2e/pages/`，以及 `pytest.ini`、`vitest.config.ts`、`playwright.config.ts` 初始文件，目录结构依据宪章第三条
- [X] T014 [ENV] 在 `leecloud_platform_tests/integration/backend/conftest.py` 中编写后端共享 fixture：`app`（Node.js 子进程服务）、`client`（httpx AsyncClient）、`db_session`（Prisma 独立事务会话）、`test_user` builder（标准测试用户，使用真实 BCrypt）、`admin_user`（管理员用户）、`authenticated_http_client`（已登录态客户端）、`mock_in_memory_stores`（Mock LockoutEntry/RateLimitEntry/RefreshTokenEntry/BlacklistEntry/AuditLogEntry，对齐 `specs/001-register-login/data-model.md`）、`frozen_time`（freezegun 时间冻结），依据 `plan.md` 的 Fixture 设计章节
- [X] T015 [ENV] 在 `leecloud_platform_tests/integration/frontend/` 中编写前端共享基础设施：`setup.ts`（Vitest 全局 setup + MSW server init）、`test-utils.tsx`（自定义 render 包裹 MemoryRouter + ConfigProvider）、`mocks/server.ts`（MSW Node setup）、`mocks/browser.ts`（MSW browser setup），依据宪章第四条前端技术栈约束
- [X] T016 [ENV] 在 `leecloud_platform_tests/integration/frontend/mocks/handlers.ts` 中定义 MSW handlers：按模块分组（auth），包含 login（POST /api/v1/auth/login → 200/401/423/429）、register、refreshToken（POST /api/v1/auth/refresh → 200/401）、logout（POST /api/v1/auth/logout → 200），响应结构与 `contracts/*.md` 中的 JSON schema 一致
- [X] T017 [ENV] 在 `leecloud_platform_tests/e2e/` 中编写 Playwright 配置和 Page Objects：`pages/login.page.ts`（依据 `specs/001-register-login/testids/inventory.md` 中登录页 data-testid：`username-input`、`password-input`、`remember-me-checkbox`、`login-button`、`login-error-generic`、`login-form-loading`、`register-link`、`login-success-flash`）、`pages/register.page.ts`（依据 inventory.md 中注册页 data-testid：`username-input`、`email-input`、`password-input`、`confirm-password-input`、`register-button`、`register-form-loading`、`register-error-username-duplicate`、`register-error-password-mismatch`、`login-link`）、`pages/console.page.ts`（依据 inventory.md 中 `user-avatar-button`、`logout-button`、`dashboard-sidebar`、`dashboard-content`），依据宪章第五条 data-testid 定位强制规范

### 阶段 2.1: SC-01 注册新账户 自动化代码编写

**目标**：将 SC-01 手工用例编码为前端集成测试 + 后端 API 契约测试 + CSRF 校验测试

- [X] T018 [P] [AUTO-SC-01] 在 `leecloud_platform_tests/integration/frontend/components/RegisterPanel.test.tsx` 中编写前端注册面板集成测试，覆盖 TC-001(页面UI)、TC-002(空表单拦截)、TC-003(重复用户名)、TC-004(密码不一致)、TC-005(密码强度)、TC-006(邮箱格式)、TC-008(返回登录链接)，使用 `@testing-library/react` + `@testing-library/user-event` 进行用户交互模拟，MSW mock API 响应，`data-testid` 定位元素（`username-input`、`email-input`、`password-input`、`confirm-password-input`、`register-button`、`register-error-*`），依据宪章第五条
- [X] T019 [P] [AUTO-SC-01] 在 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中编写注册后端 API 契约测试（注册 CSRF 校验 TC-API-001、用户名唯一性 TC-003、密码强度 TC-005），使用 `pytest` + `httpx` + `pytest-mock`，依据 `contracts/api-auth-login.md` 和 `contracts/web-auth-csrf.md`

### 阶段 2.2: SC-02 输入凭据完成登录 自动化代码编写

**目标**：将 SC-02 手工用例编码为前端集成测试 + 后端 API 契约测试 + E2E 测试

- [X] T020 [P] [AUTO-SC-02] 在 `leecloud_platform_tests/integration/frontend/components/LoginPanel.test.tsx` 中编写前端登录面板集成测试，覆盖 TC-010(页面UI)、TC-011(空表单拦截)、TC-012(正确凭据登录)、TC-013("记住我")、TC-014(Cookie有效期)、TC-015(已认证重定向)，使用 RTL + user-event，MSW mock login 响应，`data-testid` 定位（`username-input`、`password-input`、`remember-me-checkbox`、`login-button`、`login-error-generic`、`login-form-loading`），依据宪章第五条
- [X] T021 [P] [AUTO-SC-02] 在 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中编写登录后端 API 契约测试（正确凭据返回200+Token TC-012、"记住我"对应 Cookie 30天有效期 TC-013/TC-014、已认证重定向 TC-015），使用 pytest + httpx

### 阶段 2.3: SC-03 处理登录失败 自动化代码编写

**目标**：将 SC-03 手工用例编码为前端集成测试 + 后端 Service 层测试 + E2E 测试

- [X] T022 [P] [AUTO-SC-03] 在 `leecloud_platform_tests/integration/frontend/components/LoginPanel.test.tsx` 中编写登录失败前端集成测试，覆盖 TC-016(不存在用户名)、TC-017(存在用户名错误密码)、TC-018(连续5次失败锁定)，验证通用错误提示"用户名或密码错误"（不区分错误类型）、用户名框保留、密码框清空
- [X] T023 [P] [AUTO-SC-03] 在 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中编写后端登录失败契约测试（不存在用户名401 TC-016、存在用户名错误密码401 TC-017），验证响应消息完全一致
- [~] T024 [P] [AUTO-SC-03] 在 `leecloud_platform_tests/integration/backend/test_services/test_user_service.py` 中编写用户 Service 层集成测试，覆盖 TC-018(5次失败锁定15分钟)、TC-019(锁定到期解锁)，使用 `mock_in_memory_stores` fixture 控制 LockoutEntry，使用 `freezegun` 测试时间推进后的自动解锁

### 阶段 2.4: SC-04 退出登录 自动化代码编写

**目标**：将 SC-04 手工用例编码为前端集成测试 + E2E 测试

- [X] T025 [P] [AUTO-SC-04] 在 `leecloud_platform_tests/integration/frontend/components/UserMenu.test.tsx` 中编写用户菜单退出登录集成测试，覆盖 TC-020(正常退出：Cookie清除、重定向到 `/auth/login`、显示成功提示)、TC-021(后退防护)，MSW mock logout API，`data-testid` 定位（`user-avatar-button`、`user-menu`、`logout-button`），依据宪章第五条
- [X] T026 [P] [AUTO-SC-04] 在 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中编写后端登出契约测试（已登录状态调用 logout → 200，后续请求被拒绝），依据 `contracts/api-auth-logout.md`

### 阶段 2.5: SC-05 通过 API 完成登录与登出 自动化代码编写

**目标**：将 SC-05 手工用例完整编码为后端 API 集成测试

- [X] T027 [P] [AUTO-SC-05] 在 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中编写 API 登录集成测试，覆盖 TC-022（成功→200+accessToken+refreshToken+user，不设置 HttpOnly Cookie）、TC-023（错误凭据→401+通用提示）、TC-024（5次失败锁定→423）、TC-025（IP限速10次/分钟→429），请求/响应结构严格对齐 `contracts/api-auth-login.md`
- [X] T028 [P] [AUTO-SC-05] 在 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中编写 API Token 刷新集成测试，覆盖 TC-026（有效 refresh_token→返回新Token+新refresh_token+原token失效）、TC-027（过期 refresh_token→401），请求/响应结构严格对齐 `contracts/api-auth-refresh.md`，使用 `mock_in_memory_stores` 控制 RefreshTokenEntry
- [X] T029 [P] [AUTO-SC-05] 在 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中编写 API 登出集成测试，覆盖 TC-028（有效Token → 加入黑名单，后续请求被拒绝）、TC-029（无凭据 → 401），请求/响应结构严格对齐 `contracts/api-auth-logout.md`
- [X] T030 [P] [AUTO-SC-05] 在 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中编写 API 统一 JSON 响应格式验证 TC-030，在所有 API 响应中验证 `success`(boolean)、`data`(object/null)、`error`(object with `code`+`message`/null) 顶层结构

### 阶段 2.6: SC-06 边缘情况与异常处理 自动化代码编写

**目标**：将 SC-06 边缘场景编码为后端 + 前端 + Schema 层测试

- [X] T031 [P] [AUTO-SC-06] 在 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中编写 Cookie 过期后访问受保护页面重定向测试 EC-001，验证 JWT 过期请求 → 302 重定向到 `/auth/login`
- [X] T032 [P] [AUTO-SC-06] 在 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中编写 CSRF Token 不匹配时登录请求返回 403 的测试 EC-002，依据 `contracts/web-auth-csrf.md`
- [X] T033 [P] [AUTO-SC-06] 在 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中编写 XSS 攻击向量输入用户名被服务端清洗的测试 EC-003，输入 `<script>alert('xss')</script>` 和 SQL 注入字符串，验证不执行且返回通用错误
- [X] T034 [P] [AUTO-SC-06] 在 `leecloud_platform_tests/integration/backend/test_schemas/test_user_schemas.py` 中编写密码强度边界值测试 EC-004（7位密码→拒绝、33位密码→拒绝），使用边界值分析 + 等价类划分，依据宪章第四条接口设计技术
- [X] T035 [P] [AUTO-SC-06] 在 `leecloud_platform_tests/integration/backend/test_schemas/test_user_schemas.py` 中编写邮箱格式边界校验测试 EC-005（`@example.com`→拒绝、`user@`→拒绝、`user@example`→拒绝），使用边界值分析 + 等价类划分，依据宪章第四条
- [X] T036 [P] [AUTO-SC-06] 在 `leecloud_platform_tests/integration/frontend/components/RegisterPanel.test.tsx` 和 `LoginPanel.test.tsx` 中编写重复快速提交表单防抖测试 EC-006，连续点击按钮5次验证只发送1次请求

### 阶段 2.7: E2E 端到端测试代码编写

**目标**：编写 Playwright E2E 测试脚本，覆盖核心用户旅程

- [ ] T037 [P] [AUTO-SC-E2E] 在 `leecloud_platform_tests/e2e/auth-flow.spec.ts` 中编写认证端到端测试（10 条测试），依据宪章第四条 E2E 约束（控制在 10-20 条），覆盖：新用户注册并进入控制台（TC-001/002/007）、已有用户登录（TC-010/012）、登录失败处理（TC-016/017）、失败锁定流程（TC-018）、退出登录（TC-020/021）、"记住我"持久化（TC-013）、未认证重定向（TC-015/009）、已认证访问登录/注册页重定向（TC-009/015）、密码强度边界（TC-005/EC-004）、重复用户名注册拦截（TC-003），使用 `storageState` 复用登录态，`data-testid` 定位元素优先，依据宪章第五条

### 阶段 2.8: 测试配置与 CI 集成

**目标**：完成测试执行配置文件

- [X] T038 [ENV] 在 `leecloud_platform_tests/pytest.ini` 中编写 pytest 配置：设置 `asyncio_mode = auto`、`testpaths = integration/backend`、`markers = feature("auth")` 特性筛选器
- [X] T039 [ENV] 在 `leecloud_platform_tests/vitest.config.ts` 中编写 Vitest 配置：设置测试文件匹配 `integration/frontend/**/*.test.{ts,tsx}`、MSW server setup globals、测试覆盖率阈值
- [X] T040 [ENV] 在 `leecloud_platform_tests/playwright.config.ts` 中编写 Playwright 配置：`webServer` 配置同时启动 Next.js DevServer 和后端 Node.js 服务、`baseURL`、截图仅失败时启用、`storageState` 路径

**检查点**：所有自动化代码和基础设施编写完成——阶段 3 测试执行可以开始

---

## 阶段 3: 测试执行（内部可并行 `[P]`）

**目的**：执行全部自动化测试用例，收集结果，验证功能是否符合规格

**说明**：本阶段所有任务均可并行执行，但需等待阶段 1、2 全部完成后才能开始

**⚠️ 所有任务均标记 `[P]`，可同时执行**

### 阶段 3.1: SC-01 注册新账户 测试执行

- [X] T041 [P] [EVT-SC-01] 执行 `leecloud_platform_tests/integration/frontend/components/RegisterPanel.test.tsx`，验证 TC-001~TC-006、TC-008 全部通过，结果记录至 `leecloud_platform_tests/reports/sc01-register-integration-frontend.md`
- [X] T042 [P] [EVT-SC-01] 执行 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中的注册相关测试（TC-API-001、TC-003、TC-005），结果记录至 `leecloud_platform_tests/reports/sc01-register-backend.md`

### 阶段 3.2: SC-02 输入凭据完成登录 测试执行

- [X] T043 [P] [EVT-SC-02] 执行 `leecloud_platform_tests/integration/frontend/components/LoginPanel.test.tsx`，验证 TC-010~TC-015 全部通过，结果记录至 `leecloud_platform_tests/reports/sc02-login-integration-frontend.md`
- [X] T044 [P] [EVT-SC-02] 执行 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中的登录成功相关测试（TC-012、TC-013、TC-014、TC-015），结果记录至 `leecloud_platform_tests/reports/sc02-login-backend.md`

### 阶段 3.3: SC-03 处理登录失败 测试执行

- [X] T045 [P] [EVT-SC-03] 执行 `leecloud_platform_tests/integration/frontend/components/LoginPanel.test.tsx` 中的登录失败测试（TC-016、TC-017、TC-018），验证通用错误提示和锁定状态展示，结果记录至 `leecloud_platform_tests/reports/sc03-failure-frontend.md`
- [X] T046 [P] [EVT-SC-03] 执行 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中的登录失败契约测试（TC-016、TC-017）和 `leecloud_platform_tests/integration/backend/test_services/test_user_service.py` 中的锁定策略测试（TC-018、TC-019），结果记录至 `leecloud_platform_tests/reports/sc03-failure-backend.md`

### 阶段 3.4: SC-04 退出登录 测试执行

- [X] T047 [P] [EVT-SC-04] 执行 `leecloud_platform_tests/integration/frontend/components/UserMenu.test.tsx`（TC-020、TC-021）和 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中的登出测试，验证 Cookie 清除和重定向，结果记录至 `leecloud_platform_tests/reports/sc04-logout.md`

### 阶段 3.5: SC-05 通过 API 完成登录与登出 测试执行

- [X] T048 [P] [EVT-SC-05] 执行 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中的 API 登录/刷新/登出/鉴权/速率限制测试（TC-022~TC-030），验证所有 API 契约和统一响应格式，结果记录至 `leecloud_platform_tests/reports/sc05-api.md`

### 阶段 3.6: SC-06 边缘情况与异常处理 测试执行

- [X] T049 [P] [EVT-SC-06] 执行 `leecloud_platform_tests/integration/backend/test_api/test_auth.py` 中的 COOKIe 过期(EC-001)、CSRF不匹配(EC-002)、XSS注入(EC-003)测试，和 `leecloud_platform_tests/integration/backend/test_schemas/test_user_schemas.py` 中的密码强度边界(EC-004)、邮箱格式边界(EC-005)测试，记录结果至 `leecloud_platform_tests/reports/sc06-edge-cases.md`
- [X] T050 [P] [EVT-SC-06] 执行前后端重复提交防抖测试 EC-006，结果合并至 `leecloud_platform_tests/reports/sc06-edge-cases.md`

### 阶段 3.7: E2E 端到端测试执行

- [ ] T051 [P] [EVT-E2E] 执行 `leecloud_platform_tests/e2e/auth-flow.spec.ts`（10 条 E2E 测试），验证完整用户旅程，失败时自动截图，结果记录至 `leecloud_platform_tests/reports/e2e-auth-flow.md`

### 阶段 3.8: 汇总与回归验证

- [X] T052 [REGRESS] 执行回归验证，确认所有场景的已通过测试在最新代码变更后仍然通过，使用 `pytest -x`（后端）、`vitest run`（前端）、`npx playwright test`（E2E）
- [X] T053 [REPORT] 生成最终测试总结报告，输出至 `leecloud_platform_tests/reports/summary.md`，包含：总用例数、通过/失败/跳过统计、按场景覆盖率汇总、宪章门禁验证结果（G-001~G-006）、失败用例的 Test Incident Report 链接

**检查点**：所有测试用例执行完成

---

## 并行示例：阶段 3 测试执行

```bash
# 同时启动所有集成测试用例:
# 后端
pytest leecloud_platform_tests/integration/backend/ -n auto --asyncio-mode=auto

# 前端
cd leecloud_platform_tests && npx vitest run

# E2E（单独执行，避免浏览器实例冲突）
cd leecloud_platform_tests && npx playwright test

# 每个用例独立执行，结果汇总至 leecloud_platform_tests/reports/summary.md
```

---

## 执行策略

### MVP First（建议范围：SC-01 + SC-02 + SC-03）

由于所有用户故事均为 P1，建议 MVP 范围覆盖认证的核心生命周期：

1. 完成 阶段 1: SC-01（注册）、SC-02（登录）、SC-03（登录失败）的测试用例编写（可并行）
2. 完成 阶段 2: SC-01、SC-02、SC-03 的自动化代码编写（可并行，含基础设施 T013~T017）
3. 执行 阶段 3: SC-01、SC-02、SC-03 的测试执行（可并行）
4. **停止并验证**：验证注册→登录→登录失败的核心闭环
5. 若通过，输出阶段性报告（MVP！）

### 增量覆盖

1. P1 核心场景（SC-01~SC-03）执行通过 → 输出阶段性报告（MVP！）
2. 继续 SC-04（退出登录）的用例编写、自动化、执行
3. 继续 SC-05（API 认证）的用例编写、自动化、执行
4. 继续 SC-06（边缘场景）的用例编写、自动化、执行
5. 每个场景增加验证范围且不破坏已验证的场景

### 并行团队策略

多人协作时：

1. 阶段 1: 不同成员可并行负责 SC-01~SC-06 的用例编写（T001~T012 可并行）
2. 阶段 2: 
   - 成员 A：基础设施搭建（T013~T017）
   - 成员 B~E：并行负责 SC-01~SC-06 的自动化代码编写（T018~T036 按场景分配）
   - 成员 F：E2E 代码编写（T037）+ 配置（T038~T040）
3. 阶段 3: 所有自动化用例同时并行执行（T041~T051）
4. **阶段间保持严格串行依赖**：阶段1完成→阶段2完成→阶段3开始

---

## 备注

- `[P]` 任务 = 不同文件、无依赖关系，阶段内部可并行执行
- 阶段标签（`[CASE-SC-*]`, `[AUTO-SC-*]`, `[EVT-SC-*]`）将任务映射至具体阶段和测试场景以实现可追溯性
- `[ENV]` 标签 = 基础设施/环境搭建任务
- `[REGRESS]` 标签 = 回归验证任务
- `[REPORT]` 标签 = 报告生成任务
- **阶段间严格串行**：阶段1：测试用例编写 → 阶段2：测试自动化代码编写 → 阶段3：测试执行
- **阶段内可并行**：阶段1、阶段2、阶段3 — 内部标记 `[P]` 的任务可同时执行
- 执行前确认前置条件与测试数据就绪
- 每个任务或逻辑组执行后记录结果
- 避免：模糊任务、文件冲突、破坏执行顺序的跨阶段依赖
