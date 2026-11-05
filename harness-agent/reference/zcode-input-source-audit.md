# ZCode 模型输入源码核对

本地源码：`D:/GitHub/ZCode`；HEAD：`aac4755666d09fdcd70272fcf063c077a639015f`；工作树审计开始时干净。freshness 脚本报告本地 main 落后 origin/main 一个提交；本轮不更新源码，以此本地 HEAD 为准。

## 实际调用链

`ContextBuilder.build` → `buildContextHistoryEntries` → 主轮次 `turn-loop.ts` 收集运行态提醒/待办/记忆更新 → `buildRuntimeProviderRequestMessages` → `buildProviderRequestMessages`（角色/位置/缓存投影）→ `runModelTextRequest` → `AiSdkModelAdapter` → `createGenerateTextOptions / createStreamTextOptions` → `toAiSdkMessages / toAiSdkTools` → AI SDK `generateText / streamText`。

主模型请求至少区分 `messages`、`tools`、输出/采样/provider参数。工具执行在Harness，结果投影后进入下一轮。经典子代理用 `SubagentContextBuilder`，动态workflow actor走 `ContextBuilder` 第三条身份路径；辅助调用各自生成独立请求。

## 与原通用清单的差异

- 原来的 `developer_prompt` 不是ZCode当前通用出站role：实际transform分支为system/user/assistant/tool；不能据通用术语推导存在独立developer块。
- `identity/role/objectives/...` 等语义标签不能替代源码section名；应以以下真实source列出。
- rules、MEMORY.md索引、日期和skills最初是meta_user；模型支持时指定提醒才可提升system。不能把整份输入叫单一system_prompt。
- 内部工具contract有outputSchema、安全、超时、并发、resultBudget等，不代表全部传入provider工具schema；toAiSdkTools只选择实际字段。
- MCP协议配置、插件manifest、Hook脚本本身不能默认视为LLM输入；只有选中的工具描述、技能正文、Hook额外上下文、引用/模型上下文更新结果等进入消息或工具表。源码未检出generic MCP prompts catalog自动注入的依据，不据此声称MCP协议不支持。
- 原提醒列表应按本报告注册表核准；当前共 31 个source。来源名并非每轮同时出现。
- 新增应覆盖输出token续写、MFJS schema重写、strict门控、MCP App sampling、workspace生成/连通性、引用会话摘要、记忆selector以及goal标题/验证。
- 当前content block实际有text/reasoning/image/video/file/resource_link；没有把audio当已支持类型的本地依据。视频需模型条件。
- `review_prompt/planning_prompt/verification_prompt`不是固定必选字段；技能文件可承载此类提示，但应注明所启用技能，而不是杜撰统一核心模块。

## ContextBuilder

主智能体实际 section source；不是通用提示词语义分类。

- **`cli_prefix`**：产品身份前缀。位置：system / leading prefix；条件：非 workflowActor。源码：[`apps/zcode-cli/packages/core/src/context/sections/cli-prefix.ts:10`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/cli-prefix.ts:10)。
- **`identity`**：默认身份、安全、Harness 行为正文。位置：system / stable body；条件：无 customSystemPrompt、无 workflowActor。源码：[`apps/zcode-cli/packages/core/src/context/sections/identity.ts:42`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts:42)。
- **`desktop_context`**：桌面内容呈现与交互协议。位置：system / stable body；条件：presentationSurface=zcode_desktop，非自定义/工作流身份。源码：[`apps/zcode-cli/packages/core/src/context/sections/desktop.ts:4`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/desktop.ts:4)。
- **`memory`**：记忆目录与记忆写作约定。位置：system / dynamic body；条件：memoryRoot 存在，非 customSystemPrompt。源码：[`apps/zcode-cli/packages/core/src/context/sections/memory.ts:9`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/memory.ts:9)。
- **`env_info`**：工作目录、Git仓库标记、平台、Shell、系统版本、当前执行模型。位置：system / dynamic body；条件：非 customSystemPrompt。源码：[`apps/zcode-cli/packages/core/src/context/sections/env-info.ts:32`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/env-info.ts:32)。
- **`system_context`**：启动时Git分支、主分支、用户、状态、近期提交快照。位置：system / dynamic body；条件：Git仓库且非 customSystemPrompt。源码：[`apps/zcode-cli/packages/core/src/context/sections/env-info.ts:47`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/env-info.ts:47)。
- **`skills`**：可用技能名称与说明的预算化目录。位置：meta_user / skills_listing；条件：技能存在且 Skill 工具可用。源码：[`apps/zcode-cli/packages/core/src/context/sections/skills.ts:17`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/skills.ts:17)。
- **`request_user_context`**：用户/项目规则来源与 MEMORY.md 索引。位置：meta_user / context_prefix；条件：存在非空规则或记忆索引。源码：[`apps/zcode-cli/packages/core/src/context/sections/request-user-context.ts:15`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/request-user-context.ts:15)。
- **`current_date`**：当前日期上下文。位置：meta_user / context_prefix；条件：currentDate 存在。源码：[`apps/zcode-cli/packages/core/src/context/sections/current-date.ts:8`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/current-date.ts:8)。
- **`workflow_actor_identity`**：动态工作流子代理契约与persona。位置：system / identity body；条件：workflowActor 存在，与 customSystemPrompt 互斥。源码：[`apps/zcode-cli/packages/core/src/context/sections/workflow-actor.ts:70`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/workflow-actor.ts:70)。
- **`dynamic_behavior`**：沟通、自主推进、对外操作授权和如实报告约定。位置：system / dynamic body；条件：非 customSystemPrompt 且非 workflowActor。源码：[`apps/zcode-cli/packages/core/src/context/dynamic-sections.ts:76`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/dynamic-sections.ts:76)。
- **`session_guidance`**：根据实际工具表生成会话技能指导。位置：system / dynamic body；条件：有 Skill 工具且有技能；非 customSystemPrompt / workflowActor。源码：[`apps/zcode-cli/packages/core/src/context/dynamic-sections.ts:44`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/dynamic-sections.ts:44)。
- **`output_style`**：选定输出风格正文。位置：system / dynamic body；条件：风格 prompt 非空且非 customSystemPrompt。源码：[`apps/zcode-cli/packages/core/src/context/dynamic-sections.ts:91`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/dynamic-sections.ts:91)。
- **`context_management`**：长上下文管理指引。位置：system / dynamic body；条件：非 customSystemPrompt。源码：[`apps/zcode-cli/packages/core/src/context/dynamic-sections.ts:102`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/dynamic-sections.ts:102)。
- **`custom_system_prompt`**：替换默认正文并跳过默认动态 system 体系；仍可有meta_user。位置：system / stable body；条件：customSystemPrompt 非空。源码：[`apps/zcode-cli/packages/core/src/context/builder.ts:113`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/builder.ts:113)。
- **`addSection`**：扩展 section 可选 system/meta_user 及 stable/dynamic。位置：system 或 meta_user；条件：调用方显式添加。源码：[`apps/zcode-cli/packages/core/src/context/builder.ts:66`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/builder.ts:66)。

