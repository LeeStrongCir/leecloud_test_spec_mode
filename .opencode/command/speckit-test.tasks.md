---
description: 根据可用的测试计划与设计方案，生成可执行、按依赖关系排序的 tasks.md。
handoffs: 
  - label: 测试一致性分析
    agent: speckit-test.analyze
    prompt: 运行项目测试分析以确保测试一致性
    send: true
  - label: 实施测试
    agent: speckit-test.implement
    prompt: 分阶段开始测试实施
    send: true
---

## 用户输入

```text
$ARGUMENTS
```

在继续之前，你 **必须** 考虑用户输入（如果不为空）。

## 概要

1. **设置**：从仓库根目录运行 `.specify/scripts/bash/setup-tasks.sh --json` 并解析 `FEATURE_DIR`, `TASKS_TEMPLATE`, 和 `AVAILABLE_DOCS` 列表。`FEATURE_DIR` 和 `TASKS_TEMPLATE` 在提供时必须为 absolute paths。`AVAILABLE_DOCS` 是 `FEATURE_DIR` 下可用文档的名称/相对路径列表（如 `research.md` 等）。对于参数中的单引号（如 "I'm Groot"），使用转义语法：`'I'\''m Groot'`（或尽可能使用双引号：`"I'm Groot"`）。

2. **加载测试计划与设计文档**：从 `FEATURE_DIR` 中读取：
   - **必需**：`plan.md`（测试策略、工具链、环境配置）、`spec.md`（测试场景、优先级）
   - **可选**：`research.md`（技术决策）
   - 注意：并非所有项目都有全部文档。根据现有可用的文档生成任务。

3. **执行任务生成工作流**：
   - 加载 `plan.md`，提取测试策略、工具链、环境配置、测试类型
   - **必须** 读取 `plan.md` 中"场景策略矩阵"表，获取每个场景的：
     - 测试类型 (`api`/`ui`/`hybrid`/`cli`)
     - 前置方式 (`api`/`ui`/`fixture`/`manual`)
     - 步骤方式 (`api`/`ui`/`mixed`)
     - Mock 策略 (`none`/`external-api`/`ui-backend`/`unittest.mock`/`playwright-route`)
     - 自动化框架 (`pytest+httpx`/`pytest+requests`/`playwright`/`playwright+requests`/`playwright+httpx`)
     - 测试文件路径（如 `tests/e2e/[###-feature]/test_sc01_main.py`）
     - 优先级（P0/P1/P2）
   - **必须** 读取 `plan.md` 中"各场景详细说明"章节，获取每个场景的前置数据构造方式、测试步骤流程、Mock 实现方式、验证点
   - 加载 `spec.md`，提取测试场景及其优先级（P0, P1, P2 等）
   - 如果 `research.md` 存在：提取技术决策以指导测试基础设施搭建任务
   - 按"测试用例编写 → 测试自动化代码编写 → 测试执行"三个阶段生成任务列表（见下方任务生成规则）
   - 生成依赖图：三个阶段之间严格串行，但每个阶段内部任务可并行 `[P]`
   - 为测试执行阶段提供并行执行示例
   - 验证任务完整性（每个场景有完整的用例覆盖、独立可验证）

