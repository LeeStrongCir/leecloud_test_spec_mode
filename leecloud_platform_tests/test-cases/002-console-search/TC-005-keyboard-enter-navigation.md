# TC-005: 验证键盘导航（↓ + Enter）选中并跳转

> **Priority**: P1
> **Source**: spec.md TC-005 (用户故事 1 - TC-005)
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
| 2 | 在搜索框中输入"LECS" | 下拉区域展开，出现候选项列表，至少包含"LECS主机"候选项 |
| 3 | 按键盘 ↓ 键 1 次 | 首个候选项高亮（底色/背景色变化），表示当前选中状态；高亮项的 `aria-selected="true"` 属性或高亮 CSS 类（如 `.highlighted`）被应用 |
| 4 | 按 Enter 键确认选中 | 下拉区域收起，浏览器 URL 变更至高亮项对应的页面路径（如 `/console/lecs-hosts/list`） |
| 5 | 等待页面加载完成 | 目标页面加载成功，无 404 或错误页，搜索框恢复未聚焦状态 |

---

## Element Location Strategy (data-testid)

| 元素 | data-testid | 元素类型 | 说明 |
|------|-------------|----------|------|
| 搜索输入框 | `search-input` | `<input>` | 主搜索文本输入框，位于页面顶部导航栏，接收键盘输入 |
| 下拉结果区域 | `search-dropdown` | `<div>` | 搜索结果下拉容器，包含候选项列表 |
| 搜索结果项 | `search-result-{matchType}-{category}-{name}` | `<button>` | 每条候选结果项（复合 ID 格式：`search-result-{matchType}-{category}-{name}`，各段 slugified） |
| 首条结果项（示例） | `search-result-fuzzy-compute-lecszhuye` | `<button>` | 模糊匹配-计算资源分类-LECS主机，按 ↓ 键后该项应获得高亮背景色变化 |

### Test ID 命名规则说明

- 格式：`search-result-{matchType}-{category}-{name}`
- `matchType`: 匹配类型（`exact`, `fuzzy`, `associative`）
- `category`: 分类 slugified（如"计算资源" → `compute`）
- `name`: 名称 slugified（如"LECS主机" → `lecszhuye`）
- 示例：`search-result-fuzzy-compute-lecszhuye`

### 高亮样式验证

| 验证项 | 验证方式 |
|--------|----------|
| 背景色变化 | 高亮项的 `background-color` 或 `background` CSS 属性与非高亮项不同（如从 `transparent` 变为 `#e6f2ff` 或类似高亮色） |
| ARIA 属性 | 高亮项具有 `aria-selected="true"`，非高亮项为 `aria-selected="false"` 或无此属性 |
| CSS 类名 | 高亮项附加高亮 CSS 类（如 `.highlighted`、`.active`、`.selected`） |

---

## Pass/Fail Criteria

### 通过标准

- [ ] Step 1: 搜索框成功获取焦点，占位文本"搜索功能或资源..."可见
- [ ] Step 2: 输入"LECS"后下拉区域展开，候选项列表可见，至少包含"LECS主机"
- [ ] Step 3: 按 ↓ 键后首个候选项高亮显示（背景色变化、ARIA 属性或 CSS 类变化验证）
- [ ] Step 4: 按 Enter 键后下拉收起，浏览器 URL 变更至高亮项对应的页面路径
- [ ] Step 5: 目标页面加载成功，无 404 错误，搜索框恢复未聚焦状态

### 失败条件

- 搜索框无法获取焦点或占位文本不显示
- 输入"LECS"后下拉区域未展开或候选项列表为空
- 按 ↓ 键后无候选项高亮（无背景色变化、ARIA 属性未更新、无高亮 CSS 类）
- 按 Enter 键后下拉未收起或页面未跳转
- 跳转后页面加载失败（404 或错误页）
- 任何导致前端崩溃的异常行为

---

## 版本历史

| 日期 | 版本 | 变更内容 | 变更人 |
|------|------|----------|--------|
| 2026-05-14 | v1.0 | 初始版本 - 基于 spec.md TC-005 生成 | Sisyphus |