## SystemReminderSource

源码注册表全量来源；包装标签不等于system角色，条件取决于对应事件。

- **`agent_listing_delta`**：子代理目录变化。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:93`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:93)。
- **`incoming_message`**：运行中到达的消息。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:94`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:94)。
- **`bot_topic_context`**：机器人主题上下文。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:95`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:95)。
- **`context_prefix`**：项目规则、记忆索引、日期前缀。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:101`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:101)。
- **`skills_listing`**：技能目录前缀。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:102`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:102)。
- **`hook_context`**：生命周期Hook额外上下文。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:103`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:103)。
- **`memory_update`**：记忆后台整理完成通知。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:104`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:104)。
- **`relevant_memory`**：召回的相关记忆。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:105`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:105)。
- **`runtime_mode`**：运行模式约束。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:106`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:106)。
- **`plan_mode_exit`**：退出计划模式提示。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:107`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:107)。
- **`output_style`**：当轮输出风格。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:108`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:108)。
- **`date_change`**：日期变化。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:109`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:109)。
- **`referenced_session_context`**：引用会话内容。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:110`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:110)。
- **`plugin_reference`**：显式引用插件的说明。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:118`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:118)。
- **`todo_reminder`**：待办提醒。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:119`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:119)。
- **`task_status`**：后台任务状态。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:120`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:120)。
- **`tool_result_warning`**：工具结果内联警告。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:122`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:122)。
- **`resume_referenced_session_context`**：恢复引用会话。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:123`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:123)。
- **`plan_file_reference`**：计划文件引用。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:129`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:129)。
- **`resume_goal_state`**：恢复目标状态。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:135`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:135)。
- **`goal_state_change`**：目标状态变化。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:141`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:141)。
- **`target_continuation`**：目标驱动续做输入。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:142`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:142)。
- **`goal_completion_verification`**：目标完成验证反馈。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:143`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:143)。
- **`model_anomaly`**：模型异常通知。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:149`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:149)。
- **`rewind_notice`**：回滚边界通知。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:150`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:150)。
- **`conversation_fork`**：分叉边界。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:151`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:151)。
- **`selection_side_chat`**：选区侧聊边界。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:157`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:157)。
- **`prompt_attachment`**：当轮提示附件。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:163`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:163)。
- **`queued_system_notification`**：排队系统通知。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:164`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:164)。
- **`shell_environment_change`**：Shell环境变化。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:170`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:170)。
- **`diagnostics`**：诊断反馈。位置：request prefix / current turn / tool result / history / mid-turn / real-user，见 descriptor；条件：对应来源事件发生；按 descriptor 生命周期与可见性处理。源码：[`apps/zcode-cli/packages/core/src/system-reminder/source.ts:176`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts:176)。

## RuntimeMessageEntry / ModelMessageContentBlock

实际对话与附件进入模型的结构和投影。

- **`buildContextHistoryEntries`**：system消息与未包裹的meta_user attachment组成前缀。位置：messages prefix；条件：ContextBuilder 完成。源码：[`apps/zcode-cli/packages/core/src/runtime/methods/context-history-entries.ts:7`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/context-history-entries.ts:7)。
- **`buildRuntimeProviderRequestMessages`**：按模型能力选择会话中system投影。位置：messages projection；条件：force 模式或 supportsMidConversationSystem。源码：[`apps/zcode-cli/packages/core/src/runtime/helpers/runtime-provider-request-messages.ts:9`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/runtime-provider-request-messages.ts:9)。
- **`buildProviderRequestMessages`**：重排附加上下文、剥离runtime元数据、最终设置缓存边界。位置：messages projection；条件：各模型请求构建。源码：[`apps/zcode-cli/packages/core/src/runtime/helpers/provider-request-messages.ts:48`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/provider-request-messages.ts:48)。
- **`projectMidConversationSystemEntries`**：能合法定位时将指定提醒投影原生system；否则回退包装user。位置：messages role/position；条件：模型支持且source可转换。源码：[`apps/zcode-cli/packages/core/src/runtime/helpers/provider-mid-conversation-system.ts:36`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/provider-mid-conversation-system.ts:36)。
- **`resolveTurnAttachments`**：解析用户附件、路径与媒体内容。位置：user message content；条件：存在用户附件。源码：[`apps/zcode-cli/packages/core/src/runtime/helpers/attachments.ts:86`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/attachments.ts:86)。
- **`OUTPUT_TOKEN_CONTINUE_PROMPT`**：输出token耗尽时添加当轮续写user输入。位置：user / request-only；条件：截断且无tool calls，最多3次续写。源码：[`apps/zcode-cli/packages/core/src/runtime/methods/turn-output-token-continuation.ts:12`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/turn-output-token-continuation.ts:12)。
- **`buildSubagentContextSections`**：专用子代理CLI前缀、agent prompt、通用notes、环境与meta_user。位置：child request；条件：经典派生子代理。源码：[`apps/zcode-cli/packages/core/src/subagent/context-builder.ts:111`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/subagent/context-builder.ts:111)。
- **`persistentMemory`**：把持久子代理记忆加入agentPrompt。位置：child system body；条件：profile持久记忆配置。源码：[`apps/zcode-cli/packages/core/src/runtime/methods/subagent.ts:147`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/subagent.ts:147)。
- **`childMcpAccess`**：子代理技能和MCP访问范围单独解析。位置：child tools；条件：按profile和父权限门控。源码：[`apps/zcode-cli/packages/core/src/runtime/methods/subagent.ts:173`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/subagent.ts:173)。
- **`text`**：文本内容。位置：messages[].content[]；条件：存在该内容块且模型支持；不支持时按策略处理。源码：[`apps/zcode-cli/packages/adapters/src/model/transform.ts:192`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts:192)。
- **`reasoning`**：历史推理内容及provider元数据。位置：messages[].content[]；条件：存在该内容块且模型支持；不支持时按策略处理。源码：[`apps/zcode-cli/packages/adapters/src/model/transform.ts:195`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts:195)。
- **`image`**：图片内容；按模型输入能力投影。位置：messages[].content[]；条件：存在该内容块且模型支持；不支持时按策略处理。源码：[`apps/zcode-cli/packages/adapters/src/model/transform.ts:198`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts:198)。
- **`video`**：视频内容；按模型/SDK能力投影。位置：messages[].content[]；条件：存在该内容块且模型支持；不支持时按策略处理。源码：[`apps/zcode-cli/packages/adapters/src/model/transform.ts:217`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts:217)。
- **`file`**：文件内容，含PDF等受支持媒体。位置：messages[].content[]；条件：存在该内容块且模型支持；不支持时按策略处理。源码：[`apps/zcode-cli/packages/adapters/src/model/transform.ts:233`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts:233)。
- **`resource_link`**：资源链接转可读模型内容。位置：messages[].content[]；条件：存在该内容块且模型支持；不支持时按策略处理。源码：[`apps/zcode-cli/packages/adapters/src/model/transform.ts:260`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts:260)。

