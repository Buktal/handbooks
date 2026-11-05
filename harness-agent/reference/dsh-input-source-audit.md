# DeepSeek Harness 模型输入源码审计

基准：`86a402200d95fecef4529d969836f1fe13c6cb0d`，工作区 clean。本地当前源码；非测试 src 扩展点、模型调用及提供者出站投影；可选/实验插件按启用条件列出，不代表默认加载。

## 真实调用链

`SystemPrompt.section/context/tools/variable` → `SystemPrompt.assemble()` → `agent/pre-step` → `renderPrompt()` → `agent/request` / `prepareCall()` → `SystemPromptProjection.project()` / `RuntimeContextProjection` → Session 的 `system/message`、`user/message`、`developer/message`、`assistant/message`、`tool/result` → `Session.deriveMessages()` → `buildRequest()` 冻结 → `LlmRuntime.adapterStream()` → DeepSeek Messages / pi-ai adapter。

`sections` 是系统提示，`contexts` 是 user-role runtime snapshot，`tools` 独立 schema，`variables` 是插值表。不是“一整份所有东西都拼入 system_prompt”。

## 清单修正

- 旧清单的通用 developer_prompt 分组不能替代真实 developer/message 工具增删机制。
- GenerateOptions 没有 response_format/json_schema/tool_choice 顶层字段；结构化输出由 structured_output 工具实现。
- MCP resources 已有真实实现；MCP prompts/list/get 在本轮 src 查询未找到 runtime。
- audio/video 不在当前 ContentBlockMap；不要把语音转录 UI 当作 LLM 原生音频输入。
- CLI/TUI/desktop 等不属于输入结构；app:web-surface 在本仓实际贡献了系统指导和运行 URL，不能因为来自 UI 插件就删掉。
- system-reminder 是生产者自己的文本包装，不是提高角色权限；dsh 不复用 ZCode 31 项来源枚举。
- 独立 planning/verification/memory extraction/consolidation 请求未在本轮 dsh 模型调用入口发现，不标为已实现。
- 按插件 composition 和 agent scope 决定实际输入；未运行某 profile 不可断言全部在默认请求出现。

## PromptAssembly / 组装调用链

输入注册表四块和请求准入路径，属于组装机制，不是四条系统消息。

| 名称 | 中文说明 | 输入位置 | 启用条件 | 源码 |
|---|---|---|---|---|
| `sections` | 有序系统提示段。 | PromptAssembly | 所属插件已挂载且当前 agent scope 可见 | [packages/core/system-prompt/src/index.ts:124](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts:124) |
| `contexts` | 独立动态运行事实，输出为 user-role 快照。 | PromptAssembly | 所属插件已挂载且当前 agent scope 可见 | [packages/core/system-prompt/src/index.ts:124](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts:124) |
| `tools` | 当前作用域可见的工具定义。 | PromptAssembly | 所属插件已挂载且当前 agent scope 可见 | [packages/core/system-prompt/src/index.ts:124](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts:124) |
| `variables` | 用于 {{variable}} 插值的变量表。 | PromptAssembly | 所属插件已挂载且当前 agent scope 可见 | [packages/core/system-prompt/src/index.ts:124](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts:124) |
| `SystemPrompt.assemble` | 合并 global/scope 注册、排序并执行 waterfall。 | 组装机制 | 所属插件已挂载且当前 agent scope 可见 | [packages/core/system-prompt/src/index.ts:614](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts:614) |
| `system-prompt/assemble` | 插件可调整最终 assembly；complete section 最终重新强制生效。 | 组装机制 | 所属插件已挂载且当前 agent scope 可见 | [packages/core/system-prompt/src/index.ts:31](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts:31) |
| `renderPrompt` | 插值并以空行连接非空 sections。 | 组装机制 | 所属插件已挂载且当前 agent scope 可见 | [packages/core/system-prompt/src/index.ts:290](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts:290) |
| `renderContextSections / joinContextSections` | 命名事实渲染为 supersedes 语义的运行快照。 | 组装机制 | 所属插件已挂载且当前 agent scope 可见 | [packages/core/system-prompt/src/index.ts:314](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts:314) |
| `agent/pre-step` | 插件改写或拒绝当步输入。 | 组装机制 | 所属插件已挂载且当前 agent scope 可见 | [packages/core/agent-loop/src/agent.ts:275](D:/GitHub/Deepseek-Harness/packages/core/agent-loop/src/agent.ts:275) |
| `agent/request / prepareCall` | 解析路由和参数、固定 adapter 及真实模型能力。 | 组装机制 | 所属插件已挂载且当前 agent scope 可见 | [packages/core/agent-loop/src/agent.ts:564](D:/GitHub/Deepseek-Harness/packages/core/agent-loop/src/agent.ts:564) |
| `refreshContext` | 重试前刷新已接受运行事实；不重新执行 sections/tools assembly。 | 组装机制 | 所属插件已挂载且当前 agent scope 可见 | [packages/core/system-prompt/src/index.ts:582](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts:582) |
| `SystemPromptProjection.project` | 据 in-history/series 状态追加或替换系统消息。 | 组装机制 | 所属插件已挂载且当前 agent scope 可见 | [packages/core/agent-loop/src/runtime-context.ts:88](D:/GitHub/Deepseek-Harness/packages/core/agent-loop/src/runtime-context.ts:88) |
| `Session.deriveMessages` | 由当前 session surface 和纯消息投影派生完整历史。 | 组装机制 | 所属插件已挂载且当前 agent scope 可见 | [packages/core/session/src/index.ts:984](D:/GitHub/Deepseek-Harness/packages/core/session/src/index.ts:984) |
| `buildRequest` | 冻结 header、messages、tools、toolHistory，再发送。 | 组装机制 | 所属插件已挂载且当前 agent scope 可见 | [packages/core/agent-loop/src/agent.ts:616](D:/GitHub/Deepseek-Harness/packages/core/agent-loop/src/agent.ts:616) |
| `complete / suppressRuntimeContext` | complete persona 能取代其他 sections，且可关闭可选 runtime context；required context 保留。 | 组装机制 | 配置 complete 或 includeRuntimeContext=false | [packages/core/system-prompt/src/index.ts:653](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts:653) |
| `tools/pre-execute / tools/post-execute` | Cordis 插件可阻止执行、改写反馈并附加下一轮 context。 | 执行机制 / 结果回填 | 相应 listener 已注册 | [packages/core/tools/src/index.ts:154](D:/GitHub/Deepseek-Harness/packages/core/tools/src/index.ts:154) |
| `registerMessageProjection / imageOffloadProjection` | 纯消息投影重放 image/offload 决策；不直接修改原始日志。 | 历史投影 | 插件挂载并触发图像预算/上下文失败 | [packages/compaction/compaction-image-offload/src/index.ts:26](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-image-offload/src/index.ts:26) |

## SystemPrompt.section / 系统提示注册名

下列为真实 name；同名 global/scoped 覆盖项合并列来源，槽位枚举另列，不视为默认启用。

