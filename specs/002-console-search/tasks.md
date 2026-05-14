# 测试任务: Console Search 控制台搜索

**输入**：来自 `/specs/002-console-search/` 的设计文档  
**前置条件**：`plan.md`（必需）、`spec.md`（必需，用于测试场景）

**组织**：测试分为三个阶段：阶段 1：测试用例编写 → 阶段 2：测试自动化代码编写 → 阶段 3：测试执行。阶段间**严格串行**，但阶段 1、2、3**内部任务可并行** `[P]`。

## 格式: `[ID] [P?] [LABEL] Description`

- **[P]**: 可并行执行（不同文件、无依赖关系，阶段内部可同时执行）
- **[LABEL]**: 阶段标签前缀
  - `[CASE-SC-01]`, `[CASE-SC-02]` — 阶段 1 测试用例编写（按场景）
  - `[AUTO-SC-01]`, `[AUTO-SC-02]` — 阶段 2 测试自动化代码编写（按场景）
  - `[EVT-SC-01]`, `[EVT-SC-02]` — 阶段 3 测试执行（按场景）
- 描述中必须包含准确的文件路径

## 场景定义

| 场景 ID | 场景名称 | 优先级 | 来源 spec.md | 对应测试文件 |
|---------|----------|--------|-------------|-------------|
| SC-01 | 关键词匹配与下拉展示 | P1 | TC-001 | `SearchInput.test.tsx`, `SearchDropdown.test.tsx`, `search-api.test.ts` |
| SC-02 | 精确匹配 + 关键词跳转导航 | P1 | TC-002, TC-004 | `SearchDropdown.test.tsx`, `search-api.test.ts` |
| SC-03 | 键盘导航（↑/↓/Enter/Escape） | P1 | TC-005, TC-006, EC-006 | `SearchKeyboardNav.test.tsx` |
| SC-04 | 智能匹配（精确/模糊/关联策略） | P2 | TC-010, TC-011, TC-012, TC-013 | `SearchDropdown.test.tsx` |
| SC-05 | 搜索历史记录（空态/展示/触发/上限） | P3 | TC-020, TC-021, TC-022, TC-023 | `SearchHistory.test.tsx`, `SearchInput.test.tsx` |
| SC-06 | 安全防护（XSS/SQL 注入转义） | P1 | EC-002 | `search-api.test.ts` |
| SC-07 | 请求超时处理（2 秒超时提示） | P1 | EC-003 | `search-api.test.ts` |
| SC-08 | 边界约束（防抖/上限/权限/空输入） | P1 | EC-001, EC-004, EC-005, EC-007 | `search-api.test.ts`, `SearchDropdown.test.tsx` |
| SC-09 | E2E 核心用户旅程（P1 端到端） | P1 | TC-001, TC-002, TC-003, TC-004 | `console-search.spec.ts` |
| SC-10 | E2E 键盘导航端到端 | P1 | TC-005, TC-006, EC-006 | `console-search-keyboard.spec.ts` |

---

## 阶段 1: 测试用例编写（内部可并行 `[P]`）

**说明**：不同场景的测试用例编写可并行执行，但需等待本阶段全部完成后，阶段 2 才能开始

### 阶段 1.1: SC-01 用例编写（P1 — MVP 核心路径）

**目标**：验证用户输入关键词后下拉搜索结果的展示、匹配文字高亮及分类标签渲染

- [ ] T001 [P] [CASE-SC-01] 编写 SC-01 手工测试步骤在 `leecloud_platform_tests/test-cases/002-console-search/TC-001-search-keyword-match.md`，覆盖 spec.md TC-001 三个步骤（聚焦搜索框 → 输入"LECS" → 验证高亮+分类标签+路径提示）
- [ ] T002 [P] [CASE-SC-01] 定义 SC-01 预期输出和验证点在 `leecloud_platform_tests/test-cases/002-console-search/TC-001-search-keyword-match.md`，包含 `data-testid` 定位策略和关键字段验证（`console-search-input`, `console-search-dropdown`, `console-search-result-0`）

