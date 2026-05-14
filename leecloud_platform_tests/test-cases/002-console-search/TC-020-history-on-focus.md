# TC-020: 验证聚焦搜索框时展示历史记录

> **Priority**: P3
> **Source**: spec.md TC-020 (用户故事 3 - TC-020)
> **Automation IDs**: `search-input`, `search-history-item-0`, `search-history-item-1`, `search-history-item-2`
> **Manual/Automated**: Manual (可自动化)
> **Feature**: 002-console-search
> **Date**: 2026-05-14

---

## 前置条件

| # | 条件 | 验证方式 |
|---|------|----------|
| 1 | 用户已登录控制台（持有有效 JWT Cookie），页面位于 http://localhost:3000 | 检查页面 URL 及登录态 |
| 2 | localStorage 中存在 3 条历史搜索记录：`["LECS", "存储卷", "网络配置"]`（按时间倒序排列） | 在浏览器 DevTools 中执行 `JSON.parse(localStorage.getItem('console_search_history'))`，返回数组且长度为 3 |
| 3 | 系统处于正常可用状态，搜索 API 可访问 | 检查网络连通性 |

---

## 测试步骤

| Step # | Action | Expected Result |
|--------|--------|-----------------|
| 1 | 点击搜索框（聚焦态但尚未输入） | 下拉区域展开 |
| 2 | 查看下拉内容 | 展示最近 3 条搜索记录（按时间倒序排列），即依次为 "LECS"、"存储卷"、"网络配置"，每条记录以可点击条目形式展示 |

---

## Element Location Strategy (data-testid)

| 元素 | data-testid | 元素类型 | 说明 |
|------|-------------|----------|------|
| 搜索输入框 | `search-input` | `<input>` | 主搜索文本输入框，位于页面顶部导航栏 |
| 历史记录项 - 第1条（最新） | `search-history-item-0` | `<div>` 或 `<button>` | 最新一条搜索历史记录，内容为 "LECS" |
| 历史记录项 - 第2条 | `search-history-item-1` | `<div>` 或 `<button>` | 第二条搜索历史记录，内容为 "存储卷" |
| 历史记录项 - 第3条（最早） | `search-history-item-2` | `<div>` 或 `<button>` | 最早一条搜索历史记录，内容为 "网络配置" |

### Test ID 命名规则说明

- 格式：`search-history-item-{index}`
- `index`: 历史记录列表中的序号，从 0 开始，按时间倒序排列（0 = 最新）
- 示例：`search-history-item-0` 表示最新的搜索历史

---

## Pass/Fail Criteria

### 通过标准

- [ ] Step 1: 点击搜索框后下拉区域立即展开，无需输入任何字符
- [ ] Step 2: 下拉区域中展示恰好 3 条历史记录条目
- [ ] Step 2: 历史记录按时间倒序排列，顺序为 "LECS" → "存储卷" → "网络配置"
- [ ] Step 2: 每条历史记录以可点击的条目形式展示（鼠标悬停时有视觉反馈）

### 失败条件

- 点击搜索框后下拉区域未展开
- 下拉区域中展示搜索结果为空或条目数量不为 3
- 历史记录顺序不符合时间倒序（最新的不应该在最上面）
- 历史记录条目不可点击或无明显交互反馈
- 展示了超出 localStorage 中存储数量的历史记录
- 任何导致前端崩溃的异常行为

---

## 版本历史

| 日期 | 版本 | 变更内容 | 变更人 |
|------|------|----------|--------|
| 2026-05-14 | v1.0 | 初始版本 - 基于 spec.md TC-020 生成 | Sisyphus |
