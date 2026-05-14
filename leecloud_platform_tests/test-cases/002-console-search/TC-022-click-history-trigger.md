# TC-022: 验证点击历史记录条目触发搜索

> **Priority**: P3
> **Source**: spec.md TC-022 (用户故事 3 - TC-022)
> **Automation IDs**: `search-input`, `search-history-item-0`, `search-history-item-1`, `search-history-item-2`, `search-dropdown`, `search-result-*`
> **Manual/Automated**: Manual (可自动化)
> **Feature**: 002-console-search
> **Date**: 2026-05-14

---

## 前置条件

| # | 条件 | 验证方式 |
|---|------|----------|
| 1 | 用户已登录控制台（持有有效 JWT Cookie），页面位于 http://localhost:3000 | 检查页面 URL 及登录态 |
| 2 | localStorage 中存在 3 条历史搜索记录：`["LECS", "存储卷", "网络配置"]`（按时间倒序排列） | 在浏览器 DevTools 中执行 `JSON.parse(localStorage.getItem('console_search_history'))`，返回数组且长度为 3 |
| 3 | 搜索索引中包含"存储卷"模块及其关联关键词 | 检查测试环境索引配置 |
| 4 | 系统处于正常可用状态，搜索 API 可访问 | 检查网络连通性 |

---

## 测试步骤

| Step # | Action | Expected Result |
|--------|--------|-----------------|
| 1 | 点击搜索框聚焦，等待历史展示 | 下拉区域展示 3 条历史记录，依次为 "LECS"、"存储卷"、"网络配置" |
| 2 | 点击第 2 条历史记录（"存储卷"，对应 `search-history-item-1`） | 搜索框填入"存储卷"关键词，下拉区域刷新为搜索"存储卷"的结果列表 |
| 3 | 验证 localStorage 中 `console_search_history` 的值 | "存储卷"应被更新为最新记录（移至数组首位），历史记录中仍包含该关键词 |

---

## Element Location Strategy (data-testid)

| 元素 | data-testid | 元素类型 | 说明 |
|------|-------------|----------|------|
| 搜索输入框 | `search-input` | `<input>` | 主搜索文本输入框，位于页面顶部导航栏 |
| 历史记录项 - 第1条 | `search-history-item-0` | `<div>` 或 `<button>` | 最新一条搜索历史记录，内容为 "LECS" |
| 历史记录项 - 第2条 | `search-history-item-1` | `<div>` 或 `<button>` | 第二条搜索历史记录，内容为 "存储卷" |
| 历史记录项 - 第3条 | `search-history-item-2` | `<div>` 或 `<button>` | 最早一条搜索历史记录，内容为 "网络配置" |
| 下拉结果区域 | `search-dropdown` | `<div>` | 搜索结果下拉容器，包含候选项列表 |
| 搜索结果项 | `search-result-*` | `<button>` | 搜索"存储卷"后返回的匹配结果项（复合 ID 格式：`search-result-{matchType}-{category}-{name}`） |

### Test ID 命名规则说明

- 历史记录项格式：`search-history-item-{index}`，index 从 0 开始，按时间倒序
- 搜索结果项格式：`search-result-{matchType}-{category}-{name}`，各段 slugified

---

## Pass/Fail Criteria

### 通过标准

- [ ] Step 1: 点击搜索框后下拉区域展示 3 条历史记录条目
- [ ] Step 2: 点击第 2 条历史记录后，搜索框的 value 变为 "存储卷"
- [ ] Step 2: 下拉区域从历史记录视图切换为搜索结果视图，展示"存储卷"的匹配结果
- [ ] Step 3: localStorage 中 `console_search_history` 更新后，"存储卷" 位于数组首位（或数组中仍存在）

### 失败条件

- 点击历史记录后搜索框未填入对应关键词
- 下拉区域未刷新为搜索结果（仍显示历史记录或为空）
- 搜索结果与"存储卷"关键词无关
- localStorage 中历史记录未正确更新
- 搜索框输入被清空或填入错误文本
- 任何导致前端崩溃的异常行为

---

## 版本历史

| 日期 | 版本 | 变更内容 | 变更人 |
|------|------|----------|--------|
| 2026-05-14 | v1.0 | 初始版本 - 基于 spec.md TC-022 生成 | Sisyphus |