### 阶段 1.2: SC-02 用例编写（P1 — MVP 精确匹配 + 跳转）

**目标**：验证完整功能名输入时首条结果精确匹配及点击跳转正确性

- [ ] T003 [P] [CASE-SC-02] 编写 SC-02 手工测试步骤在 `leecloud_platform_tests/test-cases/002-console-search/TC-002-exact-match.md` 和 `leecloud_platform_tests/test-cases/002-console-search/TC-004-click-result-navigation.md`，覆盖 TC-002（精确匹配徽标验证）和 TC-004（点击结果跳转至 `/console/lecs-hosts/list`）
- [ ] T004 [P] [CASE-SC-02] 定义 SC-02 预期输出和验证点，包括页面跳转后 URL 验证和搜索框收起状态验证

### 阶段 1.3: SC-03 用例编写（P1 — 键盘无障碍导航）

**目标**：验证 ↑/↓/Enter/Escape 键盘操作的完整覆盖

- [ ] T005 [P] [CASE-SC-03] 编写 SC-03 手工测试步骤在 `leecloud_platform_tests/test-cases/002-console-search/TC-005-keyboard-enter-navigation.md`、`leecloud_platform_tests/test-cases/002-console-search/TC-006-keyboard-up-down-switch.md`、`leecloud_platform_tests/test-cases/002-console-search/EC-006-escape-key-close.md`，覆盖 TC-005（↓+Enter 跳转）、TC-006（↑/↓ 切换高亮）、EC-006（Escape 收起）
- [ ] T006 [P] [CASE-SC-03] 定义 SC-03 预期输出和验证点，包含高亮样式变化验证（底色变化）和焦点状态保持

### 阶段 1.4: SC-04 用例编写（P2 — 智能匹配三种策略）

**目标**：验证精确匹配、模糊匹配、关联匹配策略的正确性及分类展示

- [ ] T007 [P] [CASE-SC-04] 编写 SC-04 手工测试步骤在 `leecloud_platform_tests/test-cases/002-console-search/TC-010-exact-match-full-name.md`、`leecloud_platform_tests/test-cases/002-console-search/TC-011-fuzzy-match-partial.md`、`leecloud_platform_tests/test-cases/002-console-search/TC-012-related-match-action.md`、`leecloud_platform_tests/test-cases/002-console-search/TC-013-category-grouped-display.md`，覆盖 TC-010 "LECS主机"、TC-011 "云服"、TC-012 TC-013 三种匹配策略分别验证匹配类型徽标（精确/模糊/关联）和分类分割线

- [ ] T008 [P] [CASE-SC-04] 定义 SC-04 预期输出和验证点，包括各匹配策略的输入-预期结果对照表

### 阶段 1.5: SC-05 用例编写（P3 — 搜索历史记录）

**目标**：验证搜索框聚焦态历史记录展示、点击历史触发、3 条上限 LRU 策略

- [ ] T009 [P] [CASE-SC-05] 编写 SC-05 手工测试步骤在 `leecloud_platform_tests/test-cases/002-console-search/TC-020-history-on-focus.md`、`leecloud_platform_tests/test-cases/002-console-search/TC-021-no-history-empty.md`、`leecloud_platform_tests/test-cases/002-console-search/TC-022-click-history-trigger.md`、`leecloud_platform_tests/test-cases/002-console-search/TC-023-history-max-3-items.md`，覆盖 TC-020（聚焦展 3 条历史）、TC-021（无历史空态）、TC-022（点击历史触发搜索）、TC-023（第 4 条插入后第 1 条被移除）
- [ ] T010 [P] [CASE-SC-05] 定义 SC-05 预期输出和验证点，包括 localStorage 数据验证（`console_search_history` key）

### 阶段 1.6: SC-06 用例编写（P1 — XSS/SQL 注入防护）

**目标**：验证恶意输入不导致脚本执行或异常行为

