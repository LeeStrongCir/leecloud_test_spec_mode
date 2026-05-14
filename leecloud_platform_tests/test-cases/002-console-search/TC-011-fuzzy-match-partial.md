# TC-011: 验证模糊匹配 - 部分关键词输入

**优先级**: P2
**追溯来源**: `specs/002-console-search/spec.md#TC-011`
**自动化 IDs**: `search-input`, `search-dropdown`, `match-badge-fuzzy`, `search-result-fuzzy-compute-lecszhuye`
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
| 2 | 在搜索框中输入部分关键词 "云服" | 输入框显示文本 "云服" |
| 3 | 等待防抖超时（>300ms），等待下拉结果展示 | 下拉区域 `[data-testid="search-dropdown"]` 展开，出现 "LECS主机" 候选项 |
| 4 | 查看该候选项的匹配类型徽标 | 存在 `[data-testid="match-badge-fuzzy"]` 元素，文本为 "模糊匹配" |
| 5 | 检查 "LECS主机" 候选项中匹配子串的高亮 | 子串 "服" 在结果文本中以高亮样式显示（如背景色变化） |
| 6 | 点击该候选项 | 下拉收起，浏览器 URL 变更为 LECS 主机列表页路径（如 `/console/lecs-hosts/list`） |
| 7 | 等待页面加载完成 | 页面加载成功，无 404 或错误页 |

---

## Element Location Strategy (data-testid)

| 元素 | data-testid | 元素类型 | 说明 |
|------|-------------|----------|------|
| 搜索输入框 | `search-input` | `<input>` | 主搜索文本输入框 |
| 下拉结果区域 | `search-dropdown` | `<div>` | 搜索结果下拉容器 |
| 模糊匹配徽标 | `match-badge-fuzzy` | `<span>` | "模糊匹配"文字标签或图标 |
| 模糊匹配结果项 | `search-result-fuzzy-compute-lecszhuye` | `<button>` | 模糊匹配-计算资源-LECS主机 |
| 高亮子串 | `[class*="highlight"]` 或 `<mark>` | `<mark>`/`<span>` | 匹配子串 "服" 的视觉高亮元素 |

---

## 输入-预期结果对比表

| 输入内容 | 匹配策略 | 预期结果项 | 预期徽标 | 高亮子串 | 预期行为 |
|----------|----------|-----------|---------|---------|---------|
| "云服" | 模糊匹配 | "LECS主机" | "模糊匹配" (`match-badge-fuzzy`) | "服" | 点击后跳转至 LECS 主机列表页 |

---

## Pass/Fail Criteria

### 通过标准

- [ ] Step 1: 搜索框成功获取焦点且可见
- [ ] Step 2: 输入框显示文本 "云服"
- [ ] Step 3: 下拉区域展开，"LECS主机" 出现于候选项列表中
- [ ] Step 4: 候选项条目内存在 `[data-testid="match-badge-fuzzy"]`，显示 "模糊匹配"
- [ ] Step 5: 候选项文本中 "服" 子串以高亮样式渲染
- [ ] Step 6: 点击结果后 URL 变更为 LECS 主机列表页路径
- [ ] Step 7: 目标页面加载成功

### 失败条件

- 搜索框无法获取焦点或输入异常
- 输入 "云服" 后下拉区域未展开或未出现 "LECS主机"
- 缺少 "模糊匹配" 徽标或徽标显示为其他类型
- 匹配子串 "服" 未高亮显示
- 点击结果后未跳转或跳转至错误页面
- 目标页面加载失败

---

## 版本历史

| 日期 | 版本 | 变更内容 | 变更人 |
|------|------|----------|--------|
| 2026-05-14 | v1.0 | 初始版本 - 基于 spec.md TC-011 生成 | Sisyphus |
