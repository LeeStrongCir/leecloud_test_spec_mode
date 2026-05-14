# TC-002: 验证完整功能名输入时的精确匹配

**优先级**: P1
**追溯来源**: `specs/002-console-search/spec.md#TC-002`
**宪章质量维度**: 正向场景 - 精确匹配策略验证

## TC-002: 验证完整功能名输入时的精确匹配

**优先级**: P1
**追溯**: TC-002
**Related**: TC-001 (基础匹配), TC-003 (模糊匹配)

### 前置条件

- 用户已登录控制台（持有有效 JWT Cookie），停留在首页
- 搜索索引中包含"LECS主机"模块，关联关键词：["LECS", "LECS主机", "云服务器", "主机"]
- 系统处于正常可用状态，搜索 API 可访问

### data-testid 参考

| 标识符 | 元素 | 说明 |
|--------|------|------|
| `search-input` | `<input>` | 搜索输入框 |
| `match-badge-exact` | `<span>` | "精确匹配"徽标 |
| `search-result-exact-compute-lecszhuye` | `<button>` | 精确匹配结果条目（matchType=exact, category=compute, name=lecs-zhuye） |

### 操作步骤与预期结果

| 步骤 | 操作 | 预期结果 |
|------|------|----------|
| 1 | 定位到搜索框元素 `[data-testid="search-input"]` | 搜索框存在且可见 |
| 2 | 在搜索框中输入 "LECS主机" | 输入框显示完整文本 "LECS主机" |
| 3 | 等待防抖超时（>300ms），等待下拉结果展示 | 下拉区域 `[data-testid="search-dropdown"]` 展开 |
| 4 | 检查下拉结果中是否存在 `[data-testid="search-result-exact-compute-lecszhuye"]` 条目 | 条目存在，文本内容为 "LECS主机" |
| 5 | 检查首条结果是否为 "LECS主机" | 首条结果文本为 "LECS主机" |
| 6 | 检查该结果条目内是否存在 `[data-testid="match-badge-exact"]` 元素 | 存在 "精确匹配" 徽标，文本正确 |

### 验证点

- ✅ 输入完整功能名 "LECS主机" 后，首条结果为目标模块
- ✅ 首条结果标注 "精确匹配" 徽标（`match-badge-exact`）
- ✅ 结果条目使用 composite test-id 格式：`search-result-exact-compute-lecszhuye`
- ✅ 下拉区域在输入后自动展开（防抖后触发）

### 清理步骤

- 清空搜索框输入内容
- 等待下拉区域收起