- [ ] T011 [P] [CASE-SC-06] 编写 SC-06 手工测试步骤在 `leecloud_platform_tests/test-cases/002-console-search/EC-002-xss-sql-injection.md`、EC-002 XSS/SQL 注入转义验证
- [ ] T012 [P] [CASE-SC-06] 包含 2 个 XSS 注入（`<script>alert('xss')</script>`）和 SQL 注入（`' OR 1=1 --`），验证无脚本执行

### 阶段 1.7: SC-07 用例编写（P1 — 超时处理）

**目标**：验证搜索请求超时 2 秒错误提示

- [ ] T013 [P] [CASE-SC-07] 编写 SC-07 手工测试步骤在 `leecloud_platform_tests/test-cases/002-console-search/EC-003-request-timeout.md`，覆盖 EC-003 超时 2 秒后展示"请求超时，请重试"提示
- [ ] T014 [P] [CASE-SC-07] 定义 SC-07 预期输出和验证点，包括迟到响应（超时后返回的结果）不展示验证

### 阶段 1.8: SC-08 用例编写（P1 — 边界约束：防抖/上限/权限/空输入）

**目标**：验证输入防抖、结果上限、权限过滤、空输入不触发搜索

- [ ] T015 [P] [CASE-SC-08] 编写 SC-08 手工测试步骤在 `leecloud_platform_tests/test-cases/002-console-search/EC-001-debounce-behavior.md`（300ms 连续输入不触发请求，暂停后触发）、`leecloud_platform_tests/test-cases/002-console-search/EC-004-result-limit-10.md`（15 个匹配仅展示 10 条）、`leecloud_platform_tests/test-cases/002-console-search/EC-005-permission-filter.md`（无权限模块不出现在结果中）、`leecloud_platform_tests/test-cases/002-console-search/EC-007-empty-empty.md`（输入 3 个空格不触发搜索）

- [ ] T016 [P] [CASE-SC-08] 定义 SC-08 预期输出和验证点，包含防抖时间阈值（300ms）、结果数量阈值（10 条）、权限字段对照表

**检查点**

---

## 阶段 2: 测试自动化代码编写（内部可并行 `[P]`）

**说明**：不同场景的自动化代码编写可并行执行，但需等待阶段 1 全部完成后才能开始，且本阶段全部完成后阶段 3 才能开始

### 阶段 2.0: 测试基础设施搭建

**目标**：搭建 Vitest + MSW + Playwright 测试基础设施，为后续自动化场景编写提供公共组件

- [ ] T017 [MSW-HANDLER] 创建 MSW handler 工厂在 `leecloud_platform_tests/integration/frontend/mocks/handlers.ts`，新增 `search-handlers.ts`，包含：正常响应 handler、超时 handler（延迟 >2s）、错误响应 handler（5xx/4xx）、权限过滤 handler（返回子集）
- [ ] T018 [TEST-UTILS] 创建搜索测试工具函数在 `leecloud_platform_tests/integration/frontend/test-utils.tsx`，包含：`renderSearchComponent()`、`createMockSearchResult()` builder、`MockRouterProvider`（mock `useRouter`/`useNavigate`）、localStorage mock setup
- [ ] T019 [MOCK-DATA] 创建模拟搜索索引数据在 `leecloud_platform_tests/integration/frontend/mocks/mock-search-index.ts`，包含至少 5 个功能模块条目：LECS主机、快照管理、网络配置、用户管理等，含 keywords/category/routes/permissions/actions 字段

### 阶段 2.1: SC-01 自动化（P1 — 关键词匹配与下拉展示）

- [ ] T020 [P] [AUTO-SC-01] 编写 SearchInput 集成测试在 `leecloud_platform_tests/integration/frontend/components/SearchInput.test.tsx`，覆盖：占位文本验证、聚焦展开下拉、输入"LECS"后触发 API 请求、下拉出现"LECS主机"结果项
- [ ] T021 [P] [AUTO-SC-01] 编写 SearchDropdown 集成测试在 `leecloud_platform_tests/integration/frontend/components/SearchDropdown.test.tsx`，覆盖：结果项渲染、关键词高亮标记（`<mark>` 标签）、分类标签"计算资源"、目标路径提示

