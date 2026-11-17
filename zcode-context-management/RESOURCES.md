# ZCode 上下文管理 Resources

## Knowledge

- 本地专题速查：reference/system-prompt-lifecycle.html。以同基线的 system-prompt-contract.md、prompt-snapshot.md、meta-user-context.md 为契约，并核对 ContextBuilder、dynamic-sections、context-refresh、context 初始化与压缩重读、turn-loop、system-reminder/source 和请求投影，解释默认主会话的组成与生命周期。

- 本地一手实现：D:/GitHub/ZCode，版本 `fec975905a2abd4c07e35c40d51fa097a2258ec9`，核实日期 2026-11-17。已运行工作区新鲜度检查，main 与 origin/main 同步，读取时无工作区改动；未以此声称已核对远程最新版本。
  用于核对信息进入模型请求的路径、压缩与恢复边界。用户不需要阅读源码；此索引供教师维护事实依据。
- [Anthropic：Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
  一手服务商文档，解释前缀复用和缓存 token；用于区分“节省重复计算”和“缩小模型输入”。2026-11-17 实际访问返回 200。只引用通用关系，不把服务商特有规则写成 ZCode 通用行为。
- [Anthropic：Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
  一手概念背景，用于理解为何选择有限、相关的工作材料。2026-11-17 实际访问返回 200。不是 ZCode 实现的事实依据。
- [Anthropic：Manage tool context](https://platform.claude.com/docs/en/agents-and-tools/tool-use/manage-tool-context)
  官方文档并列讨论延迟工具发现、程序化调用、缓存和清理工具结果；用于按输入瓶颈选机制，而不是把所有问题都交给压缩。具体能力和 API 属于 Claude，不能直接当作任意 Harness 的配置建议。
- [Anthropic：Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows)
  官方说明对话、工具与思考等如何参与其模型上下文；用于提醒“模型请求与窗口计算是服务商/模型相关”。ZCode 等其他 Harness 必须核对各自目标模型口径。
- 本地实践速查：`reference/context-map.html#optimization`
  将实际请求检查、来源/容量分析、生命周期边界、按瓶颈选杠杆、回归验证整理成一条可复用的审查流程。该流程是综合方法，不是任一产品的官方标准。
- [既有 Harness 总览](../harness-agent/index.html)
  用于回看整个 Harness 的背景；其中历史版本信息不直接移用到本专题。

### ZCode 实现索引

以下路径相对 D:/GitHub/ZCode。手册中的 [1]–[16] 与下列索引对应。细粒度锚点与文件摘要见 [source-evidence.json](reference/source-evidence.json)。

| 标号 | 主要文件 | 解释的事实 |
| --- | --- | --- |
| 1 | `apps/zcode-cli/packages/core/src/context/builder.ts` | 系统前缀、meta user 内容分流；工具定义不镜像到 system prompt。 |
| 1 补充 | `apps/zcode-cli/packages/core/src/runtime/methods/context.ts` | 上下文来源、技能、记忆索引的初始化；子代理使用传入快照。 |
| 1 补充 | `apps/zcode-cli/packages/contracts/src/interfaces/context-source.port.ts`；`apps/zcode-cli/packages/adapters/src/context/index.ts` | 来源接口与 Node 实际读取实现的分离。 |
| 2 | `apps/zcode-cli/packages/core/src/agent/message-history.ts` | 内部消息、附件、来源元数据与工具调用关系。 |
| 3 | `apps/zcode-cli/packages/core/src/runtime/methods/context-refresh.ts` | 环境、模型、风格、指令、Git、日期公告；请求前比较与压缩后重宣告。 |
| 4 | `apps/zcode-cli/packages/core/src/runtime/methods/turn-loop.ts` | 输入收集 → microcompact → auto compact → 请求前公告 → 配套工具与消息准备。 |
| 5 | `apps/zcode-cli/packages/core/src/runtime/helpers/provider-request-messages.ts` | 内部条目到模型消息的投影，来源账本不直接发送。 |
| 5 补充 | `apps/zcode-cli/packages/core/src/runtime/helpers/runtime-provider-request-messages.ts` | 先决策工具暴露，再配套投影与工具清单；能力决定公告表达。 |
| 6 | `apps/zcode-cli/packages/core/src/compact/policy.ts` | 窗口兜底 200K，输出预留最多 21K，缓冲默认 13K；启用、历史足够、熔断等门槛。 |
| 7 | `apps/zcode-cli/packages/core/src/compact/microcompact.ts`；`apps/zcode-cli/packages/core/src/runtime/methods/microcompact.ts` | 清理旧工具结果而不调摘要模型；运行时要求 `enabled === true`。 |
| 8 | `apps/zcode-cli/packages/core/src/runtime/methods/compact-active.ts` | 摘要模型请求、选中近期段、重读与重宣告、持久化成功后替换历史。 |
| 8 补充 | `apps/zcode-cli/packages/core/src/runtime/helpers/compact.ts` | 新历史：前缀、前置公告、摘要、选中保留段、后置恢复项。 |
| 8 补充 | `apps/zcode-cli/packages/core/src/runtime/methods/compact-persistence.ts`；`apps/zcode-cli/packages/core/src/runtime/methods/context.ts` | 压缩状态持久化；指令重读与提交后采用新内容。 |
| 9 | `apps/zcode-cli/packages/core/src/runtime/methods/resume.ts` | 恢复读取状态、提示快照、有效历史；保留段与时间线锚点不同。 |
| 9 补充 | `apps/zcode-cli/packages/adapters/src/storage/session-store/sqlite-session-store.ts` | 会话存储实际由 adapter 承担。 |
| 10 | `apps/zcode-cli/packages/core/src/tool/search/exposure.ts`；`apps/zcode-cli/packages/core/src/context/sections/skills.ts` | 工具暴露由作用域、能力、发现状态决定；技能先提供元数据目录。 |
| 10 补充 | `apps/zcode-cli/packages/core/src/tool/handlers/skill.ts` | 使用技能与完整技能内容的加载路径，区别于初始目录。 |
| 11 | `apps/zcode-cli/packages/adapters/src/model/system-message-compat.ts` | 兼容协议出口合并开头多段 system 内容。 |
| 11 补充 | `apps/zcode-cli/packages/core/src/runtime/helpers/media-budget.ts` | 媒体能力与编码后体积预算是独立处理面。 |
| 12 | `apps/zcode-cli/packages/core/src/runtime/helpers/prompt-snapshot.ts` | 带存储的主会话、匹配模型、system 快照保存/恢复/压缩后清除；工具不快照。 |
| 13 | `apps/zcode-cli/docs/design/v2/memory/README.md` | 跨会话记忆与当前会话 compact 的分工；启用约束与产品入口差异。 |
| 13 补充 | `apps/zcode-cli/packages/core/src/memory/project-memory-retrieval-branch.ts`；`apps/zcode-cli/packages/core/src/context/sections/request-user-context.ts` | 当前语义召回开关为 false；记忆索引并入指令来源。 |
| 14 | `apps/zcode-cli/packages/core/src/subagent/context-builder.ts`；`apps/zcode-cli/packages/core/src/subagent/runner.ts` | 子代理独立构建基础上下文；任务、继承与结果传递由启动执行路径控制。 |
| 15 | `apps/zcode-cli/docs/design/v2/model/context-composition.md`；`apps/zcode-cli/packages/core/src/runtime/context-composition/classifier.ts` | 查询分类、估算与预演的契约及实际分类实现。 |
| 16 | 上方 Anthropic 缓存文档；ZCode 的 `provider-request-messages.ts` 与 `prompt-snapshot.ts` | 服务商缓存与本地快照的不同职责，不保证命中。 |

### 使用这些来源时的纪律

- 主手册的 16 项是教学归组，不声称源码只有 16 个模块或源码目录恰为该分层。
- 七步任务为虚构示意，不是抓包；压缩与恢复步骤展示普通请求的材料变化，不伪装成摘要请求的完整输入。
- 旧手册的十月审计基线不能直接证明十一月实现；本次发现环境、模型、日期公告与前缀快照等边界需按当前版本说明。
- 默认值、模型窗口、产品开关分开讲；尤其不能声称 microcompact、项目 Memory、语义召回均默认处于活跃路径。
- 分析顺序以用户任务实际发出的 provider request 为证据边界；Anthropic 文档用于方法启发，不能代替目标 harness/provider 的实测。
- 未验证所有异常恢复分支；手册解释正常主线及明确的可选边界，不声称是全部状态机的形式化规格。

## Wisdom (Communities)

本轮目标是概念理解与架构讲解，尚未提出社区交流需求。

## Gaps

用户尚未完成本专题练习，不能据此判断概念已经掌握。
