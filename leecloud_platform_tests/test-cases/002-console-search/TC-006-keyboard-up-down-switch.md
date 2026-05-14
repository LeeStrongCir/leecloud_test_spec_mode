# TC-006: 验证键盘 ↑/↓ 切换高亮

> **Priority**: P1
> **Source**: spec.md TC-006 (用户故事 1 - TC-006)
> **Automation IDs**: `search-input`, `search-dropdown`, `search-result-exact-compute-lecszhuye`, `search-result-fuzzy-compute-yunfuwuji`, `search-result-associative-compute-chuangjianlecszhuye`
> **Manual/Automated**: Manual (可自动化)
> **Feature**: 002-console-search
> **Date**: 2026-05-14

---

## 前置条件

| # | 条件 | 验证方式 |
|---|------|----------|
| 1 | 用户已登录控制台（持有有效 JWT Cookie），页面位于 http://localhost:3000 | 检查页面 URL 及登录态 |
| 2 | 搜索索引中包含至少 3 个候选项，例如："LECS主机"（精确匹配）、"云服务器"（模糊匹配）、"创建LECS主机"（关联匹配） | 检查测试环境索引配置 |
| 3 | 系统处于正常可用状态，搜索 API 可访问 | 检查网络连通性 |

---

## 测试步骤

| Step # | Action | Expected Result |
|--------|--------|-----------------|
| 1 | 将 Tab 焦点移动至顶部搜索框，或点击搜索框 | 搜索框获得焦点，显示占位文本"搜索功能或资源..." |
| 2 | 在搜索框中输入"LECS" | 下拉区域展开，展示至少 3 个候选项列表 |
| 3 | 按 ↓ 键 2 次 | 高亮从第 1 项向下移动 2 次，最终停留在第 3 项（若结果不足 3 项，则循环至首项或停在末项，视实现而定） |
| 4 | 按 ↑ 键 1 次 | 高亮从第 3 项向上回退至第 2 项 |
| 5 | 查看高亮样式变化 | 仅被高亮项具有背景色变化和非高亮项不同，同时仅被高亮项具有 `aria-selected="true"` 属性或高亮 CSS 类 |
| 6 | 按 Enter 键确认选中 | 下拉区域收起，浏览器 URL 变更至高亮项（第 2 项）对应的页面路径 |
| 7 | 等待页面加载完成 | 目标页面加载成功，无 404 或错误页，搜索框恢复未聚焦状态 |

---

## Element Location Strategy (data-testid)

| 元素 | data-testid | 元素类型 | 说明 |
|------|-------------|----------|------|
| 搜索输入框 | `search-input` | `<input>` | 主搜索文本输入框，位于页面顶部导航栏，接收键盘输入 |
| 下拉结果区域 | `search-dropdown` | `<div>` | 搜索结果下拉容器，包含候选项列表 |
| 搜索结果项 | `search-result-{matchType}-{category}-{name}` | `<button>` | 每条候选结果项（复合 ID 格式：`search-result-{matchType}-{category}-{name}`，各段 slugified） |
| 第 1 项（示例） | `search-result-exact-compute-lecszhuye` | `<button>` | 精确匹配-计算资源-LECS主机，初始无高亮，按 ↓ 后高亮 |
| 第 2 项（示例） | `search-result-fuzzy-compute-yunfuwuji` | `<button>` | 模糊匹配-计算资源-云服务器，最终应被高亮并跳转 |
| 第 3 项（示例） | `search-result-associative-compute-chuangjianlecszhuye` | `<button>` | 关联匹配-计算资源-创建LECS主机，按 ↓↓ 后应被高亮 |

### Test ID 命名规则说明

- 格式：`search-result-{matchType}-{category}-{name}`
- `matchType`: 匹配类型（`exact`, `fuzzy`, `associative`）
- `category`: 分类 slugified（如"计算资源" → `compute`）
- `name`: 名称 slugified（如"LECS主机" → `lecszhuye`）
- 完整示例：`search-result-fuzzy-compute-yunfuwuji`

### 高亮样式验证

| 验证项 | 验证方式 |
|--------|----------|
| 背景色变化 | 被高亮项的 `background-color` 或 `background` CSS 属性与非高亮项不同（如从 `transparent` 变为 `#e6f2ff` 或类似高亮色） |
| ARIA 属性 | 被高亮项具有 `aria-selected="true"`，非高亮项为 `aria-selected="false"` 或无此属性 |
| CSS 类名 | 被高亮项附加高亮 CSS 类（如 `.highlighted`、`.active`、`.selected`） |
| 高亮唯一性 | 同一时刻仅有一项被高亮，其他项均无高亮样式 |

---

## Pass/Fail Criteria

### 通过标准

- [ ] Step 1: 搜索框成功获取焦点，占位文本"搜索功能或资源..."可见
- [ ] Step 2: 输入"LECS"后下拉区域展开，至少 3 个候选项可见
- [ ] Step 3: 按 ↓ 键 2 次后，高亮正确移动至第 3 项（背景色变化、ARIA 属性更新）
- [ ] Step 4: 按 ↑ 键 1 次后，高亮正确回退至第 2 项（背景色变化、ARIA 属性更新）
- [ ] Step 5: 高亮样式验证通过：仅高亮项有背景色变化和高亮 CSS 类/ARIA 属性
- [ ] Step 6: 按 Enter 键后下拉收起，浏览器 URL 变更至第 2 项对应的页面路径
- [ ] Step 7: 目标页面加载成功，无 404 错误，搜索框恢复未聚焦状态

### 失败条件

- 搜索框无法获取焦点或占位文本不显示
- 输入"LECS"后下拉区域未展开或候选项少于 3 个
- 按 ↓ 键后高亮未正确移动（位置错误或无视觉变化）
- 按 ↑ 键后高亮未正确回退
- 同时多个项被高亮（高亮不唯一）
- 按 Enter 键后未跳转至高亮项对应的页面
- 跳转后页面加载失败（404 或错误页）
- 任何导致前端崩溃的异常行为

---

## 版本历史

| 日期 | 版本 | 变更内容 | 变更人 |
|------|------|----------|--------|
| 2026-05-14 | v1.0 | 初始版本 - 基于 spec.md TC-006 生成 | Sisyphus |