### 阶段 2.2: SC-02 自动化（P1 — 精确匹配 + 跳转导航）

- [ ] T022 [P] [AUTO-SC-02] 在 `leecloud_platform_tests/integration/frontend/components/SearchDropdown.test.tsx` 中添加精确匹配测试，输入"LECS主机"后验证首条结果标注"精确匹配"徽标
- [ ] T023 [P] [AUTO-SC-02] 在 `leecloud_platform_tests/integration/frontend/services/search-api.test.ts` 中编写点击跳转测试，mock `useNavigate`，验证点击结果后 `navigate('/console/lecs-hosts/list')` 被调用，下拉收起

### 阶段 2.3: SC-03 自动化（P1 — 键盘导航）

- [ ] T024 [P] [AUTO-SC-03] 编写键盘导航集成测试在 `leecloud_platform_tests/integration/frontend/components/SearchKeyboardNav.test.tsx`，覆盖：↓ 键选中第一个候选项（高亮样式变化）、↑ 键回退、Enter 触发 `navigate()` 调用、Escape 收起下拉框

### 阶段 2.4: SC-04 自动化（P2 — 智能匹配策略）

- [ ] T025 [P] [AUTO-SC-04] 在 `leecloud_platform_tests/integration/frontend/components/SearchDropdown.test.tsx` 中添加三匹配策略测试：输入"LECS主机"→ 精确匹配徽标、输入"云服"→ 模糊匹配徽标、输入"创建"→ 关联匹配徽标（跳转创建表单页）、分类分割线渲染

### 阶段 2.5: SC-05 自动化（P3 — 搜索历史记录）

- [ ] T026 [P] [AUTO-SC-05] 编写历史记录集成测试在 `leecloud_platform_tests/integration/frontend/components/SearchHistory.test.tsx`，覆盖：聚焦搜索框展示 3 条历史（从 localStorage 读取）、无历史时显示"暂无搜索历史"、点击历史条目触发搜索、第 4 条插入后第 1 条被移除（LRU）

### 阶段 2.6: SC-06 自动化（P1 — XSS/SQL 注入防护）

- [ ] T027 [P] [AUTO-SC-06] 在 `leecloud_platform_tests/integration/frontend/services/search-api.test.ts` 中添加安全测试，覆盖：输入 `<script>alert('xss')</script>` 验证请求参数为转义后的安全值、输入 `' OR 1=1 --` 验证无 SQL 错误暴露、页面状态正常

### 阶段 2.7: SC-07 自动化（P1 — 超时处理）

- [ ] T028 [P] [AUTO-SC-07] 在 `leecloud_platform_tests/integration/frontend/services/search-api.test.ts` 中添加超时测试，使用 `vi.useFakeTimers()` 和 MSW 延迟 handler（>2s），验证：2 秒后展示"请求超时，请重试"提示、迟到响应结果不展示

### 阶段 2.8: SC-08 自动化（P1 — 边界约束：防抖/上限/权限/空输入）

- [ ] T029 [P] [AUTO-SC-08] 在 `leecloud_platform_tests/integration/frontend/services/search-api.test.ts` 中添加防抖测试，使用 `vi.useFakeTimers()`，验证：200ms 内快速输入不触发请求，暂停 350ms 后触发一次请求、300ms 内连续输入不触发多余请求
- [ ] T030 [P] [AUTO-SC-08] 在 `leecloud_platform_tests/integration/frontend/components/SearchDropdown.test.tsx` 中添加结果上限测试，预置 15 个匹配结果，验证仅展示 10 条、无分页控件
- [ ] T031 [P] [AUTO-SC-08] 在 `leecloud_platform_tests/integration/frontend/services/search-api.test.ts` 中添加权限过滤测试，模拟仅"计算资源"权限用户，验证"存储管理"模块不出现在结果中、"LECS主机"正常展示
- [ ] T032 [P] [AUTO-SC-08] 在 `leecloud_platform_tests/integration/frontend/components/SearchInput.test.tsx` 中添加空输入测试，输入 3 个空格后验证不发起搜索请求