| 名称 | 中文说明 | 输入位置 | 启用条件 | 源码 |
|---|---|---|---|---|
| `ui:deliverable-file-references` | 交付物文件引用格式。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/client/ui-deliverables/src/index.ts:31](D:/GitHub/Deepseek-Harness/packages/client/ui-deliverables/src/index.ts:31) |
| `context:file-reference` | 本地文件引用与 read 使用说明。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/context/file-reference-local/src/index.ts:71](D:/GitHub/Deepseek-Harness/packages/context/file-reference-local/src/index.ts:71) |
| `harness:source` | 解释本地 Harness 源码位置的固定指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/context/harness-dev-context/src/index.ts:141](D:/GitHub/Deepseek-Harness/packages/context/harness-dev-context/src/index.ts:141) |
| `app:web-surface` | 解释当前网页界面指代的固定指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/context/harness-dev-context/src/index.ts:153](D:/GitHub/Deepseek-Harness/packages/context/harness-dev-context/src/index.ts:153) |
| `harness:identity` | Harness 身份开场。 | messages[].role=system | includeHarnessIdentity=true 且未被 complete persona 覆盖 | [packages/core/system-prompt/src/index.ts:450](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts:450) |
| `deployment:persona-prefix` | 部署或 preset 的角色前缀；可 complete 替换整份系统提示。 | messages[].role=system | 配置文本非空；scoped 同名覆盖 global | [packages/core/system-prompt/src/index.ts:456](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts:456)；[packages/preset/persona/src/index.ts:63](D:/GitHub/Deepseek-Harness/packages/preset/persona/src/index.ts:63)；[packages/subagent/subagent/src/child-agent.ts:211](D:/GitHub/Deepseek-Harness/packages/subagent/subagent/src/child-agent.ts:211) |
| `deployment:persona-suffix` | 部署或 preset 的角色后缀。 | messages[].role=system | 配置文本非空；scoped 同名覆盖 global | [packages/core/system-prompt/src/index.ts:462](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts:462)；[packages/preset/persona/src/index.ts:69](D:/GitHub/Deepseek-Harness/packages/preset/persona/src/index.ts:69) |
| `browser-use:stagehand-native` | 实验浏览器操作指导。 | messages[].role=system | 实验插件显式挂载，且贡献文本非空 | [packages/experimental/browser-use-stagehand-native/src/index.ts:191](D:/GitHub/Deepseek-Harness/packages/experimental/browser-use-stagehand-native/src/index.ts:191) |
| `computer-use:cua-driver-native` | 实验原生电脑操作指导。 | messages[].role=system | 实验插件显式挂载，且贡献文本非空 | [packages/experimental/computer-use-cua-driver-native/src/index.ts:132](D:/GitHub/Deepseek-Harness/packages/experimental/computer-use-cua-driver-native/src/index.ts:132) |
| `computer-use:dsh-cua` | 实验 CUA 电脑操作指导。 | messages[].role=system | 实验插件显式挂载，且贡献文本非空 | [packages/experimental/cua/src/index.ts:323](D:/GitHub/Deepseek-Harness/packages/experimental/cua/src/index.ts:323) |
| `team:policy` | 实验团队协作策略。 | messages[].role=system | 实验插件显式挂载，且贡献文本非空 | [packages/experimental/tool-agent-team/src/index.ts:173](D:/GitHub/Deepseek-Harness/packages/experimental/tool-agent-team/src/index.ts:173) |
| `tool:ralph` | ralph 工具使用指导。 | messages[].role=system | 实验插件显式挂载，且贡献文本非空 | [packages/experimental/tool-ralph/src/index.ts:405](D:/GitHub/Deepseek-Harness/packages/experimental/tool-ralph/src/index.ts:405) |
| `tool:session-query` | session-query 工具使用指导。 | messages[].role=system | 实验插件显式挂载，且贡献文本非空 | [packages/experimental/tool-session-query/src/index.ts:59](D:/GitHub/Deepseek-Harness/packages/experimental/tool-session-query/src/index.ts:59) |
| `tool:pty` | pty 工具使用指导。 | messages[].role=system | 实验插件显式挂载，且贡献文本非空 | [packages/experimental/tool-terminal/src/index.ts:159](D:/GitHub/Deepseek-Harness/packages/experimental/tool-terminal/src/index.ts:159) |
| `tool:edit` | edit 工具使用指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/fs/tool-fs/src/edit.ts:77](D:/GitHub/Deepseek-Harness/packages/fs/tool-fs/src/edit.ts:77) |
| `tool:read` | read 工具使用指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/fs/tool-fs/src/read.ts:69](D:/GitHub/Deepseek-Harness/packages/fs/tool-fs/src/read.ts:69) |
| `tool:write` | write 工具使用指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/fs/tool-fs/src/write.ts:63](D:/GitHub/Deepseek-Harness/packages/fs/tool-fs/src/write.ts:63) |
| `tool:glob` | glob 工具使用指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/fs/tool-fs-search/src/glob.ts:297](D:/GitHub/Deepseek-Harness/packages/fs/tool-fs-search/src/glob.ts:297) |
| `tool:grep` | grep 工具使用指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/fs/tool-fs-search/src/grep.ts:275](D:/GitHub/Deepseek-Harness/packages/fs/tool-fs-search/src/grep.ts:275) |
| `tool:goal` | goal 工具使用指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/goal/tool-goal/src/index.ts:189](D:/GitHub/Deepseek-Harness/packages/goal/tool-goal/src/index.ts:189) |
| `tool:jobs` | jobs 工具使用指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/jobs/tool-jobs/src/index.ts:251](D:/GitHub/Deepseek-Harness/packages/jobs/tool-jobs/src/index.ts:251) |
| `tool:lsp` | lsp 工具使用指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/lsp/tool-lsp/src/index.ts:102](D:/GitHub/Deepseek-Harness/packages/lsp/tool-lsp/src/index.ts:102) |
| `mcp:${server}` | MCP 服务器提供的已归因 instructions。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/mcp/mcp-client/src/server-context.ts:33](D:/GitHub/Deepseek-Harness/packages/mcp/mcp-client/src/server-context.ts:33) |
| `mcp-resource-servers` | 可用 MCP resource server 名称目录。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/mcp/mcp-resources/src/index.ts:60](D:/GitHub/Deepseek-Harness/packages/mcp/mcp-resources/src/index.ts:60) |
| `plan:policy` | 计划模式的操作策略。 | messages[].role=system | plan-mode 已挂载且当前会话计划模式开启 | [packages/plan/plan-mode/src/index.ts:216](D:/GitHub/Deepseek-Harness/packages/plan/plan-mode/src/index.ts:216) |
| `tool:bash` | bash 工具使用指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/shell/tool-bash/src/index.ts:251](D:/GitHub/Deepseek-Harness/packages/shell/tool-bash/src/index.ts:251) |
| `tool:pwsh` | pwsh 工具使用指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/shell/tool-pwsh/src/index.ts:266](D:/GitHub/Deepseek-Harness/packages/shell/tool-pwsh/src/index.ts:266) |
| `tool:structured_output` | 要求子智能体通过工具提交最终结构化结果。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/subagent/subagent/src/structured.ts:109](D:/GitHub/Deepseek-Harness/packages/subagent/subagent/src/structured.ts:109) |
| `tool:${toolName} [subagent]` | 可见子智能体工具的并行委派指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/subagent/tool-subagent/src/index.ts:368](D:/GitHub/Deepseek-Harness/packages/subagent/tool-subagent/src/index.ts:368) |
| `tool:web_fetch` | web_fetch 工具使用指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/web/tool-web/src/fetch.ts:448](D:/GitHub/Deepseek-Harness/packages/web/tool-web/src/fetch.ts:448) |
| `tool:web_search` | web_search 工具使用指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/web/tool-web/src/search.ts:315](D:/GitHub/Deepseek-Harness/packages/web/tool-web/src/search.ts:315) |
| `tool:${toolName} [workflow]` | 用户显式要求 workflow 时的多代理编排指导。 | messages[].role=system | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/workflow/tool-workflow/src/index.ts:326](D:/GitHub/Deepseek-Harness/packages/workflow/tool-workflow/src/index.ts:326) |
| `tools:ptc-only` | 明确 PTC 只能直接调用 run_code。 | messages[].role=system | effective mode=ptc | [packages/core/tools/src/index.ts:881](D:/GitHub/Deepseek-Harness/packages/core/tools/src/index.ts:881) |
| `tools:sdk` | 按可见工具生成的 PTC 编程 SDK。 | messages[].role=system | effective mode=ptc；必须有 PTC runtime | [packages/core/tools/src/index.ts:901](D:/GitHub/Deepseek-Harness/packages/core/tools/src/index.ts:901) |

