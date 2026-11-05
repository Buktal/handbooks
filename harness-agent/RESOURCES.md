# Harness Agent Resources

> 本手册/课程的知识来源。概念讲解优先引用这里的高可信来源，仓库级事实以本地源码走读为准。

## Knowledge

- [Article: "Building Effective Agents" — Anthropic](https://www.anthropic.com/engineering/building-effective-agents)
  智能体设计的权威入门：workflow 与 agent 的区分、常见编排模式、何时不要用 agent。用于：设计模式与术语的基准参照（手册第 1、7 章）。
- [Article: "What is an agent harness?" — Parallel](https://parallel.ai/articles/what-is-an-agent-harness)
  简明定义 harness：「包裹模型、运行工具/记忆/编排的那一层；同一个模型，不同的 harness，不同的结果」。用于：入门第一读（手册第 1 章）。
- [Article: "The Anatomy of an Agent Harness" — LangChain Blog](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness)
  harness 组件解剖：文件系统、沙箱、记忆等核心组成。用于：组件清单的交叉验证。
- [Article: "The Evolution of the Agent Harness" — Latent Space (Dan McAteer)](https://www.latent.space/p/attention-interface)
  harness 概念的演化史：为什么 harness 成为独立的工程学科。用于：建立大局观（手册第 1 章）。
- [Article: "Extreme Harness Engineering for Token Billionaires" — Latent Space](https://www.latent.space/p/harness-eng)
  大规模 harness 工程实践：环境设计、代码不可见区域等。用于：进阶阅读（学完手册后）。
- [Docs: Model Context Protocol](https://modelcontextprotocol.io)
  MCP 官方文档。用于：手册第 8 章扩展生态的权威依据。
- [Article: "How to Build an Agent" — Thorsten Ball (Amp)](https://ampcode.com/notes/how-to-build-an-agent)
  几百行代码写出一个能改代码的智能体（"The Emperor Has No Clothes"）——agents 不是魔法的最佳佐证。用于：手册第 3 章的第一推荐延伸阅读、后期动手选修。
- [Workshop: "how to build a coding agent" — Geoffrey Huntley](https://ghuntley.com/agent)
  免费上机工坊，围绕 agent 核心循环展开。用于：后期动手选修。
- [Docs: Prompt caching — Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
  显式 cache_control 断点与请求级自动缓存、写入/读取计价（写 1.25×/读 0.1×）、前缀逐字节匹配与无效化层级的一手文档。用于：手册 5.4 与课程 0001 的主推荐出处。
- [Docs: Context caching on disk — DeepSeek](https://api-docs.deepseek.com/guides/kv_cache)
  全自动上下文缓存（零 API 改动）、「完整命中前缀单元」匹配规则、usage 中 hit/miss 字段。用于：手册 5.4、第 10 章与课程 0001。
- [Docs: Prompt caching — OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching)
  自动提示缓存（1024 token 起存、128 token 步进）。用于：课程 0001 服务商对照。
- [Docs: Claude Code Plugins — Anthropic](https://code.claude.com/docs/en/plugins)
  插件官方文档：插件＝组件目录＋`.claude-plugin/plugin.json` 清单；组件（skills/agents/hooks/MCP）、marketplace 机制与「每个入口名字+描述每轮占上下文」的代价口径。用于：课程 0002 与手册第 8 章的主推荐出处。
- [Spec: Agent Skills 开放格式](https://agentskills.io)
  SKILL.md 能力文件的开放格式规范——「markdown 能力文件跨 harness 事实趋同」的实证。用于：课程 0002 跨方言对比。

- [Docs: Text generation — OpenAI](https://developers.openai.com/api/docs/guides/text)
  模型请求中的 instructions、消息角色与指令优先级，供 API 背景阅读；模型输入源码清单的实现依据仅取下面两仓本地快照。

## Repositories（实证参考）

- [ZCode](https://github.com/zai-org/ZCode) — Z.ai 官方开源的编码智能体工作台（PUBLIC，官方自述 "Z.ai's coding agent harness. Powerful, intelligent, extensible."；桌面 / Web / 终端三形态，运行时在 `apps/zcode-cli/`）。手册第 9 章走读对象。
- [deepseek-harness](https://github.com/deepseek-ai/deepseek-harness) — DeepSeek 官方开源的通用 harness（PUBLIC，官方自述 "Everything is a Plugin."，命令名 `dsh`）。手册第 10 章走读对象。
- [dsh-superagent-prototype](https://github.com/deepseek-ai/dsh-superagent-prototype) — DeepSeek Harness 团队的研究原型（Router/Worker 编排：判定代替拆分、派工代替认领、宿主中转代替直连），随设计文章《Exploring Super-agent Design: Towards a More Autonomous Agent System》发布；README 明言系研究代码且部分设计未实现。本地 `D:/GitHub/DSH-SuperAgent-Prototype`，提交 e96d508（2026-10-31）。课程 0003 走读对象；其 docs/000–008 编号文档链（域模型 / 执行 / 架构）是高质量自文档。

## 模型输入清单的源码依据（2026-10-19）

- ZCode：本地 D:/GitHub/ZCode，提交 [aac4755666d](https://github.com/zai-org/ZCode/tree/aac4755666d09fdcd70272fcf063c077a639015f)。从 apps/zcode-cli/packages/core/src/context/builder.ts、runtime/helpers/provider-request-messages.ts 追到 adapters/model 的实际请求；补查工具、客户端内容序列化、子代理和辅助调用。逐项记录见 [ZCode审计](reference/zcode-input-source-audit.md)。
- Deepseek-Harness：本地 D:/GitHub/Deepseek-Harness，提交 [86a402200d](https://github.com/deepseek-ai/deepseek-harness/tree/86a402200d95fecef4529d969836f1fe13c6cb0d)。从 packages/core/system-prompt、agent-loop、session 追到 packages/llm，并扫描非测试插件贡献和独立/外部模型调用。逐项记录见 [dsh审计](reference/dsh-input-source-audit.md)。
- [模型输入架构图与清单](reference/llm-input-inventory.html)：两仓各自实际结构，附中文短说明与提交固定的源码行号链接；[旧页处置记录](reference/input-inventory-reconciliation.md)仅用于追溯移除、合并和限定范围的原标签，不再作为架构依据。
- [system prompt 组装解剖](reference/system-prompt-anatomy.html)：两仓系统提示的组成块、顺序与分隔符字节级对照（ZCode 三条 system 消息切分 / dsh 槽位排序单消息），主推荐出处即两仓 `context/builder.ts` 与 `core/system-prompt/src/index.ts`（基线提交同上）。

## Wisdom (Communities)

- [Latent Space Discord](https://latent.space/about)
  AI 工程师社区，harness / agent 工程讨论最集中的中文可参与英文社区。用于：设计取舍的实战讨论。
- Anthropic Discord（Claude Code / Claude Developers 频道）
  Claude Code 用户与开发者的实战讨论。用于：对照商业 harness 的行为细节。

## Gaps

- 中文世界缺少系统性的 harness 教材 —— 本手册（`index.html`，工作区根目录入口）正是为此而写。
- 两仓库在 GitHub 均公开可访问（见上 Repositories），但无独立官方文档站；仓库级知识以本地源码走读为准（手册第 9、10 章）。
- 待补：两仓库各自的 issue/内部文档渠道（如存在），由用户在学习过程中补充。