## ToolRegistry / MCP / Skill / Hooks

工具定义单独发tools，不镜像整个工具表到system；内部执行元数据不能视为模型可见字段。

- **`toContracts`**：过滤providerVisible=false并投影工具契约。位置：tools；条件：工具注册和运行模式允许。源码：[`apps/zcode-cli/packages/core/src/tool/registry.ts:19`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/tool/registry.ts:19)。
- **`modelInstructions`**：把工具专用使用规则追加进description的Usage段。位置：tools[].description；条件：存在modelInstructions。源码：[`apps/zcode-cli/packages/core/src/tool/registry.ts:132`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/tool/registry.ts:132)。
- **`toAiSdkTools`**：向provider转名称、description、inputSchema、strict或原生工具。位置：tools；条件：工具在当前可见表中。源码：[`apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:20`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:20)。
- **`providerNative`**：Anthropic原生WebSearch及域名等参数。位置：tools / provider-native；条件：providerKind=anthropic且supportsNativeWebSearch。源码：[`apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:245`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:245)。
- **`strict`**：首方Anthropic模型与可表达schema才启用strict。位置：tools[].strict/inputSchema；条件：contract.strict且provider/model/schema资格匹配。源码：[`apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:85`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:85)。
- **`requiresMfjsToolSchema`**：将本地JSON Schema引用提升到$defs。位置：tools[].inputSchema；条件：模型要求MFJS schema。源码：[`apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:95`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:95)。
- **`registerMcpTools`**：MCP工具namespace、allow/deny和model可见性投影。位置：tools；条件：连接可用且访问策略允许。源码：[`apps/zcode-cli/packages/core/src/mcp/index.ts:76`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/mcp/index.ts:76)。
- **`normalizeMcpToolResultForModel`**：规范MCP图片等工具结果为模型内容。位置：tool result；条件：MCP工具返回。源码：[`apps/zcode-cli/packages/core/src/mcp/image-normalization.ts:27`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/mcp/image-normalization.ts:27)。
- **`Skill`**：按需载入技能正文、目录、截断标记并展开目录变量。位置：tool result / <skill_content>；条件：Skill 工具调用。源码：[`apps/zcode-cli/packages/core/src/tool/handlers/skill.ts:37`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/tool/handlers/skill.ts:37)。
- **`hook_context`**：生命周期Hook返回内容进入对应系统提醒。位置：current-turn reminder；条件：Hook 返回 additionalContexts。源码：[`apps/zcode-cli/packages/core/src/runtime/methods/hooks.ts:113`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/hooks.ts:113)。
- **`additionalContexts`**：工具前后Hook上下文加入工具结果。位置：tool result；条件：工具Hook返回非空附加内容。源码：[`apps/zcode-cli/packages/core/src/tool/executor/call-runner.ts:281`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/tool/executor/call-runner.ts:281)。
- **`projectHookAugmentedModelContent`**：工具结果的Hook增强与内容预算投影。位置：tool result；条件：工具结果被增强。源码：[`apps/zcode-cli/packages/core/src/tool/executor/result-content-projection.ts:153`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/tool/executor/result-content-projection.ts:153)。
- **`createMcpAppProvidedToolEntry`**：MCP App提供的model工具单独注册。位置：tools；条件：App提供工具且经受控注册。源码：[`apps/zcode-cli/packages/core/src/mcp/app-tools.ts:47`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/mcp/app-tools.ts:47)。

## createGenerateTextOptions / createStreamTextOptions

真实adapter请求参数；参数/headers不是system提示词正文。