## SystemPrompt.context / 运行快照注册名

运行事实进入 user/message，避免把进程路径和策略状态写进缓存系统前缀。

| 名称 | 中文说明 | 输入位置 | 启用条件 | 源码 |
|---|---|---|---|---|
| `harness:source` | 当前 Harness 源码的本地绝对路径。 | messages[].role=user / runtime-context | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/context/harness-dev-context/src/index.ts:147](D:/GitHub/Deepseek-Harness/packages/context/harness-dev-context/src/index.ts:147) |
| `app:web-surface` | 当前 Web GUI 的真实 URL。 | messages[].role=user / runtime-context | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/context/harness-dev-context/src/index.ts:159](D:/GitHub/Deepseek-Harness/packages/context/harness-dev-context/src/index.ts:159) |
| `team:identity` | 团队角色与成员身份；required。 | messages[].role=user / runtime-context | 实验插件显式挂载，且贡献文本非空 | [packages/experimental/tool-agent-team/src/index.ts:178](D:/GitHub/Deepseek-Harness/packages/experimental/tool-agent-team/src/index.ts:178) |
| `approval:policy` | 审批策略快照。 | messages[].role=user / runtime-context | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/interaction/user-approval/src/index.ts:163](D:/GitHub/Deepseek-Harness/packages/interaction/user-approval/src/index.ts:163) |
| `sandbox:policy` | 沙箱访问范围快照。 | messages[].role=user / runtime-context | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/sandbox/sandbox-policy/src/index.ts:142](D:/GitHub/Deepseek-Harness/packages/sandbox/sandbox-policy/src/index.ts:142) |
| `working-directory:current` | 当前工作目录快照；required。 | messages[].role=user / runtime-context | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/session/working-directory/src/index.ts:90](D:/GitHub/Deepseek-Harness/packages/session/working-directory/src/index.ts:90) |
| `subagent:delegation` | 子任务权限已冻结且不可扩张的说明。 | messages[].role=user / runtime-context | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/subagent/subagent/src/child-agent.ts:205](D:/GitHub/Deepseek-Harness/packages/subagent/subagent/src/child-agent.ts:205) |
| `tool:${toolName}:depth` | 递归已达上限时告知禁止继续委派。 | messages[].role=user / runtime-context | 所属插件已挂载、当前 scope 可见且渲染文本非空 | [packages/subagent/tool-subagent/src/index.ts:382](D:/GitHub/Deepseek-Harness/packages/subagent/tool-subagent/src/index.ts:382) |

## SystemPrompt.variable / 模板变量

变量只有被文本模板引用才变成提示文字。

| 名称 | 中文说明 | 输入位置 | 启用条件 | 源码 |
|---|---|---|---|---|
| `provider` | 当前 agent 的模型路由变量；model-selection waterfall 可覆盖。 | PromptAssembly.variables → {{provider}} | 所属插件已挂载且当前 agent scope 可见 | [packages/core/agent-loop/src/index.ts:389](D:/GitHub/Deepseek-Harness/packages/core/agent-loop/src/index.ts:389) |
| `model` | 当前 agent 的模型路由变量；model-selection waterfall 可覆盖。 | PromptAssembly.variables → {{model}} | 所属插件已挂载且当前 agent scope 可见 | [packages/core/agent-loop/src/index.ts:390](D:/GitHub/Deepseek-Harness/packages/core/agent-loop/src/index.ts:390) |

## ToolSchema / 工具定义与结果

内部执行定义与真正模型输入分开；PTC 与 native 分支不混列为同时发送。

| 名称 | 中文说明 | 输入位置 | 启用条件 | 源码 |
|---|---|---|---|---|
| `name` | 工具名称。 | tools[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/types.ts:109](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:109) |
| `description` | 工具说明。 | tools[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/types.ts:499](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:499) |
| `parameters` | 参数 JSON Schema。 | tools[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/types.ts:501](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:501) |
| `deferLoading` | 按提供者能力延迟加载的声明。 | tools[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/types.ts:497](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:497) |
| `native` | 以当前可见工具原生 schema 发送。 | tools[] | mode=native | [packages/core/tools/src/index.ts:1019](D:/GitHub/Deepseek-Harness/packages/core/tools/src/index.ts:1019) |
| `run_code` | PTC 唯一出站原生工具。 | tools[] | mode=ptc | [packages/core/tools/src/ptc.ts:325](D:/GitHub/Deepseek-Harness/packages/core/tools/src/ptc.ts:325) |
| `output.schema` | 工具结果结构供验证与 SDK 生成；不是原生工具的输出 schema 请求字段。 | 内部 / PTC SDK | 已注册工具 | [packages/core/tools/src/index.ts:1277](D:/GitHub/Deepseek-Harness/packages/core/tools/src/index.ts:1277)；[packages/core/tools/src/index.ts:1290](D:/GitHub/Deepseek-Harness/packages/core/tools/src/index.ts:1290) |
| `output.render` | 将结果 value 投影成模型能看到的 content blocks。 | tool/message.content | 工具执行结束 | [packages/core/tools/src/index.ts:1847](D:/GitHub/Deepseek-Harness/packages/core/tools/src/index.ts:1847) |
| `projectContent / finalizeContent` | 政策处理前后进行最终模型内容投影。 | tool/message.content | 工具定义提供对应钩子 | [packages/core/tools/src/index.ts:247](D:/GitHub/Deepseek-Harness/packages/core/tools/src/index.ts:247) |
| `additionalContexts / deferContext` | 工具执行附加 user 上下文进入后续请求。 | user/message | 流水线返回附加上下文 | [packages/core/tools/src/index.ts:432](D:/GitHub/Deepseek-Harness/packages/core/tools/src/index.ts:432) |
| `spill-policy` | 超长结果写外存，仅保留片段和读取位置。 | tool/message.content / user/message | 插件挂载且结果超预算 | [packages/spill/spill-policy/src/index.ts:133](D:/GitHub/Deepseek-Harness/packages/spill/spill-policy/src/index.ts:133) |
| `toolCallId / isError` | 结果关联调用，并标识错误。 | tool/message | 工具返回 | [packages/llm/llm/src/message.ts:173](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/message.ts:173) |

