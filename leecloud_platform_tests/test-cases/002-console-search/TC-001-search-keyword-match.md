# TC-001: 验证搜索关键词匹配与下拉结果展示

> **Priority**: P1
> **Source**: spec.md TC-001 (用户故事 1 - TC-001)
> **Automation IDs**: `search-input`, `search-dropdown`, `search-result-exact-compute-lecszhuye`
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
| 2 | 在搜索框中输入"LECS" | 下拉区域展开，出现"LECS主机"候选项 |
| 3 | 查看该候选项的渲染 | 文本中"LECS"部分高亮显示，显示分类标签"计算资源"，显示目标路径提示（如 `/console/lecs-hosts/list`） |

---

## Element Location Strategy (data-testid)

| 元素 | data-testid | 元素类型 | 说明 |
|------|-------------|----------|------|
| 搜索输入框 | `search-input` | `<input>` | 主搜索文本输入框，位于页面顶部导航栏 |
| 下拉结果区域 | `search-dropdown` | `<div>` | 搜索结果下拉容器，包含候选项列表 |
| 搜索结果项 | `search-result-exact-compute-lecszhuye` | `<button>` | 精确匹配-计算资源分类-LECS主机（复合 ID 格式：`search-result-{matchType}-{category}-{name}`，各段 slugified） |

### Test ID 命名规则说明

- 格式：`search-result-{matchType}-{category}-{name}`
- `matchType`: 匹配类型（`exact`, `fuzzy`, `associative`）
- `category`: 分类 slugified（如"计算资源" → `compute`）
- `name`: 名称 slugified（如"LECS主机" → `lecszhuye`）
- 示例：`search-result-exact-compute-lecszhuye`

---

## Pass/Fail Criteria

### 通过标准

- [ ] Step 1: 搜索框成功获取焦点，占位文本"搜索功能或资源..."可见
- [ ] Step 2: 输入"LECS"后下拉区域展开，"LECS主机"候选项出现在下拉列表中
- [ ] Step 3: "LECS"子串在候选项文本中高亮显示（视觉样式如背景色变化），分类标签"计算资源"可见，路径提示 `/console/lecs-hosts/list` 可见

### 失败条件

- 搜索框无法获取焦点或占位文本不显示
- 输入"LECS"后下拉区域未展开或未出现"LECS主机"候选项
- 候选项中"LECS"部分未高亮显示
- 分类标签"计算资源"缺失
- 目标路径提示缺失或路径不正确
- 任何导致前端崩溃的异常行为

---

## 版本历史

| 日期 | 版本 | 变更内容 | 变更人 |
|------|------|----------|--------|
| 2026-05-14 | v1.0 | 初始版本 - 基于 spec.md TC-001 生成 | Sisyphus |
