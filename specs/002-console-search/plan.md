# 测试计划：Console Search 控制台搜索

> **版本**: `002-console-search`
> **创建日期**: 2026-05-14 
> **输入**: 功能测试规格文件 `specs/002-console-search/spec.md`

> **说明**：本模板由 `/speckit-test.plan` 命令填充。测试计划是连接"测试规格说明"与"测试任务分解"的桥梁，定义测试策略、环境、范围和风险。

## 摘要

本测试计划覆盖控制台全局搜索功能的端到端验证，包括：搜索框 UI 交互、三种匹配策略（精确/模糊/关联）的正确性、键盘无障碍导航、搜索历史记录、安全字符转义、防抖行为、超时处理和权限过滤。测试按宪章要求分为前端集成测试（Vitest + MSW）和 E2E 测试（Playwright）两个层级。后端搜索 API 尚在开发中，集成测试通过 MSW mock 模拟响应。

## 技术上下文

**测试框架**: 
- 前端集成测试: Vitest 2+ + @testing-library/react 16+ + @testing-library/user-event 14+
- E2E 测试: Playwright 1.45+
**测试数据库**: 不适用（前端特性，无直接 DB 交互）
**浏览器自动化**: Playwright（E2E 层），仅 Chromium 桌面端
**Mock 策略**: 
- 集成测试: MSW 2+ 拦截搜索 API 请求，模拟响应/延迟/超时/错误
- E2E 测试: 不 mock 应用层 API（真实端到端），但 MSW handler 可在需要时拦截不可控外部依赖
- 时间控制: vitest `vi.useFakeTimers()` 用于防抖和超时验证

## 宪章门禁

*门禁：必须在测试实现前通过。测试设计后需重新检查。*

| # | 门禁项 | 状态 | 说明 |
|---|--------|------|------|
| G-001 | 测试分层 | ✅ 通过 | 前端集成测试（组件交互 + MSW API mock）+ E2E 测试（完整用户旅程） |
| G-002 | 双向可追溯 | ✅ 通过 | spec.md 中 TC-001~TC-023 和 EC-001~EC-007 均映射至具体测试文件和用例 |
| G-003 | 技术栈约束 | ✅ 通过 | 集成测试使用 Vitest + MSW + Testing Library；E2E 使用 Playwright，均符合宪章 4.1/4.2 节 |
| G-004 | 目录规范 | ✅ 通过 | 测试用例存放于 `leecloud_platform_tests/test-cases/002-console-search/`，集成测试于 `integration/frontend/components/`，E2E 于 `e2e/` |
| G-005 | 前端定位规范 | ✅ 通过 | 所有元素通过 `data-testid` 定位，遵循 `[功能模块]-[元素类型]` 命名格式 |
| G-006 | 负向测试覆盖 | ✅ 通过 | 每个正向场景均有对应负向测试（空输入/特殊字符/超时/权限不足/结果上限） |

## 测试策略总览

### 测试层次

本功能包含以下测试层次：

| 层级 | 职责 | 覆盖指引 | 失败定位 |
|------|------|----------|----------|
| **前端集成测试** | 组件交互 + API 契约（SearchInput → Dropdown → API → 路由跳转） | 覆盖 3 个用户故事 + 7 个边缘场景，约 20-25 条用例 | 定位到组件交互边界 |
| **端到端测试** | 完整用户流程端到端验证 | 仅覆盖 P1 核心路径 + P2 智能匹配关键场景，4-6 条用例 | 定位到用户操作级别 |

### 分层边界规则

- **前端集成测试**：使用 MSW mock 搜索 API，验证组件渲染、交互逻辑、状态流转、防抖行为、超时处理、键盘导航。**不 mock 路由跳转验证**。
- **端到端测试**：真实浏览器 + 完整应用栈（含真实/模拟搜索 API）。**不复测**集成测试已覆盖的 API 响应格式和防抖内部机制，仅验证用户操作到页面跳转的完整路径。

## 各层测试详细计划

### 前端集成测试

**目标**：验证搜索框组件、下拉结果组件、历史记录组件的交互流程与状态流转