## Message / 消息与内容块

真实角色/块词汇；source 元数据不等于自动投进模型的文字。

| 名称 | 中文说明 | 输入位置 | 启用条件 | 源码 |
|---|---|---|---|---|
| `system` | 有效系统提示；支持时可追加后续更新。 | messages[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/message.ts:151](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/message.ts:151) |
| `developer` | 工具增删通知的内部消息角色。 | messages[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/message.ts:157](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/message.ts:157) |
| `user` | 直接用户输入及各 producer 附加上下文。 | messages[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/message.ts:162](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/message.ts:162) |
| `assistant` | 历史模型回复与工具请求。 | messages[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/message.ts:167](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/message.ts:167) |
| `tool` | 执行结果，关联 toolCallId。 | messages[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/message.ts:173](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/message.ts:173) |
| `TextBlock` | 文本正文。 | messages[].content[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/types.ts:62](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:62) |
| `ReasoningBlock` | 历史推理块；是否重放由 adapter 决定。 | messages[].content[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/types.ts:68](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:68) |
| `ImageBlock` | 图像附件；按模型能力发送图像或占位文字。 | messages[].content[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/types.ts:79](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:79) |
| `FileBlock` | 文件附件；始终转换为包含名称、大小、只读路径的文字 handle。 | messages[].content[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/types.ts:98](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:98) |
| `ToolCallBlock` | 工具调用的 id、name 和原始 arguments JSON。 | messages[].content[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/types.ts:105](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:105) |
| `ToolAdditionBlock` | 根据历史 request header 激活新增工具。 | messages[].content[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/types.ts:115](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:115) |
| `ToolRemovalBlock` | 撤销已存在的工具。 | messages[].content[] | 所属插件已挂载且当前 agent scope 可见 | [packages/llm/llm/src/types.ts:127](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:127) |

## MessageSource / 动态上下文产生器

以下为实际生产者，不是通用 system_reminder 注册枚举；多数是 user-role，包装由生产者自己决定。

| 名称 | 中文说明 | 输入位置 | 启用条件 | 源码 |
|---|---|---|---|---|
| `runtime-context` | 运行事实整体快照。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/core/agent-loop/src/runtime-context.ts:15](D:/GitHub/Deepseek-Harness/packages/core/agent-loop/src/runtime-context.ts:15) |
| `agent-instructions` | 用户全局、项目与嵌套目录规则；基线、增改删与 local overlay。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/context/agent-instructions/src/state.ts:41](D:/GitHub/Deepseek-Harness/packages/context/agent-instructions/src/state.ts:41) |
| `skill-catalog` | 可用技能摘要目录，变化后全量替换。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/skill/tool-skill/src/index.ts:36](D:/GitHub/Deepseek-Harness/packages/skill/tool-skill/src/index.ts:36) |
| `skill-invocation` | 显式 /技能名 加载的完整指令正文。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/skill/tool-skill/src/index.ts:198](D:/GitHub/Deepseek-Harness/packages/skill/tool-skill/src/index.ts:198) |
| `time-context` | 带时区时间，按间隔刷新。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/context/time-context/src/index.ts:185](D:/GitHub/Deepseek-Harness/packages/context/time-context/src/index.ts:185) |
| `tmux-context` | 当前终端 tmux 位置变化快照。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/context/tmux-context/src/index.ts:246](D:/GitHub/Deepseek-Harness/packages/context/tmux-context/src/index.ts:246) |
| `session-reference` | 引用其他会话的有界快照，紧随引用者消息。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/context/session-reference/src/index.ts:371](D:/GitHub/Deepseek-Harness/packages/context/session-reference/src/index.ts:371) |
| `working-directory` | 工作目录变更通知。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/session/working-directory/src/index.ts:202](D:/GitHub/Deepseek-Harness/packages/session/working-directory/src/index.ts:202) |
| `model-selection` | 模型切换说明，effort-only 变更不发。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/core/agent/src/model-selection.ts:47](D:/GitHub/Deepseek-Harness/packages/core/agent/src/model-selection.ts:47) |
| `plan-mode` | 计划模式进出状态说明。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/plan/plan-mode/src/index.ts:443](D:/GitHub/Deepseek-Harness/packages/plan/plan-mode/src/index.ts:443) |
| `goal` | 目标的下一轮续跑输入。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/goal/goal-round-driver/src/index.ts:191](D:/GitHub/Deepseek-Harness/packages/goal/goal-round-driver/src/index.ts:191) |
| `tool-goal` | 目标完成或阻塞后的一轮收尾说明。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/goal/tool-goal/src/index.ts:320](D:/GitHub/Deepseek-Harness/packages/goal/tool-goal/src/index.ts:320) |
| `schedule` | 计划任务到期或周期批次提醒。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/schedule/schedule/src/runtime.ts:120](D:/GitHub/Deepseek-Harness/packages/schedule/schedule/src/runtime.ts:120) |
| `tool-jobs` | 后台作业完成提醒；busy 注入，idle 按配置唤醒。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/jobs/tool-jobs/src/index.ts:308](D:/GitHub/Deepseek-Harness/packages/jobs/tool-jobs/src/index.ts:308) |
| `repeat-tool-reminder` | 连续重复工具调用的纠偏提醒。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/guard/repeat-tool-reminder/src/index.ts:210](D:/GitHub/Deepseek-Harness/packages/guard/repeat-tool-reminder/src/index.ts:210) |
| `user-approval` | 审批策略或状态相关通知。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/interaction/user-approval/src/index.ts:188](D:/GitHub/Deepseek-Harness/packages/interaction/user-approval/src/index.ts:188) |
| `user-question-reply` | 延迟回答问询后送回消息。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/interaction/user-questions/src/types.ts:117](D:/GitHub/Deepseek-Harness/packages/interaction/user-questions/src/types.ts:117) |
| `agent-message` | 相邻 Agent 之间主动发送的消息。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/subagent/subagent/src/continuation-messages.ts:61](D:/GitHub/Deepseek-Harness/packages/subagent/subagent/src/continuation-messages.ts:61) |
| `subagent-settled` | 子任务终止状态及其最终文本通知。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/subagent/subagent/src/continuation-messages.ts:138](D:/GitHub/Deepseek-Harness/packages/subagent/subagent/src/continuation-messages.ts:138) |
| `ptc-mode` | PTC 中被提升到外层的图像/上下文。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/core/tools/src/ptc.ts:634](D:/GitHub/Deepseek-Harness/packages/core/tools/src/ptc.ts:634) |
| `cordis-host-runner` | 动态插件安装/运行等结果反馈。 | user/message / 部分为工具附加上下文 | 对应插件已挂载且状态/事件触发 | [packages/extensions/cordis-host-runner/src/index.ts:1169](D:/GitHub/Deepseek-Harness/packages/extensions/cordis-host-runner/src/index.ts:1169) |
| `hooks-claude-code` | 实验 Claude Code hook bridge 的 additional context / steer。 | user/message / 部分为工具附加上下文 | 实验插件显式启用且事件触发 | [packages/experimental/hooks-claude-code/src/index.ts:214](D:/GitHub/Deepseek-Harness/packages/experimental/hooks-claude-code/src/index.ts:214) |
| `hooks-codex` | 实验 Codex hook bridge 的 additional context / steer。 | user/message / 部分为工具附加上下文 | 实验插件显式启用且事件触发 | [packages/experimental/hooks-codex/src/index.ts:193](D:/GitHub/Deepseek-Harness/packages/experimental/hooks-codex/src/index.ts:193) |
| `team-message` | 实验团队成员间消息。 | user/message / 部分为工具附加上下文 | 实验插件显式启用且事件触发 | [packages/experimental/agent-team/src/types.ts:139](D:/GitHub/Deepseek-Harness/packages/experimental/agent-team/src/types.ts:139) |
| `webhook` | 受信 webhook 规则创建会话并送入输入。 | user/message / 部分为工具附加上下文 | 实验插件显式启用且事件触发 | [packages/experimental/webhook/src/session.ts:153](D:/GitHub/Deepseek-Harness/packages/experimental/webhook/src/session.ts:153) |
| `claude-code-mods` | 实验兼容扩展返回的 additionalContexts。 | user/message / 部分为工具附加上下文 | 实验插件显式启用且事件触发 | [packages/experimental/claude-code-mods/src/host-ops.ts:374](D:/GitHub/Deepseek-Harness/packages/experimental/claude-code-mods/src/host-ops.ts:374) |
| `compact-checkpoint` | 压缩成功后替代旧历史的摘要消息。 | user/message | 压缩成功 | [packages/compaction/compaction/src/index.ts:27](D:/GitHub/Deepseek-Harness/packages/compaction/compaction/src/index.ts:27) |
| `tool-registry` | 工具增删的专用 attribution，不应混入 user 提醒枚举。 | developer/message | request tools 发生增删 | [packages/core/tools/src/index.ts:35](D:/GitHub/Deepseek-Harness/packages/core/tools/src/index.ts:35) |