- **`messages`**：模型请求的messages字段。位置：provider request；条件：调用方/模型配置提供；undefined会被移除。源码：[`apps/zcode-cli/packages/adapters/src/model/runner-options.ts:62`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts:62)。
- **`tools`**：模型请求的tools字段。位置：provider request；条件：调用方/模型配置提供；undefined会被移除。源码：[`apps/zcode-cli/packages/adapters/src/model/runner-options.ts:68`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts:68)。
- **`toolChoice`**：模型请求的toolChoice字段。位置：provider request；条件：调用方/模型配置提供；undefined会被移除。源码：[`apps/zcode-cli/packages/adapters/src/model/runner-options.ts:74`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts:74)。
- **`temperature`**：模型请求的temperature字段。位置：provider request；条件：调用方/模型配置提供；undefined会被移除。源码：[`apps/zcode-cli/packages/adapters/src/model/runner-options.ts:75`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts:75)。
- **`topP`**：模型请求的topP字段。位置：provider request；条件：调用方/模型配置提供；undefined会被移除。源码：[`apps/zcode-cli/packages/adapters/src/model/runner-options.ts:76`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts:76)。
- **`topK`**：模型请求的topK字段。位置：provider request；条件：调用方/模型配置提供；undefined会被移除。源码：[`apps/zcode-cli/packages/adapters/src/model/runner-options.ts:77`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts:77)。
- **`presencePenalty`**：模型请求的presencePenalty字段。位置：provider request；条件：调用方/模型配置提供；undefined会被移除。源码：[`apps/zcode-cli/packages/adapters/src/model/runner-options.ts:78`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts:78)。
- **`frequencyPenalty`**：模型请求的frequencyPenalty字段。位置：provider request；条件：调用方/模型配置提供；undefined会被移除。源码：[`apps/zcode-cli/packages/adapters/src/model/runner-options.ts:79`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts:79)。
- **`stopSequences`**：模型请求的stopSequences字段。位置：provider request；条件：调用方/模型配置提供；undefined会被移除。源码：[`apps/zcode-cli/packages/adapters/src/model/runner-options.ts:80`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts:80)。
- **`seed`**：模型请求的seed字段。位置：provider request；条件：调用方/模型配置提供；undefined会被移除。源码：[`apps/zcode-cli/packages/adapters/src/model/runner-options.ts:81`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts:81)。
- **`providerOptions`**：模型请求的providerOptions字段。位置：provider request；条件：调用方/模型配置提供；undefined会被移除。源码：[`apps/zcode-cli/packages/adapters/src/model/runner-options.ts:56`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts:56)。
- **`responseJsonSchema`**：非流式结构化输出约束，映射Output.object及原生格式。位置：generate request output；条件：调用方指定schema；非流式路径。源码：[`apps/zcode-cli/packages/adapters/src/model/runner-options.ts:82`](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts:82)。
- **`cacheControl`**：stable/dynamic系统块与最终非system消息缓存边界。位置：messages cache metadata；条件：applyCacheControl=true；provider映射时适配。源码：[`apps/zcode-cli/packages/core/src/runtime/helpers/provider-request-messages.ts:292`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/provider-request-messages.ts:292)。
- **`maxOutputTokens`**：主轮次按剩余上下文和模型输出上限分配。位置：request options / provider budget；条件：主对话请求。源码：[`apps/zcode-cli/packages/core/src/runtime/methods/turn-model-step.ts:245`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/turn-model-step.ts:245)。

## 独立模型调用

各自构造messages/tools/预算；不是全部塞入父请求。

- **`compact_summary`**：历史、压缩指令与compact工具生成压缩摘要。位置：separate model request；条件：手动/自动/反应式compact。源码：[`apps/zcode-cli/packages/core/src/runtime/methods/compact-active.ts:271`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/compact-active.ts:271)。
- **`memory_extraction`**：提取会话记忆的受限工具循环。位置：separate model request；条件：记忆提取调度触发。源码：[`apps/zcode-cli/packages/core/src/memory/extraction.ts:42`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/memory/extraction.ts:42)。
- **`memory_dream`**：整理已有记忆的独立提示与受限工具循环。位置：separate model request；条件：Dream调度触发。源码：[`apps/zcode-cli/packages/core/src/memory/dream.ts:18`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/memory/dream.ts:18)。
- **`memory_agent_loop`**：记忆任务公用generateText和工具结果循环。位置：separate model request；条件：记忆子任务执行。源码：[`apps/zcode-cli/packages/core/src/memory/memory-agent-loop.ts:75`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/memory/memory-agent-loop.ts:75)。
- **`memory_selector`**：按用户query和记忆catalog选择相关记忆，schema约束返回。位置：separate model request；条件：记忆召回且query适合。源码：[`apps/zcode-cli/packages/core/src/memory/recall/selector.ts:70`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/memory/recall/selector.ts:70)。
- **`session_title_generation`**：独立生成会话标题。位置：separate model request；条件：标题生成调度。源码：[`apps/zcode-cli/packages/core/src/runtime/methods/title-generation-sidecar.ts:150`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/title-generation-sidecar.ts:150)。
- **`goal_title_generation`**：独立生成目标摘要标题。位置：separate model request；条件：目标标题路径。源码：[`apps/zcode-cli/packages/core/src/runtime/methods/title-generation-sidecar.ts:66`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/title-generation-sidecar.ts:66)。
- **`goal_completion_verification`**：无工具独立验证目标完成度。位置：separate model request；条件：目标模式待结束。源码：[`apps/zcode-cli/packages/core/src/runtime/methods/target-completion-verification.ts:337`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/target-completion-verification.ts:337)。
- **`mcp_app_sampling`**：App传入systemPrompt及文本/图片消息的独立采样。位置：separate model request；条件：MCP App采样请求且输入能力允许。源码：[`apps/zcode-cli/packages/core/src/runtime/methods/sample-model.ts:22`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/sample-model.ts:22)。
- **`workspace_generate_text`**：workspace传入prompt/messages进行独立文本生成。位置：separate model request；条件：调用workspace文本生成API。源码：[`apps/zcode-cli/packages/core/src/runtime/methods/workspace-generate-text.ts:103`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/workspace-generate-text.ts:103)。
- **`model_connectivity_test`**：固定最小system+user探测，不混入主会话。位置：separate model request；条件：显式连通性测试。源码：[`apps/zcode-cli/packages/core/src/runtime/methods/workspace-generate-text.ts:52`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/workspace-generate-text.ts:52)。
- **`WebSearch`**：独立模型请求使用原生搜索工具。位置：separate model request；条件：WebSearch执行。源码：[`apps/zcode-cli/packages/core/src/tool/handlers/websearch.ts:82`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/tool/handlers/websearch.ts:82)。
- **`WebFetch_processing`**：网页正文和用户处理提示的无工具独立请求。位置：separate model request；条件：WebFetch prompt处理。源码：[`apps/zcode-cli/packages/core/src/tool/handlers/webfetch-processing.ts:20`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/tool/handlers/webfetch-processing.ts:20)。
- **`ReadSessionContext_summary`**：按需总结引用会话。位置：separate model request；条件：会话读取需要摘要。源码：[`apps/zcode-cli/packages/core/src/tool/handlers/read-session-context.ts:296`](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/tool/handlers/read-session-context.ts:296)。