| 集成点 | 测试文件 | 验证范围 |
|--------|----------|----------|
| SearchInput 组件（输入、聚焦、失焦） | `leecloud_platform_tests/integration/frontend/components/SearchInput.test.tsx` | 占位文本、聚焦展开、失焦收起、空输入处理 |
| SearchDropdown 组件（结果渲染、高亮、分类） | `leecloud_platform_tests/integration/frontend/components/SearchDropdown.test.tsx` | 分类布局、分割线、关键词高亮、匹配类型徽标 |
| 搜索 API 集成（输入→请求→响应→渲染） | `leecloud_platform_tests/integration/frontend/services/search-api.test.ts` | 请求参数、响应处理、防抖、超时、错误 |
| 键盘导航集成 | `leecloud_platform_tests/integration/frontend/components/SearchKeyboardNav.test.tsx` | ↑/↓ 切换、Enter 选中、Escape 收起 |
| 搜索历史记录 | `leecloud_platform_tests/integration/frontend/components/SearchHistory.test.tsx` | localStorage 读写、最近 3 条、点击触发 |

#### Mock 策略

| 依赖类型 | 处理方式 | 理由 |
|----------|----------|------|
| 搜索 API | MSW handler 返回预设结果 | 后端 API 未就绪，需确定性响应 |
| 搜索 API 超时 | MSW handler 延迟 >2s 或不返回 | 验证超时逻辑 |
| 搜索 API 错误 | MSW handler 返回 5xx/4xx | 验证错误态渲染 |
| 路由跳转 | mock `useRouter` 或 `useNavigate` hook | 验证跳转目标，不实际加载页面 |
| localStorage | MSW 环境提供 mock `window.localStorage` 或使用 vitest spyOn | 确保测试隔离性 |
| 时间控制 | vitest `vi.useFakeTimers()` | 精确控制防抖和超时时序 |

#### 测试数据隔离

- **Fixture 作用域**: 每个测试使用独立的搜索索引数据集，通过 MSW handler 返回不同响应
- **数据工厂**: 自定义 `createMockSearchResult()` builder，生成结构化搜索结果
- **localStorage 隔离**: 每个测试前清空 localStorage，测试后恢复

### 端到端测试

**目标**：验证从用户输入到页面跳转的完整控制台搜索流程

| 场景 | 测试文件 | 路径 | 预期结果 |
|------|----------|------|----------|
| P1 核心导航 | `leecloud_platform_tests/e2e/console-search.spec.ts` | 输入关键词 → 下拉展示 → 点击结果 → 页面跳转 | 目标页面加载成功，URL 正确 |
| P2 精确匹配 | `leecloud_platform_tests/e2e/console-search.spec.ts` | 输入完整功能名 → 首条结果精确匹配 → 跳转 | 首条标注"精确匹配"徽标，跳转正确 |
| P2 模糊匹配 | `leecloud_platform_tests/e2e/console-search.spec.ts` | 输入部分关键词 → 模糊匹配结果 → 跳转 | 标注"模糊匹配"徽标，跳转正确 |
| P3 历史记录 | `leecloud_platform_tests/e2e/console-search.spec.ts` | 聚焦搜索框 → 点击历史记录 → 搜索结果展示 | 搜索框填入历史关键词，结果列表正确 |
| 键盘导航 | `leecloud_platform_tests/e2e/console-search-keyboard.spec.ts` | Tab 聚焦 → ↑/↓ 切换 → Enter 选中 → 跳转 | 高亮项正确变化，跳转至对应页面 |

#### Playwright 策略

- **页面交互**: 优先使用 `data-testid` 定位元素（如 `console-search-input`, `console-search-result-item`）
- **状态验证**: 验证 URL 变化、页面内容、下拉区域可见性/隐藏、高亮样式变化
- **等待策略**: 使用 Playwright `waitForSelector` + 自动等待，避免硬编码 sleep；防抖使用 `waitForResponse` 配合自定义延迟
- **登录态复用**: 使用 `storageState` 复用已登录态，避免重复执行登录流程

#### 端到端测试范围约束

- 端到端测试 **不复测** 集成测试已验证的 API 响应格式和防抖内部机制
- 端到端测试 **仅覆盖**「用户操作 → 系统响应 → 页面状态变化」的完整路径
- 每条 E2E 用例必须对应 spec.md 中的一个 P1 级别用户故事或关键验收场景

## 测试基础设施

### Fixture 设计

