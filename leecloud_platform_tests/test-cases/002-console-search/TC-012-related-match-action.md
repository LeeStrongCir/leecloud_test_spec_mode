# TC-012: 验证关联匹配 - 操作动词输入

**优先级**: P2
**追溯来源**: `specs/002-console-search/spec.md#TC-012`
**自动化 IDs**: `search-input`, `search-dropdown`, `match-badge-associative`, `search-result-associative-action-createlecszhuye`
**手动/自动化**: Manual (可自动化)
**Feature**: 002-console-search
**Date**: 2026-05-14

---

## 前置条件

| # | 条件 | 验证方式 |
|---|------|----------|
| 1 | 用户已登录控制台（持有有效 JWT Cookie），停留在首页 | 检查页面 URL 及登录态 |
| 2 | 搜索索引中包含操作动词关联的入口："创建LECS主机"，关联关键词：["创建", "新建", "添加"] | 检查测试环境索引配置 |
| 3 | 系统处于正常可用状态，搜索 API 可访问 | 检查网络连通性 |
| 4 | 测试用户拥有创建 LECS 主机的操作权限 | 确认用户角色配置 |

---

## 测试步骤

| Step # | Action | Expected Result |
|--------|--------|-----------------|
| 1 | 定位到搜索框元素 `[data-testid="search-input"]` 并点击 | 搜索框获得焦点，占位文本消失 |
| 2 | 在搜索框中输入操作动词 "创建" | 输入框显示文本 "创建" |
| 3 | 等待防抖超时（>300ms），等待下拉结果展示 | 下拉区域 `[data-testid="search-dropdown"]` 展开，出现 "创建LECS主机" 候选项（操作入口） |
| 4 | 查看该候选项的匹配类型徽标 | 存在 `[data-testid="match-badge-associative"]` 元素，文本为 "关联匹配" |
| 5 | 点击 "创建LECS主机" 候选项 | 下拉收起，浏览器 URL 变更为创建 LECS 主机表单页路径（如 `/console/lecs-hosts/create`） |
| 6 | 等待页面加载完成 | 页面加载成功，显示创建 LECS 主机的表单，无 404 或错误页 |

---

## Element Location Strategy (data-testid)

| 元素 | data-testid | 元素类型 | 说明 |
|------|-------------|----------|------|
| 搜索输入框 | `search-input` | `<input>` | 主搜索文本输入框 |
| 下拉结果区域 | `search-dropdown` | `<div>` | 搜索结果下拉容器 |
| 关联匹配徽标 | `match-badge-associative` | `<span>` | "关联匹配"文字标签或图标 |
| 关联匹配结果项 | `search-result-associative-action-createlecszhuye` | `<button>` | 关联匹配-操作入口-创建LECS主机 |

### Test ID 命名规则说明

- 格式：`search-result-{matchType}-{category}-{name}`
- `matchType`: 匹配类型，关联匹配为 `associative`
- `category`: 分类 slugified（操作动词入口 → `action`）
- `name`: 名称 slugified（如"创建LECS主机" → `createlecszhuye`）

---

## 输入-预期结果对比表

| 输入内容 | 匹配策略 | 预期结果项 | 预期徽标 | 结果类型 | 预期行为 |
|----------|----------|-----------|---------|---------|---------|
| "创建" | 关联匹配 | "创建LECS主机" | "关联匹配" (`match-badge-associative`) | 操作入口（表单页） | 点击后跳转至创建 LECS 主机表单页 |

---

## Pass/Fail Criteria

### 通过标准

- [ ] Step 1: 搜索框成功获取焦点且可见
- [ ] Step 2: 输入框显示文本 "创建"
- [ ] Step 3: 下拉区域展开，"创建LECS主机" 出现于候选项列表中
- [ ] Step 4: 候选项条目内存在 `[data-testid="match-badge-associative"]`，显示 "关联匹配"
- [ ] Step 5: 点击结果后 URL 变更为创建表单页路径（如 `/console/lecs-hosts/create`）
- [ ] Step 6: 目标页面加载成功，显示创建表单

### 失败条件

- 搜索框无法获取焦点或输入异常
- 输入 "创建" 后下拉区域未展开或未出现 "创建LECS主机"
- 缺少 "关联匹配" 徽标或徽标显示为其他类型（如精确/模糊）
- 点击结果后未跳转或跳转至错误页面（如跳转至列表页而非创建页）
- 目标页面加载失败或表单未正确渲染
- 无权限用户看到该操作入口（权限过滤缺失）

---

## 版本历史

| 日期 | 版本 | 变更内容 | 变更人 |
|------|------|----------|--------|
| 2026-05-14 | v1.0 | 初始版本 - 基于 spec.md TC-012 生成 | Sisyphus |
