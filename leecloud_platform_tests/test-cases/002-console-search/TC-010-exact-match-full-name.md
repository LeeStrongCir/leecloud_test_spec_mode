# TC-010: 验证精确匹配 - 完整功能名输入

**优先级**: P2
**追溯来源**: `specs/002-console-search/spec.md#TC-010`
**自动化 IDs**: `search-input`, `search-dropdown`, `match-badge-exact`, `search-result-exact-compute-lecszhuye`
**手动/自动化**: Manual (可自动化)
**Feature**: 002-console-search
**Date**: 2026-05-14

---

## 前置条件

| # | 条件 | 验证方式 |
|---|------|----------|
| 1 | 用户已登录控制台（持有有效 JWT Cookie），停留在首页 | 检查页面 URL 及登录态 |
| 2 | 搜索索引中包含"LECS主机"模块，关联关键词：["LECS", "LECS主机", "云服务器", "主机"] | 检查测试环境索引配置 |
| 3 | 系统处于正常可用状态，搜索 API 可访问 | 检查网络连通性 |

---

## 测试步骤

| Step # | Action | Expected Result |
|--------|--------|-----------------|
| 1 | 定位到搜索框元素 `[data-testid="search-input"]` 并点击 | 搜索框获得焦点，占位文本消失 |
| 2 | 在搜索框中输入完整功能名 "LECS主机" | 输入框显示完整文本 "LECS主机" |
| 3 | 等待防抖超时（>300ms），等待下拉结果展示 | 下拉区域 `[data-testid="search-dropdown"]` 展开，首条结果为 "LECS主机" |
| 4 | 查看首条结果的匹配类型徽标 | 存在 `[data-testid="match-badge-exact"]` 元素，文本为 "精确匹配" |
| 5 | 点击 "LECS主机" 结果条目 | 下拉收起，浏览器 URL 变更为对应功能页面路径（如 `/console/lecs-hosts/list`） |
| 6 | 等待页面加载完成 | 页面加载成功，无 404 或错误页 |

---

## Element Location Strategy (data-testid)

| 元素 | data-testid | 元素类型 | 说明 |
|------|-------------|----------|------|
| 搜索输入框 | `search-input` | `<input>` | 主搜索文本输入框，位于页面顶部导航栏 |
| 下拉结果区域 | `search-dropdown` | `<div>` | 搜索结果下拉容器 |
| 精确匹配徽标 | `match-badge-exact` | `<span>` | "精确匹配"文字标签或图标 |
| 精确匹配结果项 | `search-result-exact-compute-lecszhuye` | `<button>` | 精确匹配-计算资源-LECS主机（格式：`search-result-{matchType}-{category}-{name}`） |

### Test ID 命名规则说明

- 格式：`search-result-{matchType}-{category}-{name}`
- `matchType`: 匹配类型（`exact`, `fuzzy`, `associative`）
- `category`: 分类 slugified（如"计算资源" → `compute`）
- `name`: 名称 slugified（如"LECS主机" → `lecszhuye`）

---

## 输入-预期结果对比表

| 输入内容 | 匹配策略 | 预期首条结果 | 预期徽标 | 预期行为 |
|----------|----------|-------------|---------|---------|
| "LECS主机" | 精确匹配 | "LECS主机" | "精确匹配" (`match-badge-exact`) | 点击后跳转至 LECS 主机列表页 |

---

## Pass/Fail Criteria

### 通过标准

- [ ] Step 1: 搜索框成功获取焦点且可见
- [ ] Step 2: 输入框显示完整文本 "LECS主机"
- [ ] Step 3: 下拉区域展开，首条结果文本为 "LECS主机"
- [ ] Step 4: 首条结果条目内存在 `[data-testid="match-badge-exact"]`，显示 "精确匹配"
- [ ] Step 5: 点击结果后 URL 变更为目标路由路径
- [ ] Step 6: 目标页面加载成功，无错误

### 失败条件

- 搜索框无法获取焦点或输入异常
- 输入 "LECS主机" 后下拉区域未展开或未出现目标结果
- 首条结果不是 "LECS主机"
- 缺少 "精确匹配" 徽标或徽标文本错误
- 点击结果后未跳转或跳转至错误页面
- 目标页面加载失败（404/500）

---

## 版本历史

| 日期 | 版本 | 变更内容 | 变更人 |
|------|------|----------|--------|
| 2026-05-14 | v1.0 | 初始版本 - 基于 spec.md TC-010 生成 | Sisyphus |
