# 旧页 LLM 输入清单的语义处置追溯

**范围：本报告仅追溯旧页，不是完整新架构清单；未逐项深入验证的项目不能当作已实现事实。两仓专项源码审计是新清单的事实依据。**

审计基线：ZCode `aac4755666d09fdcd70272fcf063c077a639015f`；Deepseek-Harness `86a402200d95fecef4529d969836f1fe13c6cb0d`。只读源码，未调用模型。

- 这是对原172项的保守处置清单；未逐项证实的项明确标未证实，绝不表示能力不存在。
- system_prompt/developer_prompt/材料语义分类不是源码架构，应以两仓真实接口重排。
- planning_prompt 本轮未找到同名独立调用family；review 有 dsh experimental/auto-review；verification 有 ZCode target-completion-verification。
- 独立调用 family 的公共接口可由更多业务触发，本表不是按函数名推断业务全部场景。
- dsh MCP resources 已实现；MCP prompts 本轮未检出，不能把协议能力直接算项目能力。

## 最终请求证据

- zprompt: [D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts)
- dprompt: [D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts)
- zprovider: [D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts)
- dprovider: [D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts)
- dtypes: [D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)
- zmedia: [D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts)
- dpi: [D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)
- zreminder: [D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)
- dmcp: [D:/GitHub/Deepseek-Harness/packages/mcp/mcp-resources/src/index.ts](D:/GitHub/Deepseek-Harness/packages/mcp/mcp-resources/src/index.ts)
- zmemory: [D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/memory.ts](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/memory.ts)

ZCode runner-options.ts:62–85 映射消息、工具、采样和结构化输出，:123–143 流式路径不含 Output.object。dsh serialize.ts 的 serialize() 返回 model/stream/messages/max_tokens/thinking/output_config/system/temperature/stop_sequences/tools，开发者事件转换为历史 system；pi-ai context.ts 转为 systemPrompt/messages/tools。

## 调用控制与模型内容

### modelVisible

- system 文本或 leading system message
- messages 文本/图片/条件媒体
- tools name/description/schema
- reasoning/tool-call/tool-result 历史
- dsh developer 的工具增删及文本更新

### generationControl

- model/provider route
- temperature
- maxTokens/max_tokens
- reasoningEffort/thinking/output_config.effort
- stop/stop_sequences（dsh pi-ai 明确拒绝 stop）
- ZCode toolChoice/topP/topK/presencePenalty/frequencyPenalty/seed
- ZCode 非流式 responseJsonSchema→Output.object
- 缓存策略/边界，影响服务处理而非普通文本指令

### transportInternal

- abortSignal/signal
- headers/authorization
- sessionId/purpose attribution
- maxRetries/record IO/statusSink/request observations
- durable attachment refs 与 toolHistory：必须投影，不能把内部对象等同模型文本

## 已定位调用 family

|仓库|调用 family|源码（仓库 packages 下）|
|---|---|---|
|ZCode|主循环|core/src/runtime/methods/model.ts:142,228|
|ZCode|压缩摘要|core/src/runtime/methods/compact-summary-model-request.ts:297,306|
|ZCode|记忆召回选择|core/src/memory/recall/selector.ts:110|
|ZCode|记忆工作代理|core/src/memory/memory-agent-loop.ts:75|
|ZCode|目标完成验证|core/src/runtime/methods/target-completion-verification.ts:337|
|ZCode|会话标题|core/src/runtime/methods/title-generation-sidecar.ts:150|
|ZCode|sample model 接口|core/src/runtime/methods/sample-model.ts:81|
|ZCode|workspace 文本接口|core/src/runtime/methods/workspace-generate-text.ts:94,217|
|ZCode|读取会话的摘要处理|core/src/tool/handlers/read-session-context.ts:348|
|ZCode|网页获取处理|core/src/tool/handlers/webfetch-processing.ts:66|
|ZCode|网页搜索模型调用|core/src/tool/handlers/websearch.ts:121|
|dsh|主循环/子代理共用 loop|core/agent-loop/src/agent.ts:453|
|dsh|压缩摘要|compaction/compaction-basic/src/summarizer.ts:163|
|dsh|会话标题|session/session-title-llm/src/index.ts:278|
|dsh|实验自动审查|experimental/auto-review/src/index.ts:635|

## 原172项语义处置建议（不是逐项实现认证）