4. **生成 tasks.md**：从上述 JSON 输出中读取 `TASKS_TEMPLATE` 并使用其结构。如果 `TASKS_TEMPLATE` 为空，回退至 `.specify/templates/tasks-template.md`。填充内容：
   - 正确的功能名称，来自 `plan.md`
   - **必须** 按 `plan.md` 场景策略矩阵中各场景生成任务，并为阶段 1 和阶段 2 注入类型标签：
     - **阶段 1** 每个场景任务: `[CASE-SC-XX] [TYPE:{type}] [SETUP:{setup}] [STEP:{step}] [MOCK:{mock}]`
     - **阶段 2** 每个场景任务: `[AUTO-SC-XX] [TYPE:{type}] [FRAMEWORK:{framework}] [MOCK:{mock}]`
     - **阶段 3** 每个场景任务: `[EVT-SC-XX]`（直接引用测试文件路径）
   - 阶段 1: 测试用例编写（按场景拆分，每个场景可并行 `[P]`，编写手工测试步骤和预期结果）
   - 阶段 2: 测试自动化代码编写（将阶段 1 中的用例编码为自动化脚本/框架，按场景分组可并行 `[P]`）
   - 阶段 3: 测试执行（执行自动化用例，每个用例彼此可并行 `[P]`）
   - 每个场景的任务描述 必须 引用 `plan.md` 中"各场景详细说明"的内容：前置数据构造方式、Mock 实现方式、验证点
   - 每个 阶段 包含：执行步骤、预期结果、验证标准
   - 所有任务必须遵循严格的 checklist 格式和标签规范（见下方任务生成规则）
   - 每个任务的明确路径（代码文件、数据文件、脚本等）
   - 依赖关系部分，展示三个阶段间严格串行关系，以及每个阶段内部的并行关系
   - 执行策略（MVP 范围优先，增量覆盖）

5. **报告**：输出生成的 `tasks.md` 路径和摘要：
   - 总任务数
   - 各阶段的任务数分布
   - 阶段 1、2、3 内识别的并行机会
   - 每个场景的独立验证标准
   - 建议的 MVP 范围（通常优先级最高的 P0 场景）
   - 格式校验：确认所有任务均遵循 checklist 格式（checkbox, ID, labels, paths）

用于任务生成的上下文：`ARGUMENTS`

生成的 `tasks.md` 必须可立即执行——每个任务必须足够具体，使得 LLM 可在无需额外上下文的情况下完成。

## 任务生成规则

**关键**: 任务 **必须** 按"测试用例编写 → 测试自动化代码编写 → 测试执行"三个阶段顺序组织。阶段1、2、3之间**严格串行**，但每个阶段**内部任务可并行 `[P]`**。

### 清单格式（必需）

每条任务 **必须** 严格遵循以下格式：

```text
- [ ] [TaskID] [P?] [LABEL] [TYPE-标签] 描述与文件路径
```

**格式组件**：

1. **复选框**：始终以 `- [ ]` 开头（markdown 复选框）
2. **任务 ID**：顺序编号（T001, T002, T003…）按执行顺序
3. **[P] 标记**：在任务可并行化时包含。阶段 1、2、3 内部的同层级任务可并行标记 `[P]`
4. **[LABEL] 标签**：各阶段使用不同的标签前缀
   - 阶段 1（测试用例编写）：`[CASE-SC-01]`, `[CASE-SC-02]` 等（对应 spec.md 中的测试场景）
   - 阶段 2（自动化代码）：`[AUTO-SC-01]`, `[AUTO-SC-02]` 等
   - 阶段 3（测试执行）：`[EVT-SC-01]`, `[EVT-SC-02]` 等（同场景的多个用例可并行标记 `[P]`）
5. **[TYPE-标签]**（阶段 1 和阶段 2 必须包含）：
   - **阶段 1 任务**：`[TYPE:{type}] [SETUP:{setup}] [STEP:{step}] [MOCK:{mock}]`
     - 值来自 `plan.md` 场景策略矩阵对应列
   - **阶段 2 任务**：`[TYPE:{type}] [FRAMEWORK:{framework}] [MOCK:{mock}]`
     - 值来自 `plan.md` 场景策略矩阵对应列
   - **阶段 3 任务**：不包含 TYPE 标签，直接引用测试文件路径
6. **描述**：清晰的动作描述，包含准确的文件路径，并引用 plan.md 中该场景的详细说明（前置数据、Mock 实现、验证点）

**示例**：