### 阶段 2.9: SC-09 端到端自动化（P1 — 核心用户旅程）

- [ ] T033 [P] [AUTO-SC-09] 创建 Page Object 在 `leecloud_platform_tests/e2e/pages/console-search.page.ts`，包含：`open()`, `focusSearch()`, `typeKeyword()`, `getDropdownVisible()`, `getResultItem()`, `selectResult()` 方法，全部使用 `data-testid` 定位
- [ ] T034 [P] [AUTO-SC-09] 编写 E2E 核心搜索流程测试在 `leecloud_platform_tests/e2e/console-search.spec.ts`，使用 `storageState` 复用登录态，覆盖：输入"LECS"→ 下拉展示 → 点击结果 → 跳转至 `/console/lecs-hosts/list`、输入完整功能名验证精确匹配徽标

### 阶段 2.10: SC-10 端到端自动化（P1 — E2E 键盘导航）

- [ ] T035 [P] [AUTO-SC-10] 编写 E2E 键盘导航测试在 `leecloud_platform_tests/e2e/console-search-keyboard.spec.ts`，使用 `storageState` 复用登录态，覆盖：Tab 聚焦 → ↑/↓ 切换高亮 → Enter 选中跳转、验证高亮项变化及最终 URL

**检查点**：所有自动化代码编写完成——阶段 3 测试执行可以开始

---

## 阶段 3: 测试执行（内部可并行 `[P]`）

**目的**：执行全部自动化测试用例，收集结果，验证功能是否符合规格

**说明**：本阶段所有任务均可并行执行，但需等待阶段 1、阶段 2 全部完成后才能开始

**⚠️ 所有任务均标记 `[P]`，可同时执行**

### 阶段 3.1: 集成测试执行

- [ ] T036 [P] [EVT-SC-01] 执行 `SearchInput.test.tsx` 并记录结果（vitest run --reporter=verbose 执行 SearchInput 集成测试
- [ ] T037 [P] [EVT-SC-02] 执行 `SearchDropdown.test.tsx` 并记录结果（vitest run --reporter=verbose）
- [ ] T038 [P] [EVT-SC-03] 执行 `SearchKeyboardNav.test.tsx` 并记录结果
- [ ] T039 [P] [EVT-SC-05] 执行 `SearchHistory.test.tsx` 并记录结果
- [ ] T040 [P] [EVT-SC-06] 执行 `search-api.test.ts` 并记录结果（覆盖 API 请求/响应、防抖、超时、XSS/SQL 转义、权限过滤）

### 阶段 3.2: E2E 测试执行

- [ ] T041 [P] [EVT-SC-09] 执行 `console-search.spec.ts` 并记录结果（npx playwright test console-search.spec.ts）
- [ ] T042 [P] [EVT-SC-10] 执行 `console-search-keyboard.spec.ts` 并记录结果

### 阶段 3.3: 测试报告与回归

- [ ] T043 [REPORT] 生成集成测试报告，汇总 `SearchInput`, `SearchDropdown`, `SearchKeyboardNav`, `SearchHistory`, `search-api.test.ts` 执行结果，记录通过率/失败数
- [ ] T044 [REPORT] 生成 E2E 测试报告，汇总 `console-search.spec.ts` 和 `console-search-keyboard.spec.ts` 执行结果，包含截图/录屏链接
- [ ] T045 [REGRESSION] 全部用例通过后执行回归验证，确保新功能不影响 `specs/001-register-login` 的已有测试

**检查点**：所有测试用例执行完成

---

## 并行示例：阶段 3 测试执行

```bash
# 同时启动所有集成测试（Vitest 支持并行）：
npx vitest run --reporter=verbose \
  leecloud_platform_tests/integration/frontend/components/SearchInput.test.tsx \
  leecloud_platform_tests/integration/frontend/components/SearchDropdown.test.tsx \
  leecloud_platform_tests/integration/frontend/components/SearchKeyboardNav.test.tsx \
  leecloud_platform_tests/integration/frontend/components/SearchHistory.test.tsx \
  leecloud_platform_tests/integration/frontend/services/search-api.test.ts

# E2E 测试（串行执行，避免浏览器冲突）：
npx playwright test console-search.spec.ts
npx playwright test console-search-keyboard.spec.ts
```