## 规则、技能、MCP / 具体输入来源

目录与正文分阶段加载；配置、连接凭证与插件代码本身不自动发送。

| 名称 | 中文说明 | 输入位置 | 启用条件 | 源码 |
|---|---|---|---|---|
| `AGENTS.md / CLAUDE.md` | 项目基础规则候选；同目录按去重与优先级合并。 | user/message | 规则发现启用 | [packages/context/agent-instructions/src/config.ts:12](D:/GitHub/Deepseek-Harness/packages/context/agent-instructions/src/config.ts:12) |
| `AGENTS.local.md / CLAUDE.local.md` | 同目录本地覆盖候选。 | user/message | 规则发现启用且文件存在 | [packages/context/agent-instructions/src/config.ts:13](D:/GitHub/Deepseek-Harness/packages/context/agent-instructions/src/config.ts:13) |
| `USER_GLOBAL_DIRECTORIES` | Harness home 与 shared agents home 的 AGENTS.md。 | user/message | 全局文件可读取 | [packages/context/agent-instructions/src/render.ts:114](D:/GitHub/Deepseek-Harness/packages/context/agent-instructions/src/render.ts:114) |
| `maxBytes / maxSourceBytes` | 规则读取与渲染的字节预算。 | 组装机制 | 规则加载开启 | [packages/context/agent-instructions/src/config.ts:18](D:/GitHub/Deepseek-Harness/packages/context/agent-instructions/src/config.ts:18) |
| `skill` | 按需读取技能正文与 resourceBase，作为工具结果。 | tool/message | 技能可 model-invoke 且调用 skill | [packages/skill/tool-skill/src/index.ts:126](D:/GitHub/Deepseek-Harness/packages/skill/tool-skill/src/index.ts:126) |
| `mcp__${serverName}__${rawName}` | MCP 工具名称、说明、参数 JSON schema。 | tools[] | 对应 server plugin 已配置连接 | [packages/mcp/mcp-client/src/index.ts:4](D:/GitHub/Deepseek-Harness/packages/mcp/mcp-client/src/index.ts:4) |
| `mcp:${server}` | 成功连接后服务器 instructions，作为 literal section。 | system/message | 服务器确实给出 instructions | [packages/mcp/mcp-client/src/server-context.ts:37](D:/GitHub/Deepseek-Harness/packages/mcp/mcp-client/src/server-context.ts:37) |
| `list_mcp_resources` | 列出服务器资源，结果作为工具反馈。 | tools[] / tool/message | mcpResources 已挂载且该 scope 有 server | [packages/mcp/mcp-resources/src/tools.ts:34](D:/GitHub/Deepseek-Harness/packages/mcp/mcp-resources/src/tools.ts:34) |
| `list_mcp_resource_templates` | 列出参数化资源 URI 模板。 | tools[] / tool/message | mcpResources 已挂载且该 scope 有 server | [packages/mcp/mcp-resources/src/tools.ts:43](D:/GitHub/Deepseek-Harness/packages/mcp/mcp-resources/src/tools.ts:43) |
| `read_mcp_resource` | 按服务器 URI 读取资源内容。 | tools[] / tool/message | mcpResources 已挂载且该 scope 有 server | [packages/mcp/mcp-resources/src/tools.ts:52](D:/GitHub/Deepseek-Harness/packages/mcp/mcp-resources/src/tools.ts:52) |

## Subagent / 子请求与协作

子任务有独立请求；外部 provider 的目标产品私有提示无法从此仓库推导。

| 名称 | 中文说明 | 输入位置 | 启用条件 | 源码 |
|---|---|---|---|---|
| `subagent-spawn-in-process` | 新 session，无父历史 seed，继承或选择独立 composition。 | 子 agent 请求 | 选择该 provider | [packages/subagent/subagent-spawn-in-process/src/index.ts:46](D:/GitHub/Deepseek-Harness/packages/subagent/subagent-spawn-in-process/src/index.ts:46) |
| `subagent-fork-in-process` | 复制边界以前的父 session 日志，派生独立子会话。 | 子 agent 请求 | 选择该 provider | [packages/subagent/subagent-fork-in-process/src/index.ts:68](D:/GitHub/Deepseek-Harness/packages/subagent/subagent-fork-in-process/src/index.ts:68) |
| `applyChildComposition` | 加入父 preset 或挂载独立 preset，应用 persona 与工具过滤。 | 子 agent sections / tools | 进程内子任务 | [packages/subagent/subagent/src/child-agent.ts:186](D:/GitHub/Deepseek-Harness/packages/subagent/subagent/src/child-agent.ts:186) |
| `captureDelegatedPolicyOverrides` | 固定子任务 sandbox，approval=never，不能扩大权限。 | 子 agent runtime-context / 执行策略 | 进程内子任务 | [packages/subagent/subagent/src/child-agent.ts:248](D:/GitHub/Deepseek-Harness/packages/subagent/subagent/src/child-agent.ts:248) |
| `withContinuableReturnGuidance` | 在子任务正文追加父 id 与 send_message 回报要求。 | 子 agent user/message | continuable child | [packages/subagent/subagent/src/continuation-messages.ts:80](D:/GitHub/Deepseek-Harness/packages/subagent/subagent/src/continuation-messages.ts:80) |
| `structured_output` | 子 agent 输出约束通过工具参数 schema 与 section 实现。 | 子 agent tools[] / system/message | 请求指定结构化结果 | [packages/subagent/subagent/src/structured.ts:19](D:/GitHub/Deepseek-Harness/packages/subagent/subagent/src/structured.ts:19) |
| `subagent-claude-code` | 委派给外部 Claude Code；不继承父历史。 | 外部子任务 | 选择该 provider | [packages/subagent/subagent-claude-code/src/index.ts:75](D:/GitHub/Deepseek-Harness/packages/subagent/subagent-claude-code/src/index.ts:75) |
| `subagent-codex` | 委派给外部 Codex；不继承父历史。 | 外部子任务 | 选择该 provider | [packages/subagent/subagent-codex/src/index.ts:65](D:/GitHub/Deepseek-Harness/packages/subagent/subagent-codex/src/index.ts:65) |
| `subagent-acp` | ACP 委派；不继承父历史。 | 外部子任务 | 选择该 provider | [packages/subagent/subagent-acp/src/index.ts:88](D:/GitHub/Deepseek-Harness/packages/subagent/subagent-acp/src/index.ts:88) |
| `subagent-dsh-sdk` | 独立 DSH SDK 子任务；不继承父历史。 | 外部子任务 | 选择该 provider | [packages/subagent/subagent-dsh-sdk/src/index.ts:128](D:/GitHub/Deepseek-Harness/packages/subagent/subagent-dsh-sdk/src/index.ts:128) |