## 审计边界

本报告根据最终请求adapter反向追踪、全packages模型调用点搜索和来源注册表核对；包含核心调用路径与发现的独立辅助请求。静态审计不能证明所有外部插件任意动态载荷的完整内容，也不能保证未来提交无新增。注册表完整性不等于每个事件分支经过运行时测试。本轮只读研究，无需对ZCode执行代码修改测试。

## 补充核对：输入字段与客户端上游来源

### ModelInputMessage / tool definitions / results

进入请求的真实结构字段，和组装函数分开列出。

- **`role`**：消息角色：system/user/assistant/tool；没有developer分支。位置：messages[]；条件：存在对应历史/结果/缓存字段；由provider转换。源码：[apps/zcode-cli/packages/contracts/src/model/index.ts:420](D:/GitHub/ZCode/apps/zcode-cli/packages/contracts/src/model/index.ts:420)。
- **`content`**：文本或模型内容块数组。位置：messages[]；条件：存在对应历史/结果/缓存字段；由provider转换。源码：[apps/zcode-cli/packages/contracts/src/model/index.ts:421](D:/GitHub/ZCode/apps/zcode-cli/packages/contracts/src/model/index.ts:421)。
- **`toolCalls`**：assistant历史工具调用列表。位置：messages[]；条件：存在对应历史/结果/缓存字段；由provider转换。源码：[apps/zcode-cli/packages/contracts/src/model/index.ts:423](D:/GitHub/ZCode/apps/zcode-cli/packages/contracts/src/model/index.ts:423)。
- **`toolCallId`**：结果关联原工具调用ID。位置：messages[]；条件：存在对应历史/结果/缓存字段；由provider转换。源码：[apps/zcode-cli/packages/contracts/src/model/index.ts:164](D:/GitHub/ZCode/apps/zcode-cli/packages/contracts/src/model/index.ts:164)。
- **`toolName`**：工具结果关联工具名称。位置：messages[]；条件：存在对应历史/结果/缓存字段；由provider转换。源码：[apps/zcode-cli/packages/contracts/src/model/index.ts:425](D:/GitHub/ZCode/apps/zcode-cli/packages/contracts/src/model/index.ts:425)。
- **`isError`**：结果错误标记，provider投影错误输出。位置：messages[]；条件：存在对应历史/结果/缓存字段；由provider转换。源码：[apps/zcode-cli/packages/contracts/src/model/index.ts:426](D:/GitHub/ZCode/apps/zcode-cli/packages/contracts/src/model/index.ts:426)。
- **`cacheControl`**：消息缓存控制元数据。位置：messages[]；条件：存在对应历史/结果/缓存字段；由provider转换。源码：[apps/zcode-cli/packages/contracts/src/model/index.ts:422](D:/GitHub/ZCode/apps/zcode-cli/packages/contracts/src/model/index.ts:422)。
- **`name`**：工具名称，作为SDK tools对象key。位置：tools[]；条件：工具可见且模型/provider允许。源码：[apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:28](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:28)。
- **`description`**：工具说明（含modelInstructions拼接结果）。位置：tools[]；条件：工具可见且模型/provider允许。源码：[apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:36](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:36)。
- **`inputSchema`**：参数JSON schema，provider再转协议parameters/input_schema。位置：tools[]；条件：工具可见且模型/provider允许。源码：[apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:37](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:37)。
- **`strict`**：受资格门控的严格工具参数约束。位置：tools[]；条件：工具可见且模型/provider允许。源码：[apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:44](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/tool-transform.ts:44)。
- **`toolCalls.id`**：工具调用唯一ID。位置：assistant history / toolCalls[]；条件：历史中存在工具调用。源码：[apps/zcode-cli/packages/contracts/src/model/index.ts:340](D:/GitHub/ZCode/apps/zcode-cli/packages/contracts/src/model/index.ts:340)。
- **`toolCalls.name`**：工具调用目标名称。位置：assistant history / toolCalls[]；条件：历史中存在工具调用。源码：[apps/zcode-cli/packages/contracts/src/model/index.ts:341](D:/GitHub/ZCode/apps/zcode-cli/packages/contracts/src/model/index.ts:341)。
- **`toolCalls.input`**：工具调用参数。位置：assistant history / toolCalls[]；条件：历史中存在工具调用。源码：[apps/zcode-cli/packages/contracts/src/model/index.ts:342](D:/GitHub/ZCode/apps/zcode-cli/packages/contracts/src/model/index.ts:342)。

### 用户输入前的实际来源序列化

仅审计最终流入LLM的内容，不将界面类型当Harness模块。

- **`pluginUiContexts`**：插件text与structuredContent拼接# Plugin context；图片另作附件。位置：current user prompt / images附件；条件：对应内容被用户加入或gen-ui状态存在；不代表每轮固定出现。源码：[packages/ui/src/plugin-ui/domain/pluginUiModelContext.ts:46](D:/GitHub/ZCode/packages/ui/src/plugin-ui/domain/pluginUiModelContext.ts:46)。
- **`ui/update-model-context`**：插件上下文投递至当前composer，用户可见可删，下一轮发送。位置：current user prompt / images附件；条件：对应内容被用户加入或gen-ui状态存在；不代表每轮固定出现。源码：[packages/ui/src/plugin-ui/adapters/pluginUiInteractions.ts:93](D:/GitHub/ZCode/packages/ui/src/plugin-ui/adapters/pluginUiInteractions.ts:93)。
- **`conversationSelections`**：选中的会话内容拼入当前user正文。位置：current user prompt / images附件；条件：对应内容被用户加入或gen-ui状态存在；不代表每轮固定出现。源码：[packages/shared/src/conversationSelection.ts:24](D:/GitHub/ZCode/packages/shared/src/conversationSelection.ts:24)。
- **`codeComments`**：代码评注与所指代码上下文拼入user正文。位置：current user prompt / images附件；条件：对应内容被用户加入或gen-ui状态存在；不代表每轮固定出现。源码：[packages/ui/src/lib/codeCommentContext.ts:145](D:/GitHub/ZCode/packages/ui/src/lib/codeCommentContext.ts:145)。
- **`webElements`**：网页选中元素上下文拼入user正文。位置：current user prompt / images附件；条件：对应内容被用户加入或gen-ui状态存在；不代表每轮固定出现。源码：[packages/ui/src/lib/webElementContext.ts:193](D:/GitHub/ZCode/packages/ui/src/lib/webElementContext.ts:193)。
- **`pptxElements`**：演示文稿元素评注JSON拼入user正文。位置：current user prompt / images附件；条件：对应内容被用户加入或gen-ui状态存在；不代表每轮固定出现。源码：[packages/ui/src/lib/pptxElementReference.ts:241](D:/GitHub/ZCode/packages/ui/src/lib/pptxElementReference.ts:241)。
- **`untrusted_gen_ui_state`**：只选公开modelContent，排序和字节预算后附到user正文；私有状态不投递。位置：current user prompt / images附件；条件：对应内容被用户加入或gen-ui状态存在；不代表每轮固定出现。源码：[packages/shared/src/gen-ui/contract.ts:195](D:/GitHub/ZCode/packages/shared/src/gen-ui/contract.ts:195)。
- **`serializeComposerPromptContexts`**：五类用户附加上下文按固定顺序序列化。位置：current user prompt / images附件；条件：对应内容被用户加入或gen-ui状态存在；不代表每轮固定出现。源码：[packages/ui/src/v4/composer/composerPromptContexts.ts:57](D:/GitHub/ZCode/packages/ui/src/v4/composer/composerPromptContexts.ts:57)。