```typescript
// 集成测试 fixture 示例（leecloud_platform_tests/integration/frontend/）

// search-msw-handlers.ts - MSW handler 工厂
function createSearchHandler(results: SearchResult[], delay?: number): RequestHandler {
  return http.get('/api/search', async ({ request }) => {
    if (delay) await new Promise(r => setTimeout(r, delay));
    return Response.json({ results, total: results.length });
  });
}

// search-test-utils.tsx - 测试渲染工具
function renderSearchComponent(options: { searchResults?: SearchResult[] }) {
  const { searchResults = [] } = options;
  // 根据预设结果配置 MSW，包裹 React Router 和所需 Provider
  return render(<ConsoleSearch />, { wrapper: SearchTestWrapper });
}

// mock-search-index.ts - 搜索索引测试数据
const LECS_HOST_RESULT = {
  name: 'LECS主机',
  category: '计算资源',
  route: '/console/lecs-hosts/list',
  matchType: 'exact',
  highlightedText: '<mark>LECS</mark>主机',
};
```

```typescript
// E2E fixture（leecloud_platform_tests/e2e/）
// console-search-fixture.ts - Page Object
class ConsoleSearchPage {
  constructor(private page: Page) {}
  
  async open() { await this.page.goto('/console'); }
  async focusSearch() { await this.page.getByTestId('console-search-input').click(); }
  async typeKeyword(keyword: string) { await this.page.getByTestId('console-search-input').fill(keyword); }
  async getDropdownVisible() { return this.page.getByTestId('console-search-dropdown').isVisible(); }
  async getResultItem(index: number) { return this.page.getByTestId(`console-search-result-${index}`); }
  async selectResult(index: number) { await this.getResultItem(index).click(); }
}
```

### 并行执行策略

- 集成测试使用 Vitest 的并行执行能力
- E2E 测试串行执行（避免浏览器实例冲突）

## 项目结构

### 文档结构（本特性）

```text
specs/002-console-search/
├── spec.md                # 测试规格说明书
├── plan.md                # 本文件（测试计划）
├── research.md            # 阶段 0 输出（技术调研）
├── tasks.md               # 测试执行任务分解（由 /speckit-test.tasks 生成）
└── checklists/
    └── requirements.md    # 规格质量检查清单
```

### 测试工件结构（仓库根目录）

```text
leecloud_platform_tests/
├── test-cases/
│   └── 002-console-search/                  # 与 specs/002-console-search/ 镜像对应
│       ├── TC-001-search-keyword-match.md
│       ├── TC-002-exact-match.md
│       ├── TC-003-fuzzy-match.md
│       ├── TC-004-click-result-navigation.md
│       ├── TC-005-keyboard-enter-navigation.md
│       ├── TC-006-keyboard-up-down-switch.md
│       ├── TC-010-exact-match-full-name.md
│       ├── TC-011-fuzzy-match-partial.md
│       ├── TC-012-related-match-action.md
│       ├── TC-013-category-grouped-display.md
│       ├── TC-020-history-on-focus.md
│       ├── TC-021-no-history-empty.md
│       ├── TC-022-click-history-trigger.md
│       ├── TC-023-history-max-3-items.md
│       ├── EC-001-debounce-behavior.md
│       ├── EC-002-xss-sql-injection.md
│       ├── EC-003-request-timeout.md
│       ├── EC-004-result-limit-10.md
│       ├── EC-005-permission-filter.md
│       ├── EC-006-escape-key-close.md
│       └── EC-007-empty-input-no-search.md
│
├── integration/
│   └── frontend/
│       ├── components/
│       │   ├── SearchInput.test.tsx          # 搜索框组件交互
│       │   ├── SearchDropdown.test.tsx       # 下拉结果渲染
│       │   ├── SearchKeyboardNav.test.tsx    # 键盘导航集成
│       │   └── SearchHistory.test.tsx        # 搜索历史记录
│       ├── services/
│       │   └── search-api.test.ts            # 搜索 API service 层（MSW + 请求）
│       ├── mocks/
│       │   └── handlers.ts                   # MSW handlers（search 模块新增）
│       └── test-utils.tsx                    # 测试工具函数（search 相关扩展）
│
├── e2e/
│   ├── console-search.spec.ts                # 核心搜索流程 E2E
│   ├── console-search-keyboard.spec.ts       # 键盘导航 E2E
│   └── pages/
│       └── console-search.page.ts            # ConsoleSearch Page Object
│
└── playwright.config.ts                      # 已有配置
```

## 测试数据准备

| 数据类型 | 来源 | 刷新频率 | 清理策略 |
|----------|------|----------|----------|
| 搜索索引 Mock 数据 | `mock-search-index.ts` 自定义 builder | 每次测试运行前 | MSW handler 按测试独立配置 |
| 用户权限数据 | 测试账号池（admin-user, restricted-user） | 按需创建 | 测试结束后清理 |
| 搜索历史记录 | localStorage setup（集成测试）/ auth state（E2E） | 每个测试独立初始化 | 测试前清空，使用后自动清理 |
| E2E 登录态 | Playwright `storageState` | 测试共享，复用 | 无需清理 |

