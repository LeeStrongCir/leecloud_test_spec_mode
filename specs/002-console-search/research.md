# 研究记录：Console Search 控制台搜索

> **版本**: `002-console-search`
> **创建日期**: 2026-05-14
> **目的**: 解决 spec.md 中覆盖缺口（GAP-001~GAP-004）和计划中的未知技术选型

---

## 研究项 1：搜索 API 契约格式

### GAP 关联：GAP-002（搜索 API 的请求格式未明确）

**决策**: 使用 `POST /api/console/search`，请求体为 JSON 格式

**理由**:
- AWS Resource Explorer、Google Cloud Asset Inventory、IBM Cloud Global Search 均使用 POST 作为搜索端点
- 搜索操作非幂等资源检索，而是查询操作，可携带复杂参数体
- POST 避免 URL 长度限制，干净承载结构化参数
- 适用于未来扩展（分页 token、过滤器组合）

**请求格式**:
```json
POST /api/console/search
{
  "keywords": "LECS主机",
  "limit": 10
}
```

**响应格式**:
```json
{
  "total": 3,
  "items": [
    {
      "id": "lecs-instance",
      "name": "LECS主机管理",
      "matchType": "exact",
      "matchedKeywords": ["LECS主机"],
      "category": "compute",
      "route": "/console/lecs-hosts/list"
    }
  ]
}
```

**考虑的替代方案**:
- `GET /api/console/search?q=xxx` — 简单但限制 URL 长度，不适合扩展过滤参数
- `POST` 仍是行业标准

**对测试计划的影响**: 更新 TC-API-001 为 POST 格式，MSW handler 使用 `http.post` 拦截

---

## 研究项 2：搜索索引数据结构

### GAP 关联：GAP-001（搜索索引数据的具体结构字段未知）

**决策**: 采用扁平数组结构，每项包含 `id`, `name`, `keywords[]`, `category`, `route`, `matchType`, `permissions[]`, `actions[]`

**理由**:
- 云控制台模块搜索规模约 20-50 个条目，扁平 JSON 数组加载一次约 10KB
- 每个模块注册式声明（模块启动时向索引注册），结构清晰可扩展
- `actions[]` 字段支撑"关联匹配"（操作动词匹配）
- `permissions[]` 字段支撑权限过滤
- `keywords[]` 字段支撑多别名/同义词搜索

**索引 Schema**:
```typescript
interface SearchItem {
  id: string;                   // "lecs-instance"
  name: string;                 // "LECS主机管理"
  keywords: string[];           // ["LECS", "主机", "云主机", "VM"]
  category: string;             // "compute" | "storage" | "network"
  route: string;                // "/console/lecs-hosts/list"
  permissions: string[];        // ["compute:read"]
  actions?: {                   // 关联匹配支持
    label: string;              // "创建主机"
    action: string;             // "create"
    route: string;              // "/console/lecs-hosts/create"
  }[];
}
```

**考虑的替代方案**:
- 服务端索引（PostgreSQL full-text / Elasticsearch）— 对 20-50 条目来说过度设计
- 客户端 Fuse.js 索引 — 轻量且完全满足需求规模

**对测试计划的影响**: MSW mock 数据需符合此 schema，权限过滤测试基于 `permissions[]` 字段

---

## 研究项 3：匹配算法策略

### GAP 关联：GAP-003（匹配算法的具体相似度阈值未定义）

**决策**: 推荐客户端 Fuse.js 作为匹配引擎，基于 score 阈值区分三种匹配类型

**理由**:
- 20-50 条目规模完全适合客户端内存搜索，无需服务端基础设施
- Fuse.js Bitap 算法天然支持模糊匹配，可通过阈值精确控制匹配严格度
- 零网络延迟，搜索即时响应（远小于 500ms 目标）

**匹配类型与阈值映射**:
| 匹配类型 | 判定条件 | Fuse.js score |
|----------|----------|---------------|
| 精确匹配 | query 字符串等于 name 或 keywords 中任意项 | score = 0 |
| 模糊匹配 | 部分文字在 name/keywords/description 中匹配 | 0 < score < 0.3 |
| 关联匹配 | query 匹配 actions[].label 或 actions[].action | score ≥ 0.3 且命中 action 字段 |