### Skill catalog / loaded content

实际被呈现的技能元数据与正文；不是整个frontmatter对象自动发送。

- **`qualifiedName / name`**：带插件命名空间的技能名及可用别名。位置：skills_listing meta_user；条件：技能目录被启用；预算允许相应说明。源码：[apps/zcode-cli/packages/core/src/context/sections/skills.ts:72](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/skills.ts:72)。
- **`description / whenToUse`**：技能说明与适用场景拼接、截断、超预算仅留名与路径。位置：skills_listing meta_user；条件：技能目录被启用；预算允许相应说明。源码：[apps/zcode-cli/packages/core/src/context/sections/skills.ts:61](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/skills.ts:61)。
- **`path`**：技能源文件路径。位置：skills_listing meta_user；条件：技能目录被启用；预算允许相应说明。源码：[apps/zcode-cli/packages/core/src/context/sections/skills.ts:55](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/skills.ts:55)。
- **`loaded.content / baseDirectory`**：Skill按需返回完整正文、目录和截断标记；目录变量在此展开。位置：Skill tool result；条件：显式加载技能；普通100000字节/动态工作流200000字节正文上限。源码：[apps/zcode-cli/packages/core/src/tool/handlers/skill.ts:81](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/tool/handlers/skill.ts:81)。

### SubagentContextBuilder / workflowActor

子代理拥有自己的请求；不同分支不要混为统一父prompt。

- **`subagent_agent_prompt`**：profile/request专属agentPrompt，追加持久记忆提示。位置：child system；条件：经典Agent派生；prompt非空。源码：[apps/zcode-cli/packages/core/src/subagent/context-builder.ts:118](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/subagent/context-builder.ts:118)。
- **`subagent_notes`**：子代理通用文件路径、汇报和交流约定。位置：child system；条件：经典Agent派生。源码：[apps/zcode-cli/packages/core/src/subagent/context-builder.ts:130](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/subagent/context-builder.ts:130)。
- **`subagent_environment`**：cwd、Git标记、平台、Shell、系统版本、执行模型。位置：child system；条件：经典Agent派生。源码：[apps/zcode-cli/packages/core/src/subagent/context-builder.ts:137](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/subagent/context-builder.ts:137)。
- **`userInstructions`**：子代理可注入项目规则；Explore与profile注入开关参与判断。位置：child meta_user；条件：按profile、内置Explore和规则加载门控。源码：[apps/zcode-cli/packages/core/src/runtime/methods/subagent.ts:103](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/subagent.ts:103)。
- **`skills`**：按profile选择子代理技能集合。位置：child meta_user/tools；条件：按profile技能与父能力约束。源码：[apps/zcode-cli/packages/core/src/runtime/methods/subagent.ts:189](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/subagent.ts:189)。
- **`toolset`**：Explore只读搜索工具面和main完整工具面分离。位置：child tools；条件：按profile及全局disallowlist。源码：[apps/zcode-cli/packages/core/src/runtime/methods/subagent.ts:300](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/subagent.ts:300)。
- **`resume`**：恢复子会话历史，执行模型仍由本轮profile选择。位置：child history；条件：子任务恢复。源码：[apps/zcode-cli/packages/core/src/runtime/methods/subagent.ts:417](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/subagent.ts:417)。
- **`workflowActor / persona`**：动态工作流身份契约叠加persona，跳过面向用户的动态行为段。位置：workflow child system；条件：动态工作流actor路径；非customSystemPrompt。源码：[apps/zcode-cli/packages/core/src/context/sections/workflow-actor.ts:70](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/workflow-actor.ts:70)。

### Hook output → model feedback

Hook原始配置和控制字段不全发模型；只追踪实际呈现分支。

- **`additionalContext / additional_context`**：转additionalContexts后进入提醒或工具结果。位置：hook-derived message/tool result 或 harness control；条件：Hook返回非空内容。源码：[apps/zcode-cli/packages/core/src/hooks/output.ts:48](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/hooks/output.ts:48)。
- **`systemMessage / reason`**：Stop block时纳入额外上下文；其他事件可仅作为控制原因。位置：hook-derived message/tool result 或 harness control；条件：Stop Hook请求继续/阻止结束时。源码：[apps/zcode-cli/packages/core/src/hooks/output.ts:44](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/hooks/output.ts:44)。
- **`decision / continue / stopReason`**：控制阻断与继续，不能默认当作提示字段。位置：hook-derived message/tool result 或 harness control；条件：按事件控制逻辑，返回原因可能投影工具失败/继续提示。源码：[apps/zcode-cli/packages/core/src/hooks/output.ts:20](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/hooks/output.ts:20)。

### 运行门控与结果投影

真实条件和内部机制，单列以免误作提示字段。

