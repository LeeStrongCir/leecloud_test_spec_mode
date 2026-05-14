# TC-004: 验证点击搜索结果条目后的页面跳转

**优先级**: P1
**追溯来源**: `specs/002-console-search/spec.md#TC-004`
**宪章质量维度**: 正向场景 - 点击导航与路由跳转验证

## TC-004: 验证点击搜索结果条目后的页面跳转

**优先级**: P1
**追溯**: TC-004
**Related**: TC-002 (精确匹配), TC-005 (键盘导航跳转)

### 前置条件

- 用户已登录控制台（持有有效 JWT Cookie），停留在首页
- 搜索索引中包含"LECS主机"模块，关联关键词：["LECS", "LECS主机", "云服务器", "主机"]
- 系统处于正常可用状态，搜索 API 可访问

### data-testid 参考

| 标识符 | 元素 | 说明 |
|--------|------|------|
| `search-input` | `<input>` | 搜索输入框 |
| `search-dropdown` | `<div>` | 下拉结果容器 |
| `search-result-exact-compute-lecszhuye` | `<button>` | 精确匹配结果条目（matchType=exact, category=compute, name=lecs-zhuye） |

### 操作步骤与预期结果

| 步骤 | 操作 | 预期结果 |
|------|------|----------|
| 1 | 定位到搜索框元素 `[data-testid="search-input"]` | 搜索框存在且可见 |
| 2 | 在搜索框中输入 "LECS主机" | 输入框显示完整文本 "LECS主机" |
| 3 | 等待防抖超时（>300ms），等待下拉结果展示 | 下拉区域 `[data-testid="search-dropdown"]` 展开，包含 "LECS主机" 候选项 |
| 4 | 点击 `[data-testid="search-result-exact-compute-lecszhuye"]` 结果条目 | 点击事件触发 |
| 5 | 等待页面跳转完成 | 下拉区域 `[data-testid="search-dropdown"]` 收起 |
| 6 | 检查当前页面 URL | URL 变更为 `/console/lecs-hosts/list` |
| 7 | 等待新页面加载完成（HTTP 200） | 页面正常加载，无 404 或错误页 |
| 8 | 检查搜索框状态 | 搜索框处于未聚焦（unfocused）状态，下拉区域保持收起 |

### 验证点

- ✅ 点击结果条目后，下拉区域立即收起
- ✅ 浏览器 URL 正确变更为目标路由 `/console/lecs-hosts/list`
- ✅ 目标页面加载成功，无错误状态（404/500）
- ✅ 搜索框失去焦点，不再处于活跃输入状态
- ✅ 搜索结果条目使用 composite test-id 格式：`search-result-exact-compute-lecszhuye`

### 清理步骤

- 导航回首页或清除浏览器状态