---

## 执行策略

### MVP First（仅执行 P1 场景）

1. 完成 阶段 1: SC-01, SC-02, SC-03, SC-06, SC-07, SC-08（所有 P1 场景）测试用例编写（T001-T016，内部可并行）
2. 完成 阶段 2: SC-01~SC-03, SC-06~SC-08（P1 场景）自动化代码编写（T017-T
3. 执行 阶段 3: P1 场景测试执行（T036-T040，集成测试全部并行）
4. **停止并验证**：独立验证 P1 场景结果
5. 若通过，输出阶段性报告

### 增量覆盖

1. P1 场景执行通过 → 输出阶段性报告（MVP！）
2. 继续 P2 场景（SC-04）的用例编写、自动化、执行
3. 继续 P3 场景（SC-05）的用例编写、自动化、执行
4. 每个场景增加验证范围且不破坏已验证的场景

### 并行团队策略

多人协作时：

1. 阶段 1~2: 不同成员可并行负责不同场景的用例编写和自动化代码编写
2. 阶段 3: 所有自动化用例同时并行执行
3. **阶段间保持严格串行依赖**：阶段 1 完成 → 阶段 2 完成 → 阶段 3 开始

---

## 依赖关系图

```
阶段 1: [P] CASE-SC-01 (T001-T002) ─┐
       [P] CASE-SC-02 (T003-T004) ──┤
       [P] CASE-SC-03 (T005-T006) ──┤
       [P] CASE-SC-04 (T007-T008) ──┤
       [P] CASE-SC-05 (T009-T010) ──┤
       [P] CASE-SC-06 (T011-T012) ──┤
       [P] CASE-SC-07 (T013-T014) ──┤
       [P] CASE-SC-08 (T015-T016) ──┼──→ 全部完成
                                    ↓
阶段 2: [P] AUTO-SC-01 (T020-T021) ─┐
       [P] AUTO-SC-02 (T022-T023) ──┤
       [P] AUTO-SC-03 (T024) ───────┤
       [P] AUTO-SC-04 (T025) ───────┤
       [P] AUTO-SC-05 (T026) ───────┤
       [P] AUTO-SC-06 (T027) ───────┤
       [P] AUTO-SC-07 (T028) ───────┤
       [P] AUTO-SC-08 (T029-T032) ──┤
       [P] AUTO-SC-09 (T033-T034) ──┤
       [P] AUTO-SC-10 (T035) ───────┼──→ 全部完成
                                    ↓
阶段 3: [P] EVT-SC-01 (T036) ───────┐
       [P] EVT-SC-02 (T037) ────────┤
       [P] EVT-SC-03 (T038) ────────┤
       [P] EVT-SC-05 (T039) ────────┤
       [P] EVT-SC-06 (T040) ────────┤
       [P] EVT-SC-09 (T041) ────────┤
       [P] EVT-SC-10 (T042) ────────┤
       [REPORT] (T043-T045) ────────┼──→ 全部完成
                                    ↓
                              测试报告 + 回归验证
```

---

## 备注

- `[P]` 任务 = 不同文件、无依赖关系，阶段内部可并行执行
- 阶段标签（`[ENV]`, `[CASE-SC-*]`, `[AUTO-SC-*]`, `[EVT-SC-*]`）将任务映射至具体阶段和测试场景以实现可追溯性
- **阶段间严格串行**：阶段 1：测试用例编写 → 阶段 2：测试自动化代码编写 → 阶段 3：测试执行
- **阶段内可并行**：阶段 1：测试用例编写、阶段 2：测试自动化代码编写、阶段 3：测试执行 — 内部标记 `[P]` 的任务可同时执行
- 执行前确认前置条件与测试数据就绪
- 每个任务或逻辑组执行后记录结果
- 避免：模糊任务、文件冲突、破坏执行顺序的跨阶段依赖