## LlmRuntime / 出站请求投影

记录在 Session 的内部结构，与网络实际发送格式分开。

| 名称 | 中文说明 | 输入位置 | 启用条件 | 源码 |
|---|---|---|---|---|
| `projectFilesToText` | 所有文件引用转换为文本 handle，文件原始字节不原生发送。 | adapter 请求投影 | 目标 route 或所选插件相应能力生效 | [packages/llm/llm/src/index.ts:1099](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/index.ts:1099) |
| `projectImagesForTextModel` | 无图像能力的模型接收图像替代说明。 | adapter 请求投影 | 目标 route 或所选插件相应能力生效 | [packages/llm/llm/src/index.ts:1104](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/index.ts:1104) |
| `projectToolUpdates` | 按 toolUpdate 能力投影 tools 与 developer 增删事件。 | adapter 请求投影 | 目标 route 或所选插件相应能力生效 | [packages/llm/llm/src/index.ts:1107](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/index.ts:1107) |
| `forAdapter / replayState` | 仅正确 adapter 收到属于它的历史重放元数据。 | adapter 请求投影 | 目标 route 或所选插件相应能力生效 | [packages/llm/llm/src/index.ts:1118](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/index.ts:1118) |
| `serialize / DeepSeek Messages` | system slot、in-history system 更新、相邻角色合并、tool_result 排序与关联校验。 | adapter 请求投影 | 目标 route 或所选插件相应能力生效 | [packages/llm/llm-deepseek/src/serialize.ts:80](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts:80) |
| `piContext / pi-ai` | 将中立历史映射到 pi-ai 各提供者消息格式。 | adapter 请求投影 | 目标 route 或所选插件相应能力生效 | [packages/llm/llm-pi-ai/src/context.ts:161](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts:161) |
| `cacheRetention` | pi-ai 提供者的缓存保留偏好。 | adapter 请求投影 | 目标 route 或所选插件相应能力生效 | [packages/llm/llm-pi-ai/src/adapter.ts:137](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/adapter.ts:137) |
| `image/offload` | 旧图像以 durable 决策从原图投影为占位。 | adapter 请求投影 | 目标 route 或所选插件相应能力生效 | [packages/llm/llm/src/types.ts:88](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:88) |

## GenerateOptions / 请求参数

这是请求字段，不属于 system prompt 文本；signal/sessionId/purpose 不应说成模型读到的提示。

| 名称 | 中文说明 | 输入位置 | 启用条件 | 源码 |
|---|---|---|---|---|
| `provider` | 选择 adapter 路由。 | GenerateOptions.provider | 调用方传入或 adapter 解析默认值 | [packages/llm/llm/src/types.ts:529](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:529) |
| `model` | 模型标识。 | GenerateOptions.model | 调用方传入或 adapter 解析默认值 | [packages/llm/llm/src/types.ts:529](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:529) |
| `reasoningEffort` | 目标模型支持的推理档位。 | GenerateOptions.reasoningEffort | 调用方传入或 adapter 解析默认值 | [packages/llm/llm/src/types.ts:529](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:529) |
| `messages` | 完整派生消息历史。 | GenerateOptions.messages | 调用方传入或 adapter 解析默认值 | [packages/llm/llm/src/types.ts:529](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:529) |
| `system` | 仅 one-shot 调用使用的系统提示；agent-loop 留空。 | GenerateOptions.system | 调用方传入或 adapter 解析默认值 | [packages/llm/llm/src/types.ts:529](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:529) |
| `tools` | 当前工具定义。 | GenerateOptions.tools | 调用方传入或 adapter 解析默认值 | [packages/llm/llm/src/types.ts:529](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:529) |
| `toolHistory` | 历史工具声明与更新，用于 adapter 投影。 | GenerateOptions.toolHistory | 调用方传入或 adapter 解析默认值 | [packages/llm/llm/src/types.ts:529](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:529) |
| `temperature` | 采样温度。 | GenerateOptions.temperature | 调用方传入或 adapter 解析默认值 | [packages/llm/llm/src/types.ts:529](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:529) |
| `maxTokens` | 输出上限。 | GenerateOptions.maxTokens | 调用方传入或 adapter 解析默认值 | [packages/llm/llm/src/types.ts:529](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:529) |
| `stop` | 停止序列。 | GenerateOptions.stop | 调用方传入或 adapter 解析默认值 | [packages/llm/llm/src/types.ts:529](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:529) |
| `signal` | 取消控制，不作为提示内容。 | GenerateOptions.signal | 调用方传入或 adapter 解析默认值 | [packages/llm/llm/src/types.ts:529](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:529) |
| `sessionId` | 会话路由元数据，不作为提示内容。 | GenerateOptions.sessionId | 调用方传入或 adapter 解析默认值 | [packages/llm/llm/src/types.ts:529](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:529) |
| `purpose` | compaction/session-title 辅助用途分类，不作为提示内容。 | GenerateOptions.purpose | 调用方传入或 adapter 解析默认值 | [packages/llm/llm/src/types.ts:529](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts:529) |

## Auxiliary requests / 独立辅助请求

不会把所有辅助提示直接塞进父 agent system prompt。