所有“合并/改名”仅说明原页面不可把泛用语义标签视为独立模块；具体保留的源码名称需结合两份仓库审计报告。

|原项|处置|ZCode|dsh|证据|
|---|---|---|---|---|
|system_prompt--identity|改名合并|合并到源码实际 context sections，不保留本项为独立结构字段|合并到实际 PromptSection/SECTION_ORDERS，不把语义分类当运行时模块|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts)|
|system_prompt--role|改名合并|合并到源码实际 context sections，不保留本项为独立结构字段|合并到实际 PromptSection/SECTION_ORDERS，不把语义分类当运行时模块|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts)|
|system_prompt--objectives|改名合并|合并到源码实际 context sections，不保留本项为独立结构字段|合并到实际 PromptSection/SECTION_ORDERS，不把语义分类当运行时模块|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts)|
|system_prompt--instruction_hierarchy|改名合并|合并到源码实际 context sections，不保留本项为独立结构字段|合并到实际 PromptSection/SECTION_ORDERS，不把语义分类当运行时模块|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts)|
|system_prompt--autonomy_rules|改名合并|合并到源码实际 context sections，不保留本项为独立结构字段|合并到实际 PromptSection/SECTION_ORDERS，不把语义分类当运行时模块|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts)|
|system_prompt--workflow_rules|改名合并|合并到源码实际 context sections，不保留本项为独立结构字段|合并到实际 PromptSection/SECTION_ORDERS，不把语义分类当运行时模块|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts)|
|system_prompt--tool_usage_rules|改名合并|合并到源码实际 context sections，不保留本项为独立结构字段|合并到实际 PromptSection/SECTION_ORDERS，不把语义分类当运行时模块|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts)|
|system_prompt--delegation_rules|改名合并|合并到源码实际 context sections，不保留本项为独立结构字段|合并到实际 PromptSection/SECTION_ORDERS，不把语义分类当运行时模块|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts)|
|system_prompt--safety_rules|改名合并|合并到源码实际 context sections，不保留本项为独立结构字段|合并到实际 PromptSection/SECTION_ORDERS，不把语义分类当运行时模块|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts)|
|system_prompt--communication_style|改名合并|合并到源码实际 context sections，不保留本项为独立结构字段|合并到实际 PromptSection/SECTION_ORDERS，不把语义分类当运行时模块|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts)|
|system_prompt--output_rules|改名合并|合并到源码实际 context sections，不保留本项为独立结构字段|合并到实际 PromptSection/SECTION_ORDERS，不把语义分类当运行时模块|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts)|
|system_prompt--completion_criteria|改名合并|合并到源码实际 context sections，不保留本项为独立结构字段|合并到实际 PromptSection/SECTION_ORDERS，不把语义分类当运行时模块|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/identity.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/core/system-prompt/src/index.ts)|
|developer_prompt--application_instructions|删除通用层级|本轮未发现该六项独立 developer_prompt 层|developer 为动态开发者事件，投影 system 更新；不是本页六项 developer_prompt|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts)|
|developer_prompt--execution_constraints|删除通用层级|本轮未发现该六项独立 developer_prompt 层|developer 为动态开发者事件，投影 system 更新；不是本页六项 developer_prompt|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts)|
|developer_prompt--approval_rules|删除通用层级|本轮未发现该六项独立 developer_prompt 层|developer 为动态开发者事件，投影 system 更新；不是本页六项 developer_prompt|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts)|
|developer_prompt--sandbox_rules|删除通用层级|本轮未发现该六项独立 developer_prompt 层|developer 为动态开发者事件，投影 system 更新；不是本页六项 developer_prompt|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts)|
|developer_prompt--collaboration_rules|删除通用层级|本轮未发现该六项独立 developer_prompt 层|developer 为动态开发者事件，投影 system 更新；不是本页六项 developer_prompt|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts)|
|developer_prompt--task_specific_rules|删除通用层级|本轮未发现该六项独立 developer_prompt 层|developer 为动态开发者事件，投影 system 更新；不是本页六项 developer_prompt|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts)|
|user_and_project_instructions--user_preferences|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|user_and_project_instructions--global_instructions|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|user_and_project_instructions--project_instructions|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|user_and_project_instructions--directory_instructions|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|user_and_project_instructions--AGENTS.md|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|user_and_project_instructions--CLAUDE.md|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|task_context--user_goal|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|task_context--acceptance_criteria|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|task_context--current_plan|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|task_context--todo_list|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|task_context--task_status|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|task_context--execution_progress|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|task_context--pending_questions|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|environment_context--working_directory|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|environment_context--workspace_roots|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|environment_context--operating_system|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|environment_context--shell|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|environment_context--current_date|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|environment_context--timezone|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|environment_context--repository_context|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|environment_context--git_status|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|environment_context--runtime_capabilities|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|memory_context--user_memory|合并并注明单仓|存在文件记忆及召回，按实际 index/recall/update 组织；user/project/session 不是本轮核实的独立槽位|本轮未找到同等持久记忆注入模块；不能假定|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/memory.ts)|
|memory_context--project_memory|合并并注明单仓|存在文件记忆及召回，按实际 index/recall/update 组织；user/project/session 不是本轮核实的独立槽位|本轮未找到同等持久记忆注入模块；不能假定|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/memory.ts)|
|memory_context--session_memory|合并并注明单仓|存在文件记忆及召回，按实际 index/recall/update 组织；user/project/session 不是本轮核实的独立槽位|本轮未找到同等持久记忆注入模块；不能假定|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/memory.ts)|
|memory_context--recalled_memory|合并并注明单仓|存在文件记忆及召回，按实际 index/recall/update 组织；user/project/session 不是本轮核实的独立槽位|本轮未找到同等持久记忆注入模块；不能假定|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/memory.ts)|
|memory_context--memory_updates|合并并注明单仓|存在文件记忆及召回，按实际 index/recall/update 组织；user/project/session 不是本轮核实的独立槽位|本轮未找到同等持久记忆注入模块；不能假定|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/context/sections/memory.ts)|
|retrieved_context--file_content|合并到工具结果/显式附件|本轮不支持把材料种类另画成已实现的独立检索管线|本轮不支持把材料种类另画成已实现的独立检索管线|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|retrieved_context--code_snippets|合并到工具结果/显式附件|本轮不支持把材料种类另画成已实现的独立检索管线|本轮不支持把材料种类另画成已实现的独立检索管线|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|retrieved_context--search_results|合并到工具结果/显式附件|本轮不支持把材料种类另画成已实现的独立检索管线|本轮不支持把材料种类另画成已实现的独立检索管线|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|retrieved_context--web_content|合并到工具结果/显式附件|本轮不支持把材料种类另画成已实现的独立检索管线|本轮不支持把材料种类另画成已实现的独立检索管线|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|retrieved_context--documentation|合并到工具结果/显式附件|本轮不支持把材料种类另画成已实现的独立检索管线|本轮不支持把材料种类另画成已实现的独立检索管线|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|retrieved_context--diagnostics|合并到工具结果/显式附件|本轮不支持把材料种类另画成已实现的独立检索管线|本轮不支持把材料种类另画成已实现的独立检索管线|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|retrieved_context--citations|合并到工具结果/显式附件|本轮不支持把材料种类另画成已实现的独立检索管线|本轮不支持把材料种类另画成已实现的独立检索管线|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|conversation_history--user_messages|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|conversation_history--assistant_messages|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|conversation_history--tool_calls|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|conversation_history--tool_results|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|conversation_history--historical_injections|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|conversation_history--conversation_summary|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|current_input--user_message|改名合并|按实际 ModelMessageContentBlock 投影，不等同 UI 原始附件|ContentBlockMap: text/reasoning/image/file/tool-call/tool-addition/tool-removal；file 在请求前转文本|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|current_input--selected_text|改名合并|按实际 ModelMessageContentBlock 投影，不等同 UI 原始附件|ContentBlockMap: text/reasoning/image/file/tool-call/tool-addition/tool-removal；file 在请求前转文本|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|current_input--referenced_files|改名合并|按实际 ModelMessageContentBlock 投影，不等同 UI 原始附件|ContentBlockMap: text/reasoning/image/file/tool-call/tool-addition/tool-removal；file 在请求前转文本|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|current_input--attachments|改名合并|按实际 ModelMessageContentBlock 投影，不等同 UI 原始附件|ContentBlockMap: text/reasoning/image/file/tool-call/tool-addition/tool-removal；file 在请求前转文本|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|current_input--images|改名合并|按实际 ModelMessageContentBlock 投影，不等同 UI 原始附件|ContentBlockMap: text/reasoning/image/file/tool-call/tool-addition/tool-removal；file 在请求前转文本|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|current_input--audio|删除直接音频输入|出站模型内容类型本轮未检出 audio|核心出站模态只声明 text/image，转录不等于原始音频进模型|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|current_input--video|保留并注明单仓/模型条件|video 经 file part/patch SDK，受 inputFormat 能力约束|核心出站内容类型本轮未检出 video|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/transform.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|compaction_context--conversation_summary|合并为压缩摘要/保留消息|其余为摘要可能承载的语义信息，不是独立请求字段|其余为摘要可能承载的语义信息，不是独立请求字段|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/compact-summary-model-request.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/summarizer.ts)|
|compaction_context--retained_messages|合并为压缩摘要/保留消息|其余为摘要可能承载的语义信息，不是独立请求字段|其余为摘要可能承载的语义信息，不是独立请求字段|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/compact-summary-model-request.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/summarizer.ts)|
|compaction_context--task_state|合并为压缩摘要/保留消息|其余为摘要可能承载的语义信息，不是独立请求字段|其余为摘要可能承载的语义信息，不是独立请求字段|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/compact-summary-model-request.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/summarizer.ts)|
|compaction_context--decision_record|合并为压缩摘要/保留消息|其余为摘要可能承载的语义信息，不是独立请求字段|其余为摘要可能承载的语义信息，不是独立请求字段|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/compact-summary-model-request.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/summarizer.ts)|
|compaction_context--unfinished_work|合并为压缩摘要/保留消息|其余为摘要可能承载的语义信息，不是独立请求字段|其余为摘要可能承载的语义信息，不是独立请求字段|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/compact-summary-model-request.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/summarizer.ts)|
|compaction_context--file_references|合并为压缩摘要/保留消息|其余为摘要可能承载的语义信息，不是独立请求字段|其余为摘要可能承载的语义信息，不是独立请求字段|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/runtime/methods/compact-summary-model-request.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/compaction/compaction-basic/src/summarizer.ts)|
|tools--tool_name|保留并使用真实字段名|工具投影经 toAiSdkTools|ToolSchema: name/description/parameters/deferLoading；不是全部内部元数据|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|tools--tool_desc|保留并使用真实字段名|工具投影经 toAiSdkTools|ToolSchema: name/description/parameters/deferLoading；不是全部内部元数据|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|tools--input_schema|保留并使用真实字段名|工具投影经 toAiSdkTools|ToolSchema: name/description/parameters/deferLoading；不是全部内部元数据|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|tools--parameter_descriptions|合并到 description/parameters|工具投影经 toAiSdkTools|ToolSchema: name/description/parameters/deferLoading；不是全部内部元数据|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|tools--required_parameters|合并到 description/parameters|工具投影经 toAiSdkTools|ToolSchema: name/description/parameters/deferLoading；不是全部内部元数据|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|tools--usage_examples|合并到 description/parameters|工具投影经 toAiSdkTools|ToolSchema: name/description/parameters/deferLoading；不是全部内部元数据|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|tools--tool_constraints|合并到 description/parameters|工具投影经 toAiSdkTools|ToolSchema: name/description/parameters/deferLoading；不是全部内部元数据|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|tools--result_format|合并到 description/parameters|工具投影经 toAiSdkTools|ToolSchema: name/description/parameters/deferLoading；不是全部内部元数据|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|mcp_context--server_instructions|注明条件并按实现改名|本项为语义标签；本轮未逐项证实为独立注入模块|已核实 mcp-resources 服务器提示与资源工具；不是自动全文注入|[源码](D:/GitHub/Deepseek-Harness/packages/mcp/mcp-resources/src/index.ts)|
|mcp_context--mcp_tool_definitions|注明条件并按实现改名|本项为语义标签；本轮未逐项证实为独立注入模块|已核实 mcp-resources 服务器提示与资源工具；不是自动全文注入|[源码](D:/GitHub/Deepseek-Harness/packages/mcp/mcp-resources/src/index.ts)|
|mcp_context--mcp_resource_catalog|注明条件并按实现改名|本项为语义标签；本轮未逐项证实为独立注入模块|已核实 mcp-resources 服务器提示与资源工具；不是自动全文注入|[源码](D:/GitHub/Deepseek-Harness/packages/mcp/mcp-resources/src/index.ts)|
|mcp_context--mcp_resource_content|注明条件并按实现改名|本项为语义标签；本轮未逐项证实为独立注入模块|已核实 mcp-resources 服务器提示与资源工具；不是自动全文注入|[源码](D:/GitHub/Deepseek-Harness/packages/mcp/mcp-resources/src/index.ts)|
|mcp_context--mcp_prompt_content|移出已证实清单|本轮 prompts/list、prompts/get、listPrompts/getPrompt 运行时代码搜索未找到|本轮 prompts/list、prompts/get、listPrompts/getPrompt 运行时代码搜索未找到||
|skills--skill_catalog|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|skills--skill_name|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|skills--skill_desc|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|skills--skill_path|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|skills--activation_rules|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|skills--skill_instructions|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|skills--reference_content|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|skills--script_content|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|plugin_context--plugin_instructions|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|plugin_context--plugin_reference|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|plugin_context--plugin_capability_catalog|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|subagent_context--agent_catalog|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|subagent_context--agent_name|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|subagent_context--agent_desc|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|subagent_context--agent_capabilities|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|subagent_context--delegation_instructions|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|subagent_context--agent_status|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|subagent_context--agent_messages|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|subagent_context--agent_results|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|hook_context--hook_additional_context|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|hook_context--hook_feedback|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|hook_context--hook_block_reason|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|hook_context--hook_error|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|system_reminder--context_prefix|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--skills_listing|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--agent_listing_delta|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--todo_reminder|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--task_status|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--tool_result_warning|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--resume_referenced_session_context|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--plan_file_reference|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--resume_goal_state|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--goal_state_change|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--plugin_reference|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--bot_topic_context|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--target_continuation|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--goal_completion_verification|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--rewind_notice|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--conversation_fork|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--selection_side_chat|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--queued_system_notification|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--shell_environment_change|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--incoming_message|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--hook_context|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--memory_update|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--relevant_memory|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--runtime_mode|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--plan_mode_exit|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--output_style|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--date_change|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--referenced_session_context|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--model_anomaly|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--prompt_attachment|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|system_reminder--diagnostics|保留并注明单仓|SYSTEM_REMINDER_SOURCES 中真实来源名|不可沿用 ZCode 来源注册表为 dsh 注册表|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/core/src/system-reminder/source.ts)|
|tool_results--tool_call_id|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|tool_results--tool_output|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|tool_results--tool_error|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|tool_results--execution_status|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|tool_results--truncation_notice|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|tool_results--continuation_pointer|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|tool_results--result_warnings|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|context_assembly--source_selection|改为两仓各自实际机制名|投影、缓存、排序需对应具体实现；不凭泛化名称断言每项|需补 tool history、tool-addition/removal、deferLoading、file/image projection|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)|
|context_assembly--instruction_precedence|改为两仓各自实际机制名|投影、缓存、排序需对应具体实现；不凭泛化名称断言每项|需补 tool history、tool-addition/removal、deferLoading、file/image projection|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)|
|context_assembly--role_assignment|改为两仓各自实际机制名|投影、缓存、排序需对应具体实现；不凭泛化名称断言每项|需补 tool history、tool-addition/removal、deferLoading、file/image projection|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)|
|context_assembly--section_order|改为两仓各自实际机制名|投影、缓存、排序需对应具体实现；不凭泛化名称断言每项|需补 tool history、tool-addition/removal、deferLoading、file/image projection|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)|
|context_assembly--message_order|改为两仓各自实际机制名|投影、缓存、排序需对应具体实现；不凭泛化名称断言每项|需补 tool history、tool-addition/removal、deferLoading、file/image projection|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)|
|context_assembly--message_merging|改为两仓各自实际机制名|投影、缓存、排序需对应具体实现；不凭泛化名称断言每项|需补 tool history、tool-addition/removal、deferLoading、file/image projection|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)|
|context_assembly--source_markers|改为两仓各自实际机制名|投影、缓存、排序需对应具体实现；不凭泛化名称断言每项|需补 tool history、tool-addition/removal、deferLoading、file/image projection|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)|
|context_assembly--trust_markers|改为两仓各自实际机制名|投影、缓存、排序需对应具体实现；不凭泛化名称断言每项|需补 tool history、tool-addition/removal、deferLoading、file/image projection|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)|
|context_assembly--deduplication|改为两仓各自实际机制名|投影、缓存、排序需对应具体实现；不凭泛化名称断言每项|需补 tool history、tool-addition/removal、deferLoading、file/image projection|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)|
|context_assembly--token_allocation|改为两仓各自实际机制名|投影、缓存、排序需对应具体实现；不凭泛化名称断言每项|需补 tool history、tool-addition/removal、deferLoading、file/image projection|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)|
|context_assembly--context_truncation|改为两仓各自实际机制名|投影、缓存、排序需对应具体实现；不凭泛化名称断言每项|需补 tool history、tool-addition/removal、deferLoading、file/image projection|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)|
|context_assembly--dynamic_injection|改为两仓各自实际机制名|投影、缓存、排序需对应具体实现；不凭泛化名称断言每项|需补 tool history、tool-addition/removal、deferLoading、file/image projection|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)|
|context_assembly--cache_boundaries|改为两仓各自实际机制名|投影、缓存、排序需对应具体实现；不凭泛化名称断言每项|需补 tool history、tool-addition/removal、deferLoading、file/image projection|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)|
|context_assembly--provider_projection|改为两仓各自实际机制名|投影、缓存、排序需对应具体实现；不凭泛化名称断言每项|需补 tool history、tool-addition/removal、deferLoading、file/image projection|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-deepseek/src/serialize.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm-pi-ai/src/context.ts)|
|output_contract--response_format|合并为 responseJsonSchema，注明 ZCode 非流式路径|createGenerateTextOptions 使用 Output.object；stream options 没有 output|GenerateOptions 未声明 response_format/json_schema|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|output_contract--json_schema|合并为 responseJsonSchema，注明 ZCode 非流式路径|createGenerateTextOptions 使用 Output.object；stream options 没有 output|GenerateOptions 未声明 response_format/json_schema|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|output_contract--response_language|合并到提示词文本|语言/样式等应回归实际指令，不另外假定 API 槽位|语言/样式等应回归实际指令，不另外假定 API 槽位|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|output_contract--response_style|合并到提示词文本|语言/样式等应回归实际指令，不另外假定 API 槽位|语言/样式等应回归实际指令，不另外假定 API 槽位|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|output_contract--citation_format|合并到提示词文本|语言/样式等应回归实际指令，不另外假定 API 槽位|语言/样式等应回归实际指令，不另外假定 API 槽位|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|output_contract--channel_instructions|移出已证实清单|本轮未证实独立输出 channel 指令模块|本轮未证实独立输出 channel 指令模块|[源码](D:/GitHub/ZCode/apps/zcode-cli/packages/adapters/src/model/runner-options.ts) · [源码](D:/GitHub/Deepseek-Harness/packages/llm/llm/src/types.ts)|
|auxiliary_prompts--subagent_prompt|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|auxiliary_prompts--compaction_prompt|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|auxiliary_prompts--memory_extraction_prompt|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|auxiliary_prompts--memory_consolidation_prompt|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|auxiliary_prompts--planning_prompt|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|auxiliary_prompts--review_prompt|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||
|auxiliary_prompts--verification_prompt|改名合并|本项为语义标签；本轮未逐项证实为独立注入模块|本项为语义标签；本轮未逐项证实为独立注入模块||