- ✅ 正确：`- [ ] T001 [P] [CASE-SC-01] [TYPE:api] [SETUP:api] [STEP:api] [MOCK:unittest.mock] 在 docs/test-scenarios/sc-01.md 中为 SC-01 编写 API 测试步骤`
- ✅ 正确：`- [ ] T005 [P] [AUTO-SC-01] [TYPE:api] [FRAMEWORK:pytest+httpx] [MOCK:unittest.mock] 在 tests/integration/test_sc01_api.py 中编写自动化 API 测试`
- ✅ 正确：`- [ ] T006 [P] [CASE-SC-02] [TYPE:hybrid] [SETUP:api] [STEP:ui] [MOCK:none] 在 docs/test-scenarios/sc-02.md 中为 SC-02 编写混合测试步骤`
- ✅ 正确：`- [ ] T010 [P] [AUTO-SC-02] [TYPE:hybrid] [FRAMEWORK:playwright+requests] [MOCK:none] 在 tests/e2e/test_sc02_ui.py 中编写 Playwright 自动化测试`
- ✅ 正确：`- [ ] T015 [P] [EVT-SC-01] 执行 tests/integration/test_sc01_api.py 并记录结果`
- ❌ 错误：`- [ ] 创建测试`（缺少任务ID、标签、文件路径）
- ❌ 错误：`- [ ] T001 [CASE-SC-01] 编写测试`（缺少类型标签和文件路径）
- ❌ 错误：`- [ ] T001 [P] [AUTO-SC-01] 编写测试在 test.py`（缺少 TYPE/FRAMEWORK 标签）

### 任务组织


1. **阶段 1: 测试用例编写（阶段间串行，场景间可并行 `[P]`）**：
   - 为每个测试场景编写手工测试步骤
   - **必须** 从 `plan.md` 场景策略矩阵读取该场景的 `type`、`setup`、`step`、`mock`，注入为 `[TYPE:{type}] [SETUP:{setup}] [STEP:{step}] [MOCK:{mock}]`
   - 每个步骤包含：前置条件、操作步骤、预期结果
   - 不同场景的测试用例可并行 `[P]` 编写，同一场景内串行
   - 标记每个用例的优先级（P0~P3）和宪章质量维度
   - 如果该场景有数据依赖，明确数据准备步骤

2. **阶段 2: 测试自动化代码编写（阶段间串行，场景间可并行 `[P]`）**：
   - 将阶段 1 中的手工用例编码为自动化测试脚本
   - **必须** 从 `plan.md` 场景策略矩阵读取该场景的 `type`、`framework`、`mock`，注入为 `[TYPE:{type}] [FRAMEWORK:{framework}] [MOCK:{mock}]`
   - **必须** 从 `plan.md` "各场景详细说明"中读取前置数据构造方式、Mock 实现方式、验证点，写入任务描述
   - 按场景分组，每个场景的自动化用例可并行 `[P]` 编写
   - 使用 plan.md 中指定的测试框架组合
   - 测试脚本放置于 `tests/` 目录（`tests/integration/` 或 `tests/e2e/` 按测试类型区分），fixture 和 Mock 数据放置于 `fixtures/`

4. **阶段 3: 测试执行（阶段间串行，用例间可并行 `[P]`）**：
   - 所有自动化用例彼此独立可并行执行
   - 每个用例执行结果必须记录于测试报告中
   - 失败用例必须产出测试事件报告（Test Incident Report）
   - 所有用例执行完成后执行回归验证

### 阶段结构

- **阶段 1**: 测试用例编写（阶段间串行 —— 阻塞 阶段 2，内部按场景可并行 `[P]`）
- **阶段 2**: 测试自动化代码编写（阶段间串行 —— 阻塞 阶段 3，内部按场景可并行 `[P]`）
- **阶段 3**: 测试执行（阶段间串行 —— 每个自动化用例彼此可并行 `[P]`）

```
阶段 1: [P] CASE-SC-01 ─┐
       [P] CASE-SC-02 ──┼──→ 全部完成
       [P] CASE-SC-03 ─┘
                        ↓
阶段 2: [P] AUTO-SC-01 ─┐
       [P] AUTO-SC-02 ──┼──→ 全部完成
       [P] AUTO-SC-03 ─┘
                        ↓
阶段 3: [P] EVT-SC-01 ─┐
       [P] EVT-SC-02 ──┼──→ 全部完成
       [P] EVT-SC-03 ─┘
```
