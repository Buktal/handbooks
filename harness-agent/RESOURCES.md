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

## Repositories（实证参考）

- [ZCode](https://github.com/zai-org/ZCode) — Z.ai 官方开源的编码智能体工作台（PUBLIC，官方自述 "Z.ai's coding agent harness. Powerful, intelligent, extensible."；桌面 / Web / 终端三形态，运行时在 `apps/zcode-cli/`）。手册第 9 章走读对象。
- [deepseek-harness](https://github.com/deepseek-ai/deepseek-harness) — DeepSeek 官方开源的通用 harness（PUBLIC，官方自述 "Everything is a Plugin."，命令名 `dsh`）。手册第 10 章走读对象。

## Wisdom (Communities)

- [Latent Space Discord](https://latent.space/about)
  AI 工程师社区，harness / agent 工程讨论最集中的中文可参与英文社区。用于：设计取舍的实战讨论。
- Anthropic Discord（Claude Code / Claude Developers 频道）
  Claude Code 用户与开发者的实战讨论。用于：对照商业 harness 的行为细节。

## Gaps

- 中文世界缺少系统性的 harness 教材 —— 本手册（`index.html`，工作区根目录入口）正是为此而写。
- 两仓库在 GitHub 均公开可访问（见上 Repositories），但无独立官方文档站；仓库级知识以本地源码走读为准（手册第 9、10 章）。
- 待补：两仓库各自的 issue/内部文档渠道（如存在），由用户在学习过程中补充。