- **`runtime_mode / plan`**：计划模式间隔注入完整/简短计划约束。位置：runtime reminder；条件：planEnabled 且间隔满足。源码：[apps/zcode-cli/packages/core/src/runtime/helpers/runtime-reminders.ts:186](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/runtime-reminders.ts:186)。
- **`modelContent`**：输出对象先按工具规则序列化、限制、artifact化后回填。位置：tool result；条件：工具执行完成。源码：[apps/zcode-cli/packages/core/src/tool/executor/result-serialization.ts:55](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/tool/executor/result-serialization.ts:55)。
- **`responseJsonSchema`**：记忆selector等辅助请求实际用schema，而不是泛称每轮必须有output contract。位置：auxiliary output parameter；条件：memory selector调用。源码：[apps/zcode-cli/packages/core/src/memory/recall/selector.ts:89](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/memory/recall/selector.ts:89)。
- **`providerEntries / prompt`**：记忆任务继承捕获上下文，再追加独立任务user prompt。位置：memory auxiliary messages；条件：提取/Dream任务。源码：[apps/zcode-cli/packages/core/src/runtime/helpers/project-memory-agent.ts:81](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/project-memory-agent.ts:81)。

MCP资源明确已实现list/read/templates/subscription适配接口（adapters/src/mcp/index.ts:537起），但当前发现调用链来自session-facade及mcp-ui；不能把这些适配器API自动当作模型工具表或系统提示。对server instructions自动注入与MCP prompts自动catalog，本轮未找到本地证据，不应写作已实现输入。

## 最终补充：真实组装与预算、规则发现

`desktop_context` 已按 desktop.ts:47 核对为 stable，不是 dynamic；其他section的injectionTarget/cacheHint已逐文件复核。结构化输出Output.object仅在createGenerateTextOptions非流式路径，stream options没有output字段。

### 组装排序、压缩与预算

这些是改变实际输入选择/顺序/体积的机制，不是新增prompt字段。

- **`orderSectionsForInjection`**：system-stable→system-dynamic→meta_user-stable→meta_user-dynamic的固定排序。位置：assembly / messages projection / budget；条件：ContextBuilder构建。源码：[apps/zcode-cli/packages/core/src/context/builder.ts:313](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/builder.ts:313)。
- **`skillMetadataBudget`**：技能目录说明预算；超过时退化名称/别名/路径列表。位置：assembly / messages projection / budget；条件：存在技能目录；调用方可覆盖预算。源码：[apps/zcode-cli/packages/core/src/context/sections/skills.ts:9](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/skills.ts:9)。
- **`assembleSystemMessages`**：CLI前缀、stable正文、dynamic正文分块和缓存标记。位置：assembly / messages projection / budget；条件：主ContextBuilder构建。源码：[apps/zcode-cli/packages/core/src/context/builder.ts:234](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/builder.ts:234)。
- **`assembleMetaUserAttachments`**：skills_listing与context_prefix分别聚合。位置：assembly / messages projection / budget；条件：存在对应section。源码：[apps/zcode-cli/packages/core/src/context/builder.ts:282](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/builder.ts:282)。
- **`finalizeLatestNonSystemMessageCacheControl`**：角色与位置投影完成后设置最后非system缓存断点。位置：assembly / messages projection / budget；条件：applyCacheControl=true；skipCacheWrite时前移。源码：[apps/zcode-cli/packages/core/src/runtime/helpers/provider-request-messages.ts:292](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/provider-request-messages.ts:292)。
- **`executeManualCompact`**：显式手动摘要压缩。位置：assembly / messages projection / budget；条件：用户请求compact。源码：[apps/zcode-cli/packages/core/src/runtime/methods/compact.ts:45](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/compact.ts:45)。
- **`autoCompactIfNeeded`**：达到上下文阈值时自动摘要压缩。位置：assembly / messages projection / budget；条件：自动压缩启用且阈值满足。源码：[apps/zcode-cli/packages/core/src/runtime/methods/compact.ts:184](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/compact.ts:184)。
- **`reactiveCompactAfterContextExceeded`**：模型返回真实输入超窗后压缩并恢复。位置：assembly / messages projection / budget；条件：实际context exceeded错误。源码：[apps/zcode-cli/packages/core/src/runtime/methods/compact.ts:355](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/compact.ts:355)。
- **`shouldAutoCompact`**：按有效上下文窗口、输出预留、buffer与usage/估算决定是否压缩。位置：assembly / messages projection / budget；条件：压缩策略检查。源码：[apps/zcode-cli/packages/core/src/compact/policy.ts:90](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/compact/policy.ts:90)。
- **`getMessagesToSummarize`**：去掉上下文前缀，选择待摘要会话历史。位置：assembly / messages projection / budget；条件：摘要压缩构造。源码：[apps/zcode-cli/packages/core/src/compact/manual.ts:61](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/compact/manual.ts:61)。
- **`COMPACT_PROMPT_TOO_LONG_RETRY_MARKER`**：压缩请求本身过长时的早期历史截断提示。位置：assembly / messages projection / budget；条件：压缩请求过长重试路径。源码：[apps/zcode-cli/packages/core/src/compact/manual.ts:56](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/compact/manual.ts:56)。
- **`microcompactIfNeeded`**：模型调用前对本地历史工具结果做微压缩。位置：assembly / messages projection / budget；条件：按配置启用且触发。源码：[apps/zcode-cli/packages/core/src/runtime/methods/microcompact.ts:24](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/microcompact.ts:24)。
- **`maybeLocalMicrocompactMessages`**：保留最近工具结果组，旧可压缩工具内容替换清理占位。位置：assembly / messages projection / budget；条件：阈值或空闲触发且达到最小token节省。源码：[apps/zcode-cli/packages/core/src/compact/microcompact.ts:85](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/compact/microcompact.ts:85)。
- **`collectCompactableToolResultGroups`**：只清理指定工具；默认不清错误；按assistant工具调用分组。位置：assembly / messages projection / budget；条件：microcompact候选筛选。源码：[apps/zcode-cli/packages/core/src/compact/microcompact.ts:201](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/compact/microcompact.ts:201)。
- **`hasMediaToolResultContent`**：image/video/file工具结果受保护不被微压缩清理。位置：assembly / messages projection / budget；条件：工具结果含受保护媒体。源码：[apps/zcode-cli/packages/core/src/compact/microcompact.ts:253](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/compact/microcompact.ts:253)。
- **`MICROCOMPACT_CLEARED_TOOL_RESULT_MESSAGE`**：旧工具正文被清理后的模型可见占位文案。位置：assembly / messages projection / budget；条件：该工具结果被microcompact清理。源码：[apps/zcode-cli/packages/core/src/compact/microcompact.ts:14](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/compact/microcompact.ts:14)。
- **`serializeOutput / resultBudget`**：按maxModelBytes/strategy裁剪或artifact保存，回传预览与截断说明。位置：assembly / messages projection / budget；条件：工具返回结果超过预算或需artifact化。源码：[apps/zcode-cli/packages/core/src/tool/executor/result-serialization.ts:46](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/tool/executor/result-serialization.ts:46)。
- **`projectMessagesForModelMediaPolicy`**：先按模型媒体能力投影，再执行统一请求媒体预算。位置：assembly / messages projection / budget；条件：主/辅助调用进入该模型策略边界。源码：[apps/zcode-cli/packages/core/src/runtime/helpers/media-budget.ts:51](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/media-budget.ts:51)。
- **`projectMessagesForMediaBudget`**：保护最新真实用户媒体；优先保留较新历史媒体，旧媒体用占位替换。位置：assembly / messages projection / budget；条件：媒体编码总量超预算。源码：[apps/zcode-cli/packages/core/src/runtime/helpers/media-budget.ts:75](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/media-budget.ts:75)。
- **`DEFAULT_MODEL_REQUEST_MEDIA_BUDGET_BYTES`**：模型请求媒体合计默认40MiB；当前附件本身超限则拒绝。位置：assembly / messages projection / budget；条件：含媒体的模型请求。源码：[apps/zcode-cli/packages/core/src/runtime/helpers/media-budget.ts:28](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/media-budget.ts:28)。
- **`projectMessagesForInputFormat`**：按模型text/image/video/file能力决定保留/降级。位置：assembly / messages projection / budget；条件：模型不支持输入媒体类型。源码：[apps/zcode-cli/packages/core/src/runtime/helpers/media-capability.ts:30](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/media-capability.ts:30)。
- **`estimateCurrentModelInputTokens`**：实际消息与来源条目的当前输入token估算。位置：assembly / messages projection / budget；条件：预算与压缩决策。源码：[apps/zcode-cli/packages/core/src/runtime/methods/compact.ts:345](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/compact.ts:345)。

