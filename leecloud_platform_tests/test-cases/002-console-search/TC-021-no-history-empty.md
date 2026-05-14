# TC-021: 验证无历史记录时的空态展示

> **Priority**: P3
> **Source**: spec.md TC-021 (用户故事 3 - TC-021)
> **Automation IDs**: `search-input`, `search-no-history`
> **Manual/Automated**: Manual (可自动化)
> **Feature**: 002-console-search
> **Date**: 2026-05-14

---

## 前置条件

| # | 条件 | 验证方式 |
|---|------|----------|
| 1 | 用户已登录控制台（持有有效 JWT Cookie），页面位于 http://localhost:3000 | 检查页面 URL 及登录态 |
| 2 | localStorage 中 **不存在** `console_search_history` 键，或其值为空数组 `[]` | 在浏览器 DevTools 中执行 `localStorage.getItem('console_search_history')`，返回 `null` 或 `"[]"` |
| 3 | 系统处于正常可用状态 | 检查网络连通性 |

---

## 测试步骤

| Step # | Action | Expected Result |
|--------|--------|-----------------|
| 1 | 在清除 localStorage 搜索历史的环境下，点击搜索框聚焦 | 下拉区域展开 |
| 2 | 查看下拉内容 | 显示"暂无搜索历史"提示文本，无其他条目 |

---

## Element Location Strategy (data-testid)

| 元素 | data-testid | 元素类型 | 说明 |
|------|-------------|----------|------|
| 搜索输入框 | `search-input` | `<input>` | 主搜索文本输入框，位于页面顶部导航栏 |
| 无历史空态提示 | `search-no-history` | `<div>` 或 `<p>` | 无搜索历史时的空态提示容器，包含文本"暂无搜索历史" |

### Test ID 命名规则说明

- `search-no-history`: 无搜索历史状态占位符，仅在 localStorage 中无任何历史记录时出现

---

## Pass/Fail Criteria

### 通过标准

- [ ] Step 1: 点击搜索框后下拉区域展开
- [ ] Step 2: 下拉区域中显示"暂无搜索历史"文本
- [ ] Step 2: 下拉区域中 **不显示** 任何历史记录条目或搜索结果项

### 失败条件

- 点击搜索框后下拉区域未展开
- 下拉区域中未显示"暂无搜索历史"文本
- 下拉区域中显示了历史记录条目（说明 localStorage 清理不彻底）
- 下拉区域中显示了空的或格式错误的条目
- 任何导致前端崩溃的异常行为

---

## 版本历史

| 日期 | 版本 | 变更内容 | 变更人 |
|------|------|----------|--------|
| 2026-05-14 | v1.0 | 初始版本 - 基于 spec.md TC-021 生成 | Sisyphus |