## 追加定位

- dsh `packages/web/web-search-deepseek/src/provider.ts:218–238` 直接 HTTP POST `/messages`，并不经过 ctx.llm；这是辅助网页搜索模型调用。
- dsh `packages/experimental/session-title-all-prompts-llm/src/index.ts:160–164` 为独立提示策略，复用标题执行器。
- ZCode `title-generation-sidecar.ts` 同时服务 `session_title` 与 `goal_summary_title`。

## 最后一轮调用边界扫描

|仓库|family/边界|源码（仓库 packages 下）|归类|
|---|---|---|---|
|dsh|Perplexity 辅助搜索模型HTTP|web/web-search-perplexity/src/provider.ts:104|可选运行时插件；POST /chat/completions，非ctx.llm|
|dsh|实验 DeepSeek 翻译模型调用|experimental/translator/src/deepseek.ts:165|实验插件；prepareCall→prepared.stream(:188)，不是绕开LLM运行时|
|dsh|匿名 Google/Bing 翻译服务|experimental/translator/src/provider.ts:127|实验插件；普通翻译HTTP，不能断言是LLM|
|dsh|Stagehand 浏览器SDK模型操作|experimental/browser-use-stagehand-native/src/native.ts:101|实验插件；Stagehand.create(model)，act(:134)/observe(:142)/extract(:150)，内部模型提示由SDK拥有|
|dsh|CUA native 外部工具SDK|experimental/computer-use-cua-driver-native/src/index.ts:112|实验插件；callTool，未证实该驱动独立调用LLM|
|dsh|Codex 外部子代理|subagent/subagent-codex/src/wire.ts:322|可选运行时provider；turn/start，只能核实转交输入，外部最终提示未知|
|dsh|Claude Code 外部子代理|subagent/subagent-claude-code/src/run.ts:442|可选运行时provider；SDK prompt，外部最终提示未知|
|dsh|ACP 外部子代理|subagent/subagent-acp/src/run.ts:565|可选运行时provider；session.prompt，外部最终提示未知|
|dsh|DSH SDK 外部子进程|subagent/subagent-dsh-sdk/src/run.ts:333|可选运行时provider；child client.prompt，子进程自行组装请求|
|ZCode|脚本workflow动态代理|bootstrap/src/app/script-workflow-runtime.ts:301|运行时；buildAgentPrompt→childRuntime.executeTurn(:320)，复用核心循环|
|ZCode|workflow facade 代理|bootstrap/src/app/workflow-facade.ts:116|运行时；childRuntime.executeTurn，不能重复算独立provider|
|ZCode|专家workflow phase提示策略|core/src/workflow/expert/phase-runner.ts:97|运行时；buildPhasePrompt→agentRunner.run(:56)|
|ZCode|scheduler node提示策略|core/src/workflow/scheduler/node-runner.ts:131|运行时；buildPrompt→runtime.runner.run(:90)|