### 用户与项目规则发现

真实默认是AGENTS.md，不是默认遍历所有目录规则或默认加载CLAUDE.md。

- **`DEFAULT_PRIORITY_FILES`**：默认候选文件仅AGENTS.md。位置：context source → request_user_context → context_prefix；条件：未覆盖priorityFiles。源码：[apps/zcode-cli/packages/adapters/src/context/index.ts:24](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/context/index.ts:24)。
- **`resolveUserInstructions`**：合并用户默认文件与最近的workspace规则来源。位置：context source → request_user_context → context_prefix；条件：上下文source加载。源码：[apps/zcode-cli/packages/adapters/src/context/index.ts:94](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/context/index.ts:94)。
- **`findDefaultUserInstructionFile`**：从HOME/USERPROFILE目录读取.zcode/AGENTS.md。位置：context source → request_user_context → context_prefix；条件：priorityFiles包含AGENTS.md且文件存在。源码：[apps/zcode-cli/packages/adapters/src/context/index.ts:229](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/context/index.ts:229)。
- **`findInstructionFile`**：从工作目录向项目根或文件系统根向上找，命中首个候选即返回。位置：context source → request_user_context → context_prefix；条件：workspace规则查找；非全祖先规则累加。源码：[apps/zcode-cli/packages/adapters/src/context/index.ts:204](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/context/index.ts:204)。
- **`dedupeInstructionFileCandidates`**：用户规则与workspace规则候选按绝对路径去重。位置：context source → request_user_context → context_prefix；条件：候选文件存在。源码：[apps/zcode-cli/packages/adapters/src/context/index.ts:142](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/context/index.ts:142)。
- **`readInstructionSource / DEFAULT_MAX_BYTES`**：逐来源默认最大100KiB；保留来源与截断标记。位置：context source → request_user_context → context_prefix；条件：读取候选规则文件。源码：[apps/zcode-cli/packages/adapters/src/context/index.ts:159](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/context/index.ts:159)。
- **`mergeInstructionSources`**：按user→workspace顺序合并来源，正文保留文件路径及scope。位置：context source → request_user_context → context_prefix；条件：存在成功读取规则。源码：[apps/zcode-cli/packages/adapters/src/context/index.ts:187](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/context/index.ts:187)。


### 压缩选择、重试媒体与读状态恢复补充

- **`projectCompactMediaForRetry`**：压缩重试时把媒体投影占位，保留工具关联和官方CUA帧约束；条件：摘要请求媒体重试路径。源码：[apps/zcode-cli/packages/core/src/runtime/helpers/compact-media.ts:19](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/compact-media.ts:19)。
- **`buildPostCompactReadStateReminderEntries`**：压缩后恢复最近Read文件内容或路径引用，去重已保留文件并应用文件数/token上限；条件：压缩完成且存在读文件状态。源码：[apps/zcode-cli/packages/core/src/runtime/helpers/compact-post-reminders.ts:8](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/compact-post-reminders.ts:8)。
- **`selectCompactEntries`**：按assistant起始轮次分组选择摘要范围并保留近期组；条件：自动/手动压缩选择，按trigger决定近期保留。源码：[apps/zcode-cli/packages/core/src/runtime/helpers/compact-selection.ts:30](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/compact-selection.ts:30)。
- **`selectCompactEntriesAfterPromptTooLong`**：摘要请求超长后把更多近期组移出摘要而保留原文；条件：摘要promptTooLong且仍可调整组数。源码：[apps/zcode-cli/packages/core/src/runtime/helpers/compact-selection.ts:59](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/compact-selection.ts:59)。
- **`selectCompactEntriesForInitialPromptTooLong`**：初次超长时按token缺口预选更多需保留近期组；条件：初始promptTooLong、可计算token差额且组数足够。源码：[apps/zcode-cli/packages/core/src/runtime/helpers/compact-selection.ts:103](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/helpers/compact-selection.ts:103)。