**Fuse.js 推荐配置**:
```typescript
{
  keys: [
    { name: "name", weight: 3 },
    { name: "keywords", weight: 2 },
    { name: "description", weight: 1 },
    { name: "actions.label", weight: 1.5 },
  ],
  threshold: 0.3,
  includeMatches: true,       // 用于高亮渲染
  ignoreLocation: true,       // 任意位置匹配
  minMatchCharLength: 2,      // 过滤单字符噪声
  useExtendedSearch: true,    // 支持 =精确、'包含、^前缀 操作符
}
```

**考虑的替代方案**:
- 服务端 Elasticsearch — 杀鸡用牛刀，运维成本高
- 纯字符串 includes 匹配 — 不够智能，缺少模糊/同音容错
- Trie 前缀树 — 仅支持前缀匹配，不满足模糊需求

**对测试计划的影响**: 
- 集成测试中 MSW 可模拟后端响应（含 matchType 标签），无需真实运行 Fuse.js
- spec.md 中的 TC-002/TC-003/TC-010/TC-011/TC-012 直接验证 matchType 字段
- 后端交付后，通过 E2E 验证实际匹配行为

---

## 研究项 4：搜索记录持久化策略

### GAP 关联：GAP-004（搜索记录的过期策略未定义）

**决策**: 搜索历史记录存储在 `localStorage` 中，按用户维度，每个用户最多保留 3 条

**理由**:
- 需求原文假设章节已明确："搜索历史记录存储在用户浏览器的 localStorage 中"
- localStorage 是浏览器原生 API，无需额外依赖
- 用户清除浏览器缓存后自动消失，无需服务端清理
- 跨标签页共享（符合用户直觉）
- 3 条上限在 spec 中已固定为功能需求（FR-010）

**存储格式**:
```json
// localStorage key: "console_search_history"
// value: JSON string
[
  { "keyword": "LECS", "timestamp": 1715674800000 },
  { "keyword": "存储卷", "timestamp": 1715674700000 },
  { "keyword": "网络配置", "timestamp": 1715674600000 }
]
```

**更新策略**: LRU（最近使用优先）— 新搜索插入首位，超过 3 条时移除最旧的一条

**跨会话行为**: localStorage 持久化，清除 Cookie/缓存后清空。不关联登录态（不同用户在同一浏览器共享同一份历史记录）

**注意**: 需求提到"按用户维度存储"但 localStorage 不区分用户。若需严格的用户隔离，可改为 `localStorage` key 包含 userId（如 `console_search_history_user_{userId}`）。这是唯一可能偏离 spec 假设的场景。

**考虑的替代方案**:
- `sessionStorage` — 标签页关闭即失，不符合"持久化"预期
- 服务端存储 — 过度设计，且无法离线使用
- IndexedDB — 容量更大但对 3 条字符串来说杀鸡用牛刀

**对测试计划的影响**: 
- 集成测试中 mock `window.localStorage`，每个 `beforeEach` 清空
- TC-023 验证 LRU 更新逻辑（第 4 条插入，第 1 条被移除）

---

## 研究项 5：Phase 2 服务端搜索可行性

**决策**: Phase 1 先采用客户端方案，Phase 2 按需升级为服务端

**理由**:
- 当模块数 < 500 时，客户端搜索在性能、成本、维护上全面优于服务端
- 服务端搜索需要的场景（动态权限过滤、用户级资源搜索、搜索分析）目前不在 spec 范围内
- 当用户资源搜索（主机名、存储卷名）上线时，服务端搜索成为必要

**Phase 2 升级触发条件**:
- 索引规模超过 500 条目
- 需要精确的动态 RBAC 权限过滤（客户端可预计算的场景不足以覆盖）
- 用户资源搜索（非模块目录搜索）

**对测试计划的影响**: 当前计划仅覆盖 Phase 1 客户端场景，Phase 2 单独出计划