测试、test-support、fixtures、demo、benchmark 路径不作为产品能力依据。模型发现 GET /models、附件上传不计生成调用。外部代理与SDK自己的最终提示无法从父Harness输入反推。

关键定位：`packages/llm/llm/src/types.ts:491` 为 ToolSchema、`:529` 为 GenerateOptions；`packages/llm/llm-pi-ai/src/context.ts:171` 为 appendDeveloper；`packages/llm/llm-deepseek/src/serialize.ts:57` 为最终 Messages 序列化。

## 两份新审计清单的独立质量复核

2026-10-19：对当时落盘的 ZCode 144 条、dsh 172 条 sources，逐条检查文件存在、行号范围、symbol 在引文附近；机械定位均通过。此检查不等于每条条件或行为已完成语义验证。

已通知对应作者修正/补充：

- ZCode desktop_context 为 stable：desktop.ts:47 的 cacheHint，不应写 dynamic body。
- ZCode Output.object 仅 runner-options.ts:82 非流式路径；流式 options 不包含 output。dsh tool:structured_output 是工具协议，不等于 provider response_format/json_schema。
- ZCode 本地清理：core/src/compact/microcompact.ts:85 maybeLocalMicrocompactMessages；runtime/helpers/compact.ts:117 调用。旧工具结果替换占位，不是摘要模型调用；保留媒体。
- ZCode 媒体策略：runtime/helpers/media-budget.ts:51 projectMessagesForModelMediaPolicy、:75 projectMessagesForMediaBudget；能力投影后执行聚合媒体预算，保护当前真实用户媒体。
- ZCode 压缩重试：runtime/helpers/compact-media.ts:19 projectCompactMediaForRetry；compact-selection.ts:30 selectCompactEntries、:59 selectCompactEntriesAfterPromptTooLong。
- ZCode 压缩后提示：runtime/helpers/compact-post-reminders.ts:8 buildPostCompactReadStateReminderEntries。
- dsh 本地结果裁剪：packages/compaction/compaction-tool-result-pruner/src/index.ts:83 pruneContent、:136 pruneSession；compaction-basic/src/index.ts:296,324 调用。保留丰富内容块顺序并按字符预算截去文本中段。
- dsh 压力预算：packages/compaction/compaction-basic/src/config.ts:151 resolveCompactSpec，扣除输出预留和 headroom；region.ts:114 近期尾部保留预算。

dsh 所有非测试 src 中 systemPrompt.section/context 注册点的邻近字面量 name 与 JSON 名称比对，未发现额外字面量名称；动态名称、非邻近声明及事件源不在这个机械检查的保证范围内。客户端拼接上下文和外部子代理边界已出现在两份新清单，不能因此推断外部模型最终提示。

模型内容（文本、媒体、schema、工具结果）应与组装机制（裁剪、排序、投影）、生成控制（采样、停止、输出预算）、内部元数据（signal、归因头、持久化身份）分别展示，均不得统称主 system prompt 字段。
