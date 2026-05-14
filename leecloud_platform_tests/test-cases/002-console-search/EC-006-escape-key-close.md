# EC-006: Escape 键收起搜索结果

> **Priority**: P1
> **Source**: spec.md EC-006 (边缘情况 - EC-006)
> **Automation IDs**: `search-input`, `search-dropdown`, `search-result-fuzzy-compute-lecszhuye`
> **Manual/Automated**: Manual (可自动化)
> **Feature**: 002-console-search
> **Date**: 2026-05-14

---

## 前置条件

| # | 条件 | 验证方式 |
|---|------|----------|
| 1 | 用户已登录控制台（持有有效 JWT Cookie），页面位于 http://localhost:3000 | 检查页面 URL 及登录态 |
| 2 | 搜索索引中包含"LECS主机"模块，关联关键词：["LECS", "LECS主机", "云服务器", "主机"] | 检查测试环境索引配置 |
| 3 | 系统处于正常可用状态，搜索 API 可访问 | 检查网络连通性 |

---

## 测试步骤

| Step # | Action | Expected Result |
|--------|--------|-----------------|
| 1 | 将 Tab 焦点移动至顶部搜索框，或点击搜索框 | 搜索框获得焦点，显示占位文本"搜索功能或资源..." |
| 2 | 在搜索框中输入"LECS" | 下拉区域展开，展示搜索结果列表，至少包含"LECS主机"候选项 |
| 3 | 按 Escape 键 | 下拉区域收起（`search-dropdown` 容器从 DOM 中移除或 `display: none` / `visibility: hidden`），搜索框中保留当前输入文本"LECS" |
| 4 | 检查搜索框状态 | 焦点仍然在搜索框内（`document.activeElement` 为 `search-input` 元素），输入文本"LECS"未被清空 |
| 5 | 再次按任意字母键（如"a"） | 搜索框中内容变为"LECSa"，下拉区域重新展开并展示新的搜索结果 |

---

## Element Location Strategy (data-testid)

| 元素 | data-testid | 元素类型 | 说明 |
|------|-------------|----------|------|
| 搜索输入框 | `search-input` | `<input>` | 主搜索文本输入框，位于页面顶部导航栏，Escape 后焦点应保留在此 |
| 下拉结果区域 | `search-dropdown` | `<div>` | 搜索结果下拉容器，按 Escape 后应收起（隐藏或移除） |
| 搜索结果项 | `search-result-{matchType}-{category}-{name}` | `<button>` | 每条候选结果项，Escape 后随下拉容器一同隐藏 |
| 搜索结果项（示例） | `search-result-fuzzy-compute-lecszhuye` | `<button>` | 模糊匹配-计算资源-LECS主机 |

### Test ID 命名规则说明

- 格式：`search-result-{matchType}-{category}-{name}`
- `matchType`: 匹配类型（`exact`, `fuzzy`, `associative`）
- `category`: 分类 slugified（如"计算资源" → `compute`）
- `name`: 名称 slugified（如"LECS主机" → `lecszhuye`）
- 示例：`search-result-fuzzy-compute-lecszhuye`

### 收起状态验证

| 验证项 | 验证方式 |
|--------|----------|
| 下拉隐藏 | `search-dropdown` 元素从 DOM 中移除，或其 CSS `display` 为 `none`、`visibility` 为 `hidden`、`height` 为 `0` |
| 文本保留 | `search-input` 的 `value` 属性仍为"LECS"，未被清空 |
| 焦点保留 | `document.activeElement` 指向 `search-input` 元素，焦点未丢失 |
| 可重新触发 | 在 Escape 后继续输入字符，下拉区域应重新展开并展示新结果 |

---

## Pass/Fail Criteria

### 通过标准

- [ ] Step 1: 搜索框成功获取焦点，占位文本"搜索功能或资源..."可见
- [ ] Step 2: 输入"LECS"后下拉区域展开，搜索结果列表可见
- [ ] Step 3: 按 Escape 键后下拉区域收起（DOM 移除或 CSS 隐藏）
- [ ] Step 4: 搜索框中保留输入文本"LECS"，焦点仍在搜索框内
- [ ] Step 5: 继续输入字符后下拉区域重新展开，搜索结果正确刷新

### 失败条件

- 搜索框无法获取焦点或占位文本不显示
- 输入"LECS"后下拉区域未展开或无搜索结果
- 按 Escape 键后下拉区域未收起（仍可见）
- 按 Escape 键后搜索框文本被清空
- 按 Escape 键后焦点丢失（不在搜索框内）
- 按 Escape 后无法通过继续输入重新触发下拉
- 任何导致前端崩溃的异常行为

---

## 版本历史

| 日期 | 版本 | 变更内容 | 变更人 |
|------|------|----------|--------|
| 2026-05-14 | v1.0 | 初始版本 - 基于 spec.md EC-006 生成 | Sisyphus |