## 测试可追溯性

### FR → Test 映射

| Spec 中的 FR | 测试层级 | 测试文件 | 测试用例 |
|--------------|----------|----------|----------|
| FR-001 搜索框 UI | 集成测试 | `SearchInput.test.tsx` | TC-001, TC-021 |
| FR-002 下拉结果展示 | 集成测试 | `SearchDropdown.test.tsx`, `search-api.test.ts` | TC-001 |
| FR-003 键盘导航 | 集成 + E2E | `SearchKeyboardNav.test.tsx`, `console-search-keyboard.spec.ts` | TC-005, TC-006, EC-006 |
| FR-004 结果上限 10 条 | 集成测试 | `SearchDropdown.test.tsx` | EC-004 |
| FR-005 分类展示 | 集成测试 | `SearchDropdown.test.tsx` | TC-013 |
| FR-006 三种匹配策略 | 集成 + E2E | `SearchDropdown.test.tsx`, `console-search.spec.ts` | TC-002, TC-003, TC-010, TC-011, TC-012 |
| FR-007 点击跳转 | 集成 + E2E | `SearchDropdown.test.tsx`, `console-search.spec.ts` | TC-004 |
| FR-008 XSS/SQL 转义 | 集成测试 | `search-api.test.ts` | EC-002 |
| FR-009 超时提示 | 集成测试 | `search-api.test.ts` | EC-003 |
| FR-010 历史记录展示 | 集成 + E2E | `SearchHistory.test.tsx`, `console-search.spec.ts` | TC-020, TC-021 |
| FR-011 点击历史触发 | 集成 + E2E | `SearchHistory.test.tsx`, `console-search.spec.ts` | TC-022 |
| FR-012 输入防抖 | 集成测试 | `search-api.test.ts` | EC-001 |
| FR-013 权限过滤 | 集成测试 | `search-api.test.ts`, `SearchDropdown.test.tsx` | EC-005 |

### 用户故事 → Test 映射

| 用户故事 | 优先级 | 对应测试 | 独立验证方式 |
|----------|--------|----------|--------------|
| 用户故事 1: 快速导航至目标页面 | P1  | 集成: `SearchInput`, `SearchDropdown`, `search-api`, `SearchKeyboardNav`；E2E: `console-search.spec.ts` | 输入"LECS"→ 下拉展示 → 高亮 → 点击跳转至正确页面 |
| 用户故事 2: 搜索范围与智能匹配 | P2 | 集成: `SearchDropdown`, `search-api`；E2E: `console-search.spec.ts` | 分别输入精确词/模糊词/关联词 → 验证匹配类型徽标正确 |
| 用户故事 3: 搜索框空态与历史记录 | P3 | 集成: `SearchHistory`, `SearchInput`；E2E: `console-search.spec.ts` | 聚焦搜索框 → 验证历史展示/空态 → 点击历史触发搜索 |

## 测试风险与缓解

| 风险 | 影响 | 缓解措施 |
|------|------|----------|
| 搜索 API 后端延迟交付 | 集成测试无法对接真实 API | MSW 完全 mock，不依赖后端；后端交付后切换 handler |
| 防抖时序测试不稳定 | 集成测试结果不确定 | 使用 vitest `vi.useFakeTimers()` 精确控制时间流，不依赖真实等待 |
| 本地存储残留影响测试隔离 | 历史测试互相干扰 | 每个 `beforeEach` 清空 localStorage，`afterEach` 恢复 |
| Playwright E2E 页面跳转等待超时 | 测试假超时失败 | 使用 `waitForURL` 和 `waitForLoadState('networkidle')`，设置合理超时阈值 |
| 搜索索引数据结构变化 | MSW mock 响应 schema 过期 | Mock 数据与需求 spec 中的关键实体严格对齐，添加 schema 校验 |
| 高亮渲染依赖 DOM 实现 | CSS 高亮在不同浏览器表现不一 | E2E 仅验证 `mark`/高亮 class 存在性，不验证视觉像素 |

## 复杂度追踪

> **仅在宪章门禁存在需要证明的违反项时填写**

| 违反项 | 为什么需要 | 拒绝更简单方案的理由 |
|--------|-----------|---------------------|
| 无 | 本计划完全符合宪章分层、追溯性、技术栈约束和目录规范 | N/A |
