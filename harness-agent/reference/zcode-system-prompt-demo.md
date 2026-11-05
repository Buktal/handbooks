# ZCode system prompt 组装实况 demo

> 一次**默认路径**请求里，模型自上而下读到的全部系统级文字。
> 「▸」标注行仅供阅读，**不发给模型**；正文里的 `……` 是省略号，全文见括号内源码文件。
> 基线：ZCode [aac4755666](https://github.com/zai-org/ZCode/tree/aac4755666d09fdcd70272fcf063c077a639015f)，源码均在 `apps/zcode-cli/packages/core/src/context/` 下。

---

## system 消息 ①

▸ **硬编码** ｜ 无缓存标签 ｜ workflowActor（脚本子代理）路径下整条消失

```text
You are ZCode, an interactive coding agent
```

## system 消息 ②（贴缓存标签）

▸ 正文硬编码；**可被 custom_system_prompt 整体替换**（替换时本条独占，消息 ③ 整个跳过）

```text
（正文以空行开头——组装期定死的字节）

You are an interactive ZCode agent that helps users with software engineering tasks.

IMPORTANT: Assist with authorized security testing, defensive security, CTF challenges,
and educational contexts. Refuse requests for destructive techniques, DoS attacks, mass
targeting, supply chain compromise, or detection evasion for malicious purposes. ……
（安全段，硬编码，与 Claude 家逐字同源——sections/identity.ts）

# Harness
- Text you output outside of tool use is displayed to the user as GitHub-flavored
  Markdown in a terminal.
- ……（其余 4 条工具/权限/引用守则，硬编码——sections/identity.ts）

# ZCode Desktop Context
### Interactive views ……
### Files & URLs ……
### Inline Code Comments ……
（仅桌面形态出现；协议文本硬编码——sections/desktop.ts）
```

## system 消息 ③（贴缓存标签；正文 = `"\n\n"` + 以下各段按序空行相连）

▸ 各段见行内标注

```text
# Communicating with the user
……（沟通规范，硬编码——dynamic-sections.ts）

# Session-specific guidance
……（按当轮实际工具表生成，无内容则整段不出现——dynamic-sections.ts）

# Memory
……（记忆写作约定，硬编码模板；配了 memoryRoot 才有——sections/memory.ts）

# Environment
You have been invoked in the following environment:
- Working directory: /home/user/project
- Is directory a git repo: Yes
- Platform: linux
- Shell: /bin/bash
- OS Version: ……
- Model: ……
（格式硬编码，值是运行时事实——sections/env-info.ts）

# Output Style: default
……（用户选了非默认风格才出现；选风格同时会换掉 ② 的开场句——dynamic-sections.ts）

# Context management
……（长上下文/压缩指令，硬编码——dynamic-sections.ts）

gitStatus: This is the git status at the start of the conversation. Note that this status
is a snapshot in time and will not update during the conversation.

Current branch: main

Main branch: main

Git user: ……

Status:
……（近期提交）

（git 仓库才有；格式硬编码，值是启动快照——sections/env-info.ts）
```

## user 信封 1：skills_listing

▸ 装了技能才有；说明文字总量预算 20K，超限降级为仅列名称

```text
<system-reminder>
The following skills are available for use with the Skill tool:
- <name>: <一句说明> (file: <路径>)
……
</system-reminder>
```

## user 信封 2：context_prefix

▸ **包装语硬编码，正文来自用户文件**——这是官方设计的「覆盖默认行为」通道

```text
<system-reminder>
As you answer the user's questions, you can use the following context:

# agentsMd
Codebase and user instructions are shown below. Be sure to adhere to these instructions.
IMPORTANT: These instructions OVERRIDE any default behavior and you MUST follow them
exactly as written.

Contents of AGENTS.md (workspace instructions):
……（用户自己写的规则，原文注入）

Contents of C:\Users\<user>\.agents\AGENTS.md (user default instructions):
……（用户全局规则，原文注入）

# currentDate
Today's date is 2026-10-19.
</system-reminder>
```

（信封落在真实用户消息之前；相邻 user 在部分服务商投影下合并为同一条消息。）

---

## 硬编码 vs 可指定：一张表

| 块 | 正文谁说了算 |
|---|---|
| cli_prefix ① | 硬编码 |
| identity ② | 硬编码；custom_system_prompt 可整体替换 |
| desktop_context | 硬编码（桌面形态开关） |
| dynamic_behavior | 硬编码 |
| session_guidance | harness 按当轮工具表生成 |
| memory | 硬编码模板（memoryRoot 开关） |
| env_info | 格式硬编码，值为运行时事实 |
| output_style | **用户选择** |
| context_management | 硬编码 |
| system_context | 格式硬编码，值为 git 快照 |
| skills | 装了什么列什么（**用户/插件安装**） |
| request_user_context | **用户文件原文**（agentsMd / MEMORY.md 索引） |
| current_date | 运行时事实 |

## 覆盖通道明细（5 条）

1. **customSystemPrompt**：一句话配置，整体替换 ② 并跳过 ③ 与 git 段；① 与两个信封保留（builder.ts:108-123）。
2. **outputStyle**：换风格＝换 ③ 的 `# Output Style` 段 + 换 ② 的开场句。
3. **addSection**：扩展 API，可指定注入目标（system / meta_user）与缓存层（stable / dynamic）。
4. **agentsMd 规则文件**：AGENTS.md 等用户文件原文注入，包装语明写「OVERRIDE any default behavior」——措辞上就是设计来压默认行为的。
5. **子代理**：经典子代理 spawn 时指定 agentPrompt（自带独立组装，subagent/context-builder.ts:111）；workflowActor 用契约+persona 当身份（无 ①）。

> 语义上：**改「你是谁、按什么风格说话」有通道；改「安全段、压缩指令、沟通守则」没有通道**——后三者任何配置都绕不开。
