# TC-023: 验证历史记录上限为 3 条（LRU 淘汰策略）

> **Priority**: P3
> **Source**: spec.md TC-023 (用户故事 3 - TC-023)
> **Automation IDs**: `search-input`, `search-history-item-0`, `search-history-item-1`, `search-history-item-2`
> **Manual/Automated**: Manual (可自动化)
> **Feature**: 002-console-search
> **Date**: 2026-05-14

---

## 前置条件

| # | 条件 | 验证方式 |
|---|------|----------|
| 1 | 用户已登录控制台（持有有效 JWT Cookie），页面位于 http://localhost:3000 | 检查页面 URL 及登录态 |
| 2 | localStorage 中存在 3 条历史搜索记录：`["LECS", "存储卷", "网络配置"]`（按时间倒序排列） | 在浏览器 DevTools 中执行 `JSON.parse(localStorage.getItem('console_search_history'))`，返回数组 `["LECS", "存储卷", "网络配置"]` |
| 3 | 搜索索引中包含"安全组"模块及其关联关键词 | 检查测试环境索引配置 |
| 4 | 系统处于正常可用状态，搜索 API 可访问 | 检查网络连通性 |

---

## 测试步骤

| Step # | Action | Expected Result |
|--------|--------|-----------------|
| 1 | 在已有 3 条历史记录的环境下，在搜索框中输入"安全组"并触发搜索（按回车或等待防抖超时） | 搜索正常执行并返回"安全组"相关结果 |
| 2 | 等待搜索完成后，再次点击搜索框聚焦 | 下拉区域展开，展示历史记录 |
| 3 | 查看下拉历史记录内容与 localStorage 数据 | 下拉展示最新 3 条记录：["安全组", "LECS", "存储卷"]，最早的"网络配置"已被移除。localStorage 中 `console_search_history` 的值为 `["安全组", "LECS", "存储卷"]` |

---

## Element Location Strategy (data-testid)

| 元素 | data-testid | 元素类型 | 说明 |
|------|-------------|----------|------|
| 搜索输入框 | `search-input` | `<input>` | 主搜索文本输入框，位于页面顶部导航栏 |
| 历史记录项 - 第1条（最新） | `search-history-item-0` | `<div>` 或 `<button>` | 最新一条搜索历史记录，内容为 "安全组" |
| 历史记录项 - 第2条 | `search-history-item-1` | `<div>` 或 `<button>` | 第二条搜索历史记录，内容为 "LECS" |
| 历史记录项 - 第3条（最早） | `search-history-item-2` | `<div>` 或 `<button>` | 第三条搜索历史记录，内容为 "存储卷" |

### localStorage 数据验证

| 键名 | 预期值（执行第4次搜索后） | 数据类型 |
|------|--------------------------|----------|
| `console_search_history` | `["安全组", "LECS", "存储卷"]` | JSON 序列化的字符串数组 |

- 验证方式：在浏览器 DevTools Console 中执行：
  ```javascript
  JSON.parse(localStorage.getItem('console_search_history'))
  ```
- 预期输出：`["安全组", "LECS", "存储卷"]`
- 数组长度必须为 3，最早的数据 "网络配置" 已被淘汰

### Test ID 命名规则说明

- 历史记录项格式：`search-history-item-{index}`，index 从 0 开始，按时间倒序排列
- `search-history-item-0` 始终对应最新的搜索记录

---

## Pass/Fail Criteria

### 通过标准

- [ ] Step 1: 输入"安全组"后搜索正常执行，下拉展示搜索结果
- [ ] Step 2: 再次点击搜索框后下拉区域展开并展示历史记录
- [ ] Step 3: 下拉历史记录恰好为 3 条，不包含"网络配置"
- [ ] Step 3: 下拉历史记录的顺序为 "安全组" → "LECS" → "存储卷"（时间倒序）
- [ ] Step 3: localStorage 中 `console_search_history` 值为 `["安全组", "LECS", "存储卷"]`
- [ ] Step 3: localStorage 中历史记录数组长度严格为 3

### 失败条件

- 第 4 次搜索后历史记录数量超过 3 条
- "网络配置"仍然存在于历史记录中（未正确淘汰最早的记录）
- "安全组"未出现在历史记录中（新记录未保存）
- 历史记录顺序不符合时间倒序
- localStorage 中数据与 UI 展示不一致
- 搜索后历史记录数量少于 3 条（正常应有 3 条）
- 任何导致前端崩溃的异常行为

---

## 版本历史

| 日期 | 版本 | 变更内容 | 变更人 |
|------|------|----------|--------|
| 2026-05-14 | v1.0 | 初始版本 - 基于 spec.md TC-023 生成 | Sisyphus |