| 名称 | 中文说明 | 输入位置 | 启用条件 | 源码 |
|---|---|---|---|---|
| `COMPACTION_INSTRUCTION` | 复制原 system/history/tools，再在最后 user 消息追加压缩指令。 | 独立模型请求 | 自动/手动压缩触发 | [packages/compaction/compaction-basic/src/summarizer.ts:120](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/summarizer.ts:120) |
| `compactCheckpointSource / frameSummary` | 摘要作为 checkpoint user 消息替代所选历史区间。 | 后续主请求历史 | 压缩成功提交 | [packages/compaction/compaction-basic/src/region.ts:52](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/region.ts:52) |
| `session-title-llm` | 标题策略提供 system 与摘取的 user input，独立日志记录请求。 | 独立模型请求 | 标题 provider 启用且需生成标题 | [packages/session/session-title-llm/src/index.ts:262](D:/GitHub/Deepseek-Harness/packages/session/session-title-llm/src/index.ts:262) |
| `REVIEW_POLICY / reviewUserText` | 自动审批风险审查：固定 system policy + 冻结 action snapshot；不写主 Session。 | 独立模型请求 | 实验 auto-review 插件及相应审批触发 | [packages/experimental/auto-review/src/index.ts:615](D:/GitHub/Deepseek-Harness/packages/experimental/auto-review/src/index.ts:615) |
| `translator / DeepSeek Flash` | 翻译请求：动态目标语言 system + 原文 user；禁用 thinking。 | 独立模型请求 | 实验 native translation provider 选择 | [packages/experimental/translator/src/deepseek.ts:172](D:/GitHub/Deepseek-Harness/packages/experimental/translator/src/deepseek.ts:172) |
| `workflow` | 编排脚本把任务提示分发给子 agent，回收结构化结果。 | 独立子 agent 请求 | 显式要求 workflow | [packages/workflow/tool-workflow/src/index.ts:329](D:/GitHub/Deepseek-Harness/packages/workflow/tool-workflow/src/index.ts:329) |
| `ralph` | 每轮 fresh child；工作区作持久材料；worker completion report 不等于独立验证。 | 独立子 agent 请求 | 显式要求 Ralph loop | [packages/experimental/tool-ralph/src/index.ts:153](D:/GitHub/Deepseek-Harness/packages/experimental/tool-ralph/src/index.ts:153) |

## External auxiliary requests / 外部辅助模型边界

直接 HTTP 或第三方 SDK 发起的辅助推理，不经过父 agent 的 SystemPrompt；SDK 内部提示不在此仓库虚构。

| 名称 | 中文说明 | 输入位置 | 启用条件 | 源码 |
|---|---|---|---|---|
| `web-search-deepseek` | 独立 Messages 请求：查询 user message + provider 托管 web_search 工具。 | 独立辅助请求 / 外部 runtime | 选用 DeepSeekSearchProvider 且调用 web_search | [packages/web/web-search-deepseek/src/provider.ts:221](D:/GitHub/Deepseek-Harness/packages/web/web-search-deepseek/src/provider.ts:221) |
| `web-search-perplexity` | 独立 chat/completions：查询 user message，带 model/max_tokens/可选 recency。 | 独立辅助请求 / 外部 runtime | 选用 PerplexitySearchProvider 且调用 web_search | [packages/web/web-search-perplexity/src/provider.ts:116](D:/GitHub/Deepseek-Harness/packages/web/web-search-perplexity/src/provider.ts:116) |
| `Stagehand.create / act / observe / extract` | Stagehand SDK 接收 model 与操作 instruction，自行组装底层模型提示。 | 独立辅助请求 / 外部 runtime | 实验 Stagehand native 插件已启用 | [packages/experimental/browser-use-stagehand-native/src/native.ts:101](D:/GitHub/Deepseek-Harness/packages/experimental/browser-use-stagehand-native/src/native.ts:101) |
| `Codex turn/start` | 外部 Codex 收到文本任务；目标产品实际系统提示由目标 runtime 决定。 | 独立辅助请求 / 外部 runtime | 选择 subagent-codex provider | [packages/subagent/subagent-codex/src/wire.ts:322](D:/GitHub/Deepseek-Harness/packages/subagent/subagent-codex/src/wire.ts:322) |
| `Claude Code SDK prompt` | 外部 Claude Code SDK 接收拼接后的任务文本。 | 独立辅助请求 / 外部 runtime | 选择 subagent-claude-code provider | [packages/subagent/subagent-claude-code/src/run.ts:389](D:/GitHub/Deepseek-Harness/packages/subagent/subagent-claude-code/src/run.ts:389) |
| `ACP session.prompt` | 将任务 blocks 转为 ACP prompt 交给外部代理。 | 独立辅助请求 / 外部 runtime | 选择 subagent-acp provider | [packages/subagent/subagent-acp/src/run.ts:567](D:/GitHub/Deepseek-Harness/packages/subagent/subagent-acp/src/run.ts:567) |
| `DSH SDK client.prompt` | 把任务交给独立 DSH SDK 会话。 | 独立辅助请求 / 外部 runtime | 选择 subagent-dsh-sdk provider | [packages/subagent/subagent-dsh-sdk/src/run.ts:333](D:/GitHub/Deepseek-Harness/packages/subagent/subagent-dsh-sdk/src/run.ts:333) |

## Budget / retention / cache / 上下文预算、保留与缓存机制

这些机制决定模型实际看到哪些内容和缓存如何复用，属于 Harness 处理流程，不是假设存在的提示段。

| 名称 | 中文说明 | 输入位置 | 启用条件 | 源码 |
|---|---|---|---|---|
| `TokenMeter.measure` | 根据当前 Session surface、请求 header 与 route 价格计算整体压力，供压缩判断。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | token-meter 与相关消费者挂载 | [packages/llm/token-meter/src/index.ts:146](D:/GitHub/Deepseek-Harness/packages/llm/token-meter/src/index.ts:146) |
| `resolveTargetPolicy` | 按 provider/model 覆盖阈值、留存、摘要模型及重试预算。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | compaction-basic 挂载 | [packages/compaction/compaction-basic/src/config.ts:118](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/config.ts:118) |
| `resolveCompactSpec` | 从 contextWindow 扣输出预留与 headroom，并结合 thresholdRatio 算压力阈值；retainTokens 或 retainRatio 算尾部保留。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | 路由模型提供有效 contextWindow | [packages/compaction/compaction-basic/src/config.ts:153](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/config.ts:153) |
| `compactIfNeeded / pressure` | 步边界压力达阈值后先无模型 prune，再重新计量，必要时调用摘要。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | agent/pre-step 且达到模型阈值 | [packages/compaction/compaction-basic/src/index.ts:269](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/index.ts:269) |
| `compactIfNeeded / context-overflow` | 提供者确认上下文溢出时绕过普通阈值及尾部保留，尝试强制平衡减量。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | agent/request-error=context overflow | [packages/compaction/compaction-basic/src/index.ts:294](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/index.ts:294) |
| `ToolResultPruner.pruneContent` | 按 Unicode 码点 thresholdChars/headChars/tailChars 替换长工具结果中段，保留富内容块顺序；无 LLM 调用。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | pruner 可选挂载，旧结果文字超过阈值 | [packages/compaction/compaction-tool-result-pruner/src/index.ts:83](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-tool-result-pruner/src/index.ts:83) |
| `ToolResultPruner.pruneSession` | 追加 compaction/prune 计量事实与 tool/result replacement 改写当前 surface，原日志不覆写。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | pressure 达阈值或 context-overflow，并有过长结果 | [packages/compaction/compaction-tool-result-pruner/src/index.ts:136](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-tool-result-pruner/src/index.ts:136) |
| `selectCompactableRange` | 从非系统头开始选压缩区间，保留近期 token 尾部，且不拆 assistant tool-call/result 配对。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | 需要摘要压缩且存在可选区间 | [packages/compaction/compaction-basic/src/region.ts:117](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/region.ts:117) |
| `compactSurfaceRegion` | 稳定性验证后用摘要 checkpoint 替代所选区间，记录 compaction/start/end 与来源。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | 自动/手动压缩成功 | [packages/compaction/compaction-basic/src/region.ts:173](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/region.ts:173) |
| `offloadOldestImages / IMAGE_OFFLOAD_REQUIRED` | 记录最老图像 occurrence 的 image/offload 决策并重试；后续请求改为文字占位，不消耗普通 provider retry 预算。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | 图像数量/字节预算触发 IMAGE_OFFLOAD_REQUIRED | [packages/compaction/compaction-image-offload/src/index.ts:27](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-image-offload/src/index.ts:27) |
| `prepareImages / bounds / inlineImages` | DeepSeek 路由按 raw/base64 字节、图像计数与 quantum 校验预算；用归一化版本或 Files id，超额要求持久卸载。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | 图像请求及目标路由预算生效 | [packages/llm/llm-deepseek/src/images.ts:13](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/images.ts:13) |
| `requestImagePolicy / maxRequestImageBytes` | pi-ai 路由按像素/单图大小归一化，另校验整次请求图像字节预算。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | pi-ai 路由接收图像 | [packages/llm/llm-pi-ai/src/adapter.ts:410](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/adapter.ts:410) |
| `renderInstructionContext / maxBytes` | 规则文字按 UTF-8 总预算优先保留更具体来源；必要时截断，并写遗漏说明。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | 规则渲染超 maxBytes | [packages/context/agent-instructions/src/render.ts:348](D:/GitHub/Deepseek-Harness/packages/context/agent-instructions/src/render.ts:348) |
| `referenceBudget / retainReferencedSession` | 引用会话按显式字节预算或模型容量比例保留最近材料；截断附遗漏事实和完整快照 spill 位置。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | 用户引用其他会话 | [packages/context/session-reference/src/index.ts:378](D:/GitHub/Deepseek-Harness/packages/context/session-reference/src/index.ts:378) |
| `retainReferencedSession` | 先裁消息再必要时裁单条文本，按字节预算保留引用快照。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | 会话引用超预算 | [packages/context/session-reference/src/projection.ts:73](D:/GitHub/Deepseek-Harness/packages/context/session-reference/src/projection.ts:73) |
| `catalogDescriptionMaxLength / catalogDescription` | 技能摘要目录规范化空白并按字符上限缩短，完整正文仍须加载。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | 技能 catalog 发布 | [packages/skill/tool-skill/src/index.ts:393](D:/GitHub/Deepseek-Harness/packages/skill/tool-skill/src/index.ts:393) |
| `maxInstructionBytes` | MCP attributed instructions 超预算时连接验证失败，不静默当作完整提示注入。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | 服务器提供 instructions 超配置字节上限 | [packages/mcp/mcp-client/src/connection.ts:320](D:/GitHub/Deepseek-Harness/packages/mcp/mcp-client/src/connection.ts:320) |
| `spill-policy / bound` | 新工具输出按预算保留 head/tail、间隙和外存定位；独立于旧历史 prune 与摘要。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | 输出超 inline 预算 | [packages/spill/spill-policy/src/index.ts:140](D:/GitHub/Deepseek-Harness/packages/spill/spill-policy/src/index.ts:140) |
| `SystemPromptProjection / in-history` | 模型支持时把新系统提示追加到缓存历史后；不支持或新 request series 则合并到系统头。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | 系统提示变化且 route 能力已解析 | [packages/core/agent-loop/src/runtime-context.ts:88](D:/GitHub/Deepseek-Harness/packages/core/agent-loop/src/runtime-context.ts:88) |
| `projectToolUpdates / toolUpdate` | 按 in-history/addition-only 能力重放动态工具更新，缺能力时发送完整当前声明。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | 工具列表变化且 provider 声明 toolUpdate 能力 | [packages/llm/llm/src/index.ts:1107](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/index.ts:1107) |
| `summarizeWithLlm / warm-prefix reuse` | 摘要请求复用原历史与工具前缀，在末尾 user 加压缩指令以复用提供者缓存。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | LLM 摘要发生 | [packages/compaction/compaction-basic/src/summarizer.ts:120](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/summarizer.ts:120) |
| `profileOptions.cacheRetention` | 向 pi-ai SDK 转发 none/short/long 缓存保留偏好，实际支持由 route 兼容性决定。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | pi-ai profile 配置缓存偏好 | [packages/llm/llm-pi-ai/src/adapter.ts:137](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/adapter.ts:137) |
| `cacheControlFormat / supportsLongCacheRetention / supportsCacheControlOnTools` | adapter 模型兼容信息决定缓存标记约定、长缓存和工具定义缓存能力；最终 wire 标记由 pi-ai SDK 完成。 | 组装 / 历史投影 / adapter 机制（非独立提示文本） | 目标 pi-ai 模型配置相应能力 | [packages/llm/llm-pi-ai/src/catalog.ts:442](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/catalog.ts:442) |

## 排序槽位（不是实际注册名）

来源：`packages/core/system-prompt/src/index.ts:131` / `:170`。槽位存在不表示有同名 section、更不表示插件默认启用。

系统槽位：`HARNESS_IDENTITY(-1000)`、`DEPLOYMENT_PERSONA_PREFIX(0)`、`PLAN_POLICY(500)`、`TEAM_POLICY(600)`、`PTC_ONLY(800)`、`FILE_REFERENCE(900)`、`TOOL_BASH(1000)`、`TOOL_PWSH(1010)`、`TOOL_READ(1100)`、`TOOL_WRITE(1200)`、`TOOL_EDIT(1300)`、`TOOL_GLOB(1400)`、`TOOL_GREP(1500)`、`TOOL_JOBS(1600)`、`TOOL_PTY(1700)`、`TOOL_WEB_SEARCH(2000)`、`TOOL_WEB_FETCH(2100)`、`TOOL_LSP(2200)`、`TOOL_SESSION_QUERY(2300)`、`TOOL_GOAL(2400)`、`TOOL_WORKFLOW(2600)`、`TOOL_RALPH(2700)`、`TOOL_SUBAGENT(2800)`、`TOOL_REPORT(2900)`、`TOOL_COMPUTER_USE(3000)`、`MCP_SERVERS(3100)`、`TOOLS_SDK(5000)`、`DELIVERABLE_FILE_REFERENCES(9000)`、`STRUCTURED_OUTPUT(9900)`、`HARNESS_SOURCE(10000)`、`WEB_SURFACE(10100)`、`DEPLOYMENT_PERSONA_SUFFIX(10200)`。

运行上下文槽位：`WORKING_DIRECTORY(100)`、`SANDBOX_POLICY(110)`、`APPROVAL_POLICY(115)`、`SUBAGENT_DELEGATION(120)`、`TEAM_IDENTITY(125)`、`HARNESS_SOURCE(200)`、`WEB_SURFACE(210)`。

## 审计范围与限制

扫描 packages 中非测试 src 的所有 systemPrompt.section/context/variable/tools 调用、消息生产者、prepareCall/stream 入口及 provider 投影，并追到 Session 派生历史；另外核对直接 HTTP 搜索模型调用、Stagehand SDK 与外部 subagent 传输。组合型 Cordis 插件允许外部自定义扩展，因此此报告列的是该 commit 仓库实现的能力集合，不声称任意部署都完全同一结构。每个条目的来源指向本地固定 commit 文件，未检出条目仅表示本轮指定入口未找到证据。
