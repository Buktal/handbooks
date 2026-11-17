# 教学笔记（NOTES.md）

## 用户画像与偏好
- 本轮盘点偏好（2026-10-19 用户明确并追加）：为了逐项思考 Harness 优化，需要架构图与清单结合阅读，每项保留英文名称和简短中文说明。用户反复强调禁止凭空猜想，必须对齐本地 ZCode 与 Deepseek-Harness 源码；允许重构并要求移除原先无实现依据的内容。reference/llm-input-inventory.html 已整体替换为两条真实组装链、8 项实现差异、两仓各自清单：ZCode 14 组178项，dsh 14 组191项，共369项，均有源码行号、位置与启用条件。原172项只在明确标注的处置追溯报告中留档，不能当已实现能力清单。
- 自述纯小白，要求「尽可能全面」；克制不花哨，但要优于 Markdown
- 工作区组织（2026-10-16 用户确认，严格按 teach skill 规范）：所有页面（手册与课程/参考页）一律不内嵌样式与脚本，共享组件收敛于 `assets/`——`style.css`（手册样式，全站底座）、`theme.js`（主题切换）、`manual.js`（手册交互）、`components.css`（课程组件：缓存模拟器/费用面板/测验）、`quiz.js`（交互测验组件）；SVG 图表内嵌的作用域样式属图表本体，保留原地。同时撤回两条旧偏好：「单文件内嵌离线分享」「index.html 样式锁定」
- 教学语言中文，代码注释也用中文
- 记录纪律（2026-10-16 用户明确要求）：答疑与授课内容须同步落盘——NOTES（过程记录）、learning-records（掌握证据）、reference（可查知识）、RESOURCES（来源），不积压到收尾
- 入口习惯（2026-10-16）：浏览器 file:// 直开 index.html 为总入口；纯静态站无服务器依赖，课程/参考页经互链进入。同日应「三目录各自打开」之问补齐入口链：前言一行直达两课+两速查表；12.2 由过期旧规划（0001=Agent Loop 等）改为真实课程索引（已开 0001/0002 带链接，规划课顺延重编号 0003–0008，与课程序列口径一致）

## 已确认的路线（2026-10-15 首次会话）
- 学习目标：概念 + 源码双线（先概念地图，再对照 ZCode / Deepseek-Harness 源码落地）
- 手册代码深度：简化伪代码讲概念 + 末尾独立章节走读两个真实仓库
- 首个交付物：`index.html`（综合手册，工作区根目录入口）

## 教学约定
- 手册/课程每章配「自测」折叠块（检索练习），保持克制
- 每份材料都要提醒用户：可以随时向 agent 提问，agent 是私人教师
- 后续课程规划从手册章节展开，每课一个小主题（保持在工作记忆容量内）
- 课程序列：0001 提示缓存（2026-10-16 完成）→ 0002 插件解剖（2026-10-16 完成，插队开课，原 Agent Loop 顺延）→ 0003 Agent Loop 手写体验 → 0004 工具定义与分发 → 0005 上下文与 compaction → 0006 权限安全 → 0007 子智能体 → 0008 源码走读实操

## 工作区位置（用户指定，2026-10-15）
- 用户反馈：不要把教学工作区文件散落在 D:\AI 根目录 → 全部收敛到独立子目录
  `D:\AI\harness-agent\`（index.html 主入口 + MISSION/RESOURCES/NOTES，后续 lessons/ 与 learning-records/ 也在此）
- 以后 /teach 的相对路径一律以该子目录为根

## 手册修订记录（/loop 迭代，2026-10-15）
- 外链体检：4 篇延伸阅读全部有效；修正第 5 章对 Latent Space「Extreme Harness Engineering」的描述（实为大规模 harness 工程访谈，非上下文工程）
- 内部一致性：术语表 Token 词条与 5.2 节口径统一（1 汉字 ≈ 0.5–1 个 token）
- 新手平滑：argv / NDJSON / SSE / zod / flock 五处黑话在首次出现处加括号注释
- 分享性（用户要求）：移除手册中全部本机绝对路径（D:\GitHub\…），改为仓库名 + 仓库内相对路径；MISSION/RESOURCES 为内部文档保留路径
- dsh（第 10 章）：修正「约 100 行」→ 数百行、「四个目录」→ 五个目录；新增 **10.7 Prompt 实文**节（身份 / plan mode / 技能目录 / 压缩指令 / bash 工具护栏 / 子代理委托六段原文摘录），原 10.7–10.11 顺延为 10.8–10.12（含第 12 章交叉引用）；补工具规模（72 schema / 68 唯一名）、编排三层（workflow / Agent Teams / goal 自动续跑家族）、压缩调用复用前缀缓存细节、自测 Q4；第 10 章全部可检验声明已对照源码闭环（deepseek-flash、allowed-once 枚举、MCP 不支持项、手写 fetch、vendor 23 处修改均实锤）
- ZCode（第 9 章）：新增 **9.8 Prompt 实文**节（身份与 # Harness 守则 / 沟通规范 / 自主性与反提前收尾 / 压缩指令 / 工具描述护栏 / 子代理人格六个 h4，摘录注明 core/src/ 相对路径），原 9.8–9.11 顺延为 9.9–9.12；9 章自测补 Q4（压缩 verbatim 安全约束）；9.6 补 auto 预留未实现注脚；5.1 节补「实文见 9.8 / 10.7」指引
- ZCode 侧声明核对全部通过：六模式 = `contracts/src/interfaces/session.port.ts:32` 原文；200K/≤21K/13K = `compact/policy.ts:6/10/12`；「总结预留 20K」= `policy.ts:11`（MAX_OUTPUT_TOKENS_FOR_SUMMARY = 20_000）；7 hooks 事件（docs/hooks-runtime-contract.md）与「约 40 工具」（实数 41，含 11 个灰度门控 DWF 工具）亦经报告确认
- 1.4/9.1/12.4 补 ZCode 官方地址 github.com/zai-org/ZCode（gh 核实 PUBLIC、Z.ai 官方项目）；RESOURCES.md 新增 Repositories 小节
- 至此手册全部章节闭环，无已知待办

## 第二轮循环（/loop 3s→1m，job e3cc0eed，共 10 轮，2026-10-15 启动）
约束不变：样式锁定、无本地路径入册。每轮完成后更新计数；第 10 轮收尾后 CronDelete e3cc0eed。
- 计数：**10**/10 ✅ 循环完成（2026-10-15 收尾。R10 终检全绿：28 类标签全配对；ch1–ch12 编号链严格连续（9.1–9.13 / 10.1–10.12）；全部交叉引用零断链；无双重转义、无裸 &lt;analysis&gt;；零本地路径；29 个 diff 块与三个样式区域（8–360 / 540–547 / 784–790 行）零交集——样式锁守住了。终态：2370 行、63 节、11 个自测块 36 题、术语表 38 条、外链 23 处 9 唯一。收尾动作：CronDelete e3cc0eed ✓、停 http.server b01o6aw3m ✓、关 Playwright 页 ✓）
- R9 完成：外链 9 唯一 URL 全部 200；dsh 仓库链接三处补齐对称 ZCode；内部锚点全验
- R8 完成：黑话首现注释 8 处（provider/投影/opt-in/mtime/灰度门/actor/journal-replay-对账/frontmatter/CAS）；DWF、Cordis、kebab-case 判定不加
- R7 完成：10.7 末尾对照总表（六行四列）+ 收束观察；收束句过度归因已改为引用 9.2/10.1–10.2 真实事实
- R6 完成：第 12 章 12.3 后新增「全书综合」自测（4 道跨章交错题）；全书自测块 11 个、36 题
- R5 完成：术语表 32→38 条（DWF/Cordis/Journal/投影/灰度门/Frontmatter 按主题就近插入）；不收草稿区与 KV 复用（现场已覆盖）；附带修复 4.1 节 4.5→4.4 既有断链
- R4 完成：概念章→实文章互跳四处（4.4→9.5/9.8/10.4；6.4→9.6/10.5；7.3→9.9/10.8 与 10.8 回指成环；8.4→9.9/10.2/10.9）；63 节指针零断链
- R3 完成：新增 9.11 持久记忆（四类记忆/提取子代理/Dream/防注入防过期，源码一手核验 memory.ts、extraction.ts:42-66、dream.ts:9-12）；原 9.11/9.12 顺延 9.12/9.13，路线表与偷师清单同步，自测补 Q5；9.1–9.13 连续、锚点按 DOM 顺序自动适配
- R2 完成：渲染冒烟通过（favicon 404 唯一报错且无害；9.8 转义/锚点/暗色/折叠块/375px 全过；pre 块内滚动属标准设计）。临时服务器 b01o6aw3m（localhost:8123）保留至 R10 一并关闭
- R1 完成记录：27 类标签全配对、2279 行；目录为章级导航不受重编号影响；ch0–ch12 锚点 13 个齐全无断链；零缺陷无需修复
- R1 结构体检：全文件标签配对 + 目录/编号一致性（已排）
- R2 渲染冒烟：Playwright 打开 index.html，明/暗双模式查 9.8、10.7、自测折叠块渲染
- R3 ZCode 记忆系统补章：四类记忆/记忆提取子代理/dream 后台整理/MEMORY.md 索引/防注入提醒——素材已在手（调研报告 §4.7–4.9、§5.3），落点定为 9.8 后新增 h4 或并入 9.9
- R4 交叉引用补全：概念章（4/5/6）与 9/10 章实文的互跳指引
- R5 术语表核对：新引入词（草稿区、灰度门、actor、journal、投影、KV 复用）是否收录
- R6 自测覆盖缺口：第 8 章扩展生态、第 11 章学习路线补检索练习
- R7 双仓 Prompt 对照总表：9.8 vs 10.7 一张表看两家的提示词哲学差异
- R8 新手平滑：新章节黑话首次出现处加括号注释（沿 argv/NDJSON 先例）
- R9 链接体检：外链（含两个 GitHub 仓库）+ 手册内部锚点
- R10 终检收尾：结构/编号/样式未动/无本地路径 全项复查 → 删 cron → 完工报告

## 第三轮：资产抽离改造 + 提示缓存答疑（2026-10-16）
- 改造：index.html 内嵌的 353 行样式 / 42 行主题脚本 / 489 行交互脚本原样抽至 assets/{style.css, theme.js, manual.js}，原块替换为引用标签；godot-game-dev 同法抽离（theme-preload.js / style.css / manual.js，防闪烁预置仍占 head 阻塞位）。字节级搬运，SVG 图表内嵌样式属图表本体保留原地
- 偏好撤回：单文件内嵌、index.html 样式锁定（见用户画像节新口径）
- 新组件：components.css（基于 style.css 令牌与 msg-flow/callout/button 词汇）+ quiz.js（交互测验：首答锁定/解析/重做）
- 课程 0001（lessons/0001-prompt-caching.html）：回答手册 5.4 三问——①「前面」= 整个请求的最长公共前缀，非单条消息内部；②锚点 vs 结构 = 装修与地基（结构是前提、跨服务商通用；ZCode 投影后末尾唯一断点 provider-request-messages.ts:296-312；DSH 零 API 靠结构）；③注入代替重发 = 状态以 system-reminder 合成 user 消息尾部注入（source.ts:208）而非重写 system prompt。附前缀稳定性模拟器（A 稳定 / B 易变头部费用分化）
- 配套：reference/prompt-caching.html（速查表）、learning-records/0001（前置缺口：API 无状态/全量重发）、RESOURCES.md 增三条缓存文档
- 事实核实（2026-10 官方文档）：Anthropic 显式断点 ≤4 + 请求级自动缓存，写 1.25×(5m)/2×(1h)，读 0.1×、新模型 0.025–0.05×；DeepSeek 全自动（flash 命中 $0.006 / 未命中 $0.30 ≈2%）；OpenAI 全自动 ≥1024 tok、原 5 折新模型最高约 9 折——手册 5.4「一折左右」口径仍成立。DSH summarizer.ts:25-31 注释实锤「辅助调用成为上一次正式请求的真前缀」
- 编号说明：原计划 0001=Agent Loop 手写体验，被本日即时答疑占用，顺延为 0002
- 追问补记（2026-10-16 第二场）：缓存三问（尾部维度 / 锚点对位 / 显式 vs 全自动优缺点）+ 插件两连问（用过但不懂；plugin-skill-agent 关联）已答疑。参考页 prompt-caching.html 新增「显式锚点 vs 全自动」对比表（#explicit-vs-auto）与尾部维度补注；learning-records 0002（尾部坐标系校正）/ 0003（插件缺口）。下一课候选「插件解剖」（素材：用户自装 4 插件 + ZCode/dsh 机制对照），与原计划 0002 Agent Loop 二选一，待用户选择后更新课程序列
- 追问第三场（同日）：①系统提示变化 = 分层失效（工具表层可幸存，只亏一轮；三家「不动头」方案对齐：ZCode 尾部注入 / DSH in-history / Anthropic mid-conversation system message）；②锚点概念一次讲解未落地，本轮改用「三轮字节流图解 + 反例 A（锚落易变后 = 纯写入税）/ 反例 B（锚不前移 = 历史永不入缓存）」重讲——**锚点教学必须带例子**，验证待用户反馈；③插件追问深入到目录结构规范（plugin.json 清单 + 约定目录 = 盒子与装配器的契约，本机 mattpocock-skills 为活体样本）
- 追问第四场（同日）：①「锚 C 每轮都变有什么意义」——关键区分「锚（请求里的标记）≠ 条目（缓存里的存量）」+ 读/写不对称（读上一轮写的旧条目、压新条目只对增量计费；今天的锚是明天的命中），已补进参考页术语条目，验证待用户反馈；②跨 harness 插件规范之问——答：无统一；三层判断法：MCP（唯一开放协议）/ markdown 能力文件（事实趋同，skill 格式已开放 agentskills.io）/ plugin 打包（各家方言，绑定装配器；类比：USB 可统一、主板布线不可），正对 mission「评估其他 harness 设计取舍」目标
- 追问第五场（同日，缓存线收束）：用户复述「读旧条目、读完继续追加」——读写不对称确认，LR-0004 落档；自检闭环（改轮 2 一字：B/C₁ 命中、C₂ 死）。system-reminder 讲清：合成 user 消息 = 通道选择（对话中部只有 user/assistant 可追加），wrapper 标签 = 非用户输入标记 + 防伪造（弱点 → Anthropic role:"system" 官方化）；本对话自身即活体样本（头部 git 快照一次写成永不改，照样吃缓存）。终极口径入册：**位置不是原罪，改写已发送字节才是；位置只决定伤害半径**。缓存全链闭环（无状态→全量重发→最长公共前缀→只增不改→锚/条目→尾部注入）；课程 0001 自测仍留作巩固项
- 追问第六场（同日）：①「两家是否用 role:"system"」——实锤双轨并存：ZCode 按来源分轨，能力位 supportsMidConversationSystem 门控（microcompact.ts:48-50），落点非法自动降级回 user+wrapper（provider-mid-conversation-system.ts:150-161，legacy_synthetic），8 类来源为保因果位置拒绝升级（source.ts NON_MID_CONVERSATION_SYSTEM_SOURCES）；DSH 声明制能力位（models.ts:75-79 → systemPromptUpdate:'in-history' 原生 system 轮次，手写路由一律 withhold），src 亦有 system-reminder 生成点（agent-instructions/render.ts:16、tool-skill）——wrapper 是兜底/保位层而非淘汰旧方案。②「是否唯一、钉在全局最后」——否：注入时刻在当轮末尾（只能追加），对话生长后散布历史各处（今天的尾部是明天的中部，与锚/条目同构）；ZCode 细则：attachment 类冒泡到最近真实 user（goal_state_change 例外保因果位）、连续 pending 合并。参考页工程守则补「状态告知双轨」条
- 课程 0002 插件解剖（2026-10-16 交付，LR-0003 缺口正式开课）：素材全部一手核验——官方 plugins 文档（code.claude.com/docs/en/plugins：插件=组件目录+清单、上下文代价口径）；本机四插件清单对比（mattpocock 纯 skills 盒 27 项显式列举 / postman 仅 mcpServers 指针 / sonarqube 只声明 hooks / claude-hud 仅 commands，statusline 由命令写 settings 生效）。教学口径修正：**约定优于配置**才是主机制——sonarqube 清单只声明 hooks 但 agents/skills 照装（本会话子代理列表 sonarqube:sonarqube-reviewer 即证据），清单=身份+显式指针（postman 五份 mcp.*.json 需指认哪份归 Claude Code）。「一盒多方言」实锤：postman 带 .claude/.codex/.cursor/.factory/.kimi 五方言清单，sonarqube 另有 .github/plugin（Copilot）与 gemini-extension.json，其 codex 清单含 interface 块（品牌色/图标，宿主 UI 元数据）——第三场三层判断法的实物证据链补齐。活体串联：本会话开头的「You have the Postman plugin」注入=其 SessionStart hook，/teach 本身=mattpocock 插件入口。产出：lessons/0002-plugin-dissection.html + reference/plugins.html；家庭作业=解剖 sonarqube（两清单差异/约定目录盘点/hooks 事件），下次会话对答案；0001 自测仍未做（与 0002 自测并列为巩固项）
- 追问第七场（2026-10-16，system-reminder 生命周期三问，源码闭环 source.ts:1-130 / provider-mid-conversation-system.ts:36-160 / provider-request-messages.ts:106-138）：①多个，且「独立构造、相邻合并」——内部一源一 entry；MCS 路径连续 pending 以 join("\n\n") 拼一条 system（前条已是 system 则追加其尾）；user 路径冒泡到真实 user 消息紧后面成组（不改写真实消息正文），相邻同 role 投影合并后 wire 上同一条消息多个块（本对话开头一条 user 两个块为活例）；非法位置降级为独立合成 user。②只增不减确认——最强证据 plugin_reference 注释「当轮生成后按 model-only synthetic notice 固化，后续只追加、不改写；冷恢复按原文重建以保持缓存前缀」；例外仅 compaction / rewind 等有意重置。③构造时机三分法：request_prefix（会话级头部区一次写成：context_prefix/skills_listing）／mid_turn_event（事件发生即落盘冻结：incoming_message/task_status）／per_current_turn（组装当轮请求时按需生成、生成即固化：todo_reminder/runtime_mode/hook_context/memory_update/output_style/date_change 等 12 源）＋tool_result 内联与 resume 原文重建两特殊通道；三区正对应缓存伤害半径。参考页双轨条已补构造时机一句
- 追问第八场（2026-10-16）：①「三种归宿/合并」被用户点名没讲清（「每次都要我追问」）——同锚点教训重演：**抽象压缩词必须配字节级 before/after 例子**。重讲口径：合并=字符串用空行（\n\n）相连共用一条消息信封；三种归宿=拼进三种信封（新 system 消息／拼进真实 user 消息／降级时独立 user）；拼接只发生在投影阶段、不改内部条目，故每次投影字节相同。②「全来源记下来+内容都有哪些」——产出 reference/system-reminder.html：机制图（构造→固化→投影拼接）+ 31 源全清单（三大存储类 2/17/12，每源通道+生命周期+含义，注释实锤处注明）+ 特殊通道（tool_result 内联、real_user 即 target_continuation isMeta=false、resume 原文重建、runtime_local）+ 8 保位源；lifecycle 共 7 值，三大类是存储语义的简化；另：源码注释证实 plugin_ui_state 源已删除（2026-09-12 4a-0）。index 前言与缓存速查表双轨条均已挂新页链接
- 追问第九场（2026-10-16）：用户自行复述「多个 user 消息（真实输入 + system-reminder）会合并成一个 user」——确认正确，补两条精确化：①合并条件是相邻（边界=assistant/tool，「user 是胶水、assistant 是墙」口诀），两种情形=跟真实输入合（同轮注入）/与下一轮 user 合（轮尾注入，对应「今天的尾部是明天的中部」）；②例外=能力位开时走 system 信封、保位源（goal_state_change 等）不冒泡可独立成条。活证据=本对话第一条 user 消息（两 reminder 块+真实指令同一信封）。此为第八场字节级重讲后的正面复述，与 LR-0004 同型但较简单，记 NOTES 不另开 LR
- 追问第十场（2026-10-16，转入手册 9.5 工具系统线）：用户复述的 9 字段全部实锤于 ToolMetadata（core/src/tool/types.ts:69-102）；口径精确化——「定义时声明（工具自带静态对象，如 contracts/src/tools/websearch.ts:133 sideEffectScope:"network"）、注册时收集、运行时处处只读这一份」；完整接口 16 字段（必填 7 含 name，其中 6 个安全字段无默认值逼表态=fail-closed 同源哲学；可选 9 含 allowedInPlanMode/providerVisible/requiresUserInteraction/mcpPresentation）；stopTurnOnSuccess 注释即单一事实源哲学原话（「内在能力声明……由 executor 读取，而不是在调用点按工具名猜测」）；mcpPresentation 注释「只参与 UI 投影，不参与权限判定」——单一事实源内部还分消费域。此问为规划课 0004 造一个工具的预习，工具线开启

## 模型输入源码核查（2026-10-19）

- 基线：ZCode aac4755666d09fdcd70272fcf063c077a639015f；Deepseek-Harness 86a402200d95fecef4529d969836f1fe13c6cb0d。按当前本地检出核对，未修改两仓源码、未调用真实模型。
- 来源：reference/zcode-input-source-audit.md/.json、reference/dsh-input-source-audit.md/.json；旧页语义标签处置见 reference/input-inventory-reconciliation.md/.json。369项共有374处源码引用，均校验文件、行号及邻近符号；ZCode提醒注册表机械比对为31项。
- 核对重点：真实section/contexts/tools/messages、运行时投影、MCP/Skill/Hook、子智能体、独立模型与外部委托、工具结果裁剪/微压缩/摘要/媒体预算/保留/缓存。调用参数和内部执行元数据单列，不能当system文本。客户端只记录实际流入请求的附加内容，不列CLI/TUI等界面架构。
- 页面按请求内容、工具扩展、子请求、上下文处理、调用参数组织；默认只显示短说明，展开依据再看条件和定位。已检查图→清单跳转、明暗主题、打印和320–1440宽度，未发现脚本错误、重复ID、失效页内链接或横向溢出。
- 本次是资料核查和用户偏好记录，没有新增用户已掌握知识的证据，不新增learning record。

### 追问：system prompt 组成结构与顺序（2026-10-19，同日续）

- 问题：两仓 system_prompt 各由什么内容组成、什么顺序、段间是 `---` 分隔符还是空行？（用户以 `{cli_prefix} ---? {identity}` 示意提问）
- 结论（全部源码闭环）：
  - 分隔符两家都是空行 `join("\n\n")`（ZCode builder.ts:350-352；dsh system-prompt/src/index.ts:290-295），无 `---`；全表唯一 `---` 在 ZCode memory 段 frontmatter 示例代码块内部（memory.ts:38-47）。段内结构感：ZCode 段自带 `#` 标题，dsh 段多为无标题 1–2 句（tool:edit/tool:bash/identity 实锤）。
  - ZCode = 最多三条 system 消息（builder.ts:234-280）：①cli_prefix 无缓存标记；②stable（identity 空行起头 + 安全段 + `# Harness`；桌面加 `# ZCode Desktop Context`）ephemeral；③dynamic 前缀 `\n\n`（左边界注释 273-274）按 dynamic_behavior→session_guidance→memory→env_info→output_style→context_management→system_context(gitStatus，无标题) 排列，ephemeral。meta_user 走 user 信封（skills_listing / context_prefix 包装语 builder.ts:330-339）。三条身份路径（customSystemPrompt 跳 ③ 与 git；workflowActor 无 ①；互斥 throw）+ 子代理独立组装。
  - dsh = 一个字符串一条 system 消息：插件注册 section → assemble 合并排序（order 升序平局名字典序）+ waterfall + complete:true 独占 → renderPrompt 严格 {{variable}} 插值滤空 join；顺序 = 槽位表（identity −1000 首、persona 前后缀 0/10200 夹注身份）；易变事实走 contexts → user 快照 supersedes 头部（index.ts:314-318，注释原话「stay out of the cached system prompt」）；更新走 SystemPromptProjection in-history 追加 / 头部替换（runtime-context.ts:88-103）。
  - 教学口径：粒度反转（ZCode 少而重、顺序写死代码流、消息切分服务缓存；dsh 多而轻、顺序在槽位表、移出易变内容服务缓存）；「system prompt」宽窄义先对齐口径；stable/dynamic 是缓存分层提示不是「会不会变」。
- 产出：reference/system-prompt-anatomy.html（四句话结论 + 两仓解剖 + 31 槽位表 + 对照表 + 易错点，基线链接同上）；index.html 前言挂链接；RESOURCES.md 输入清单节补条目。
- 冒烟（Playwright + 临时 http.server 8124，验后已关）：新页明暗切换、375px 无溢出、无重复 ID、控制台仅 favicon 404（已知无害）；index/system-reminder 抽查通过。
- 附带修复（全站隐性 bug）：`html:not(.js) #theme-toggle{display:none}`（style.css:265）依赖的 `js` 类此前只由 manual.js / input-inventory.js 挂，导致所有参考页与课程页的主题按钮不可见（主题本身靠 localStorage 仍生效）。改为 theme.js 自挂 `root.classList.add('js')`（一处修复全站生效，无脚本时仍隐藏死按钮）。教训两条入档：① classic script 同页挂两次 = 双执行双绑定（本页初稿 head+body 尾各一，点击会切两档抵消，已改 head 单挂，全站惯例即单挂）；② http.server 按 If-Modified-Since 秒级粒度回 304，同秒内改文件浏览器会黏住旧体，冒烟前先清浏览器缓存（CDP Network.clearBrowserCache）再验。
- 本次为追问答疑，无用户掌握证据，不新增 learning record，不占课程编号。

### 追问：上下文允许多条 system 消息吗（2026-10-19，同日再续）

- 用户直觉「不都只有一条吗」= chat-completions 单 system 字段直觉。拆三层回答：概念层一份正文（模型当一份系统指令读）；harness 内部层两家都多条（ZCode ModelInputMessage[] 多条 role:"system" 并存，isBubbleStop:177 把 system 当墙；dsh 头部 + in-history 更新并存）；wire 层三家各异。
- 关键实锤（超出上轮解剖页的新证据）：
  - ZCode adapters/src/model/system-message-compat.ts:21-23 注释原话「部分旧式 OpenAI-compatible chat template 只接受一个开头 system。Core 为 Anthropic cache boundary 有意保留多段，因此只在兼容协议序列化边界按原顺序合并。ZCode by design：每个后续 block 自带左边界，adapter 不推断或补写任何空白」；transform.ts:50-53 仅 providerKind==="openai-compatible" 时合并；合并 join("") 零字节增删（③ 的 \n\n 左边界在此兑现），cacheControl 取末段（③ 的 ephemeral）。
  - dsh llm-deepseek/src/serialize.ts:106-116：head system → historySystem → :151 顶层 system 参数（[options.system, historySystem] join('\n\n')）；in-history system 原样留在 messages 数组（user/tool-result 轮后、下一 assistant 前 flush，:83-89 注释）；config.ts:80 目录模型一律声明 systemPromptUpdate:'in-history'。同一请求内顶层参数 + 历史多条 system 并存。
  - Anthropic：多条 system 经 transform.ts:72-76 透传 cacheControl → system 参数多个 text 块各带断点（切三条的全部目的）。
- 教学连接：上轮「③ 自带 \n\n 左边界」伏笔在本题兑现——一份正文、多种 wire 形态、换算零字节差；并与追问第六场（mid-conversation system 双轨）成对：头部多条 by design vs 对话中部追加 system 更新。
- 解剖页易错点已补该条并修正「部分 provider 投影合并显示」为精确表述（仅 openai-compatible 出口在序列化边界合并）。无掌握证据不新增 LR。
- 重讲记录：上轮答复被用户反馈「看不懂」——三层拆解+三家对照表一次压太多，且先抽象后例子。同类错第三次（锚点→三种归宿→本次），配方必须固定：**先比喻，再字节级实物（两份 JSON 对比），最后才一句话收束；抽象词（wire 表示法/一份正文 vs 一条消息）必须先给实物再命名**。本次重讲已按此配方，两份 JSON 实物同步补进解剖页易错点。验证待用户反馈。
- 收敛确认：比喻版再被批「废话」，第三版砍到三句话（允许多条/两家规矩/为缓存贴标签）用户即复述「ZCode 兼容 2 种格式」——正确，补一句精确化（内部一种存法，出门按收件方换装）。**追问答复的最短形态优先：先一句话判决，再最少支撑，例子只在被要求或第一版没讲清时给**。正面复述记 NOTES 不开 LR（同第九场先例）。
- LR-0005 落档：用户对清单页 16 个 section 自发提问「其实都是文字吧，llm 分辨不了，只是 harness 自己的区分」——正确且为跨场合成（解剖结构+wire 换装+投影分界），开 learning-records/0005-section-taxonomy-is-harness-ledger.md。system prompt 组成/顺序追问线收束。口径沉淀：「账本在 harness，模型只见字节」；模型可见结构仅两样且都是 harness 写进文字的（标题行 + 信封）。
- 顺序再问（LR-0005 后同轮）：用户在分层认知立住后回头问顺序——重讲有效形态=「模型读到的最终阵容」一张从上到下的清单（①②③+两信封逐项一行），而非解剖页的注册表分组表；并标注 16 项中 3 项是替补/插口不在默认阵容（workflow_actor_identity / custom_system_prompt / addSection）。dsh 两行带过（数字槽位升序单字符串）。此阵容视图可视为该问题线的最终口径。
- demo 交付（同日）：reference/zcode-system-prompt-demo.md——默认路径全文 demo（▸ 标注不发送、省略号标硬编码出处）+ 硬编码 vs 可指定一张表 + 5 条覆盖通道（customSystemPrompt / outputStyle / addSection / agentsMd / 子代理 agentPrompt 与 workflowActor）；口径：改「你是谁/风格/规则」有通道，安全段+压缩指令+沟通守则无通道。解剖页 §五 挂链接。正文英文摘录只引已核对实文（cli_prefix/intro/安全段/gitStatus 框架/信封包装语），守则细节用省略号防凭空复原。
- 第三仓追问：AgentScopeJava（D:/GitHub/AgentScopeJava，本地 fc600dcd2 2026-10-19 + 未提交工作区改动，按工作区版核对）——「哪些框架固定、哪些可动态改」。结论：框架（agentscope-core）零硬编码正文，sysPrompt 应用层给、空则不发 system（ReActAgent.java:980）；harness 模块焊死规矩不焊身份（子代理规约 # Subagent Context 必追加 HarnessAgentBuilderSupport.java:85-128、context-conventions.md jar 资源、辅助调用提示词、HARNESS_CONTEXT 信封、尾序 skills→workspace-env→plan-mode HarnessContextBuilder.java:453-480）；动态面=主 sysPrompt/子代理 base/技能/AGENTS.md+MEMORY.md+knowledge.md（token 预算截断）/plan mode；通道=ON_SYSTEM_PROMPT 中间件链可整条重写（:1052-1063）。教学口径：ZCode 产品（身份焊死开窄通道）vs AgentScopeJava 框架（身份留白焊规矩，通道=管道本身）；其 <HARNESS_CONTEXT> user 信封与 ZCode system-reminder 同构，可作跨 harness 收敛证据引用。未建参考页（单次追问），素材留在本条。

### 追问：第 9 章是「ZCode harness 的组成」吗（2026-11-17）

- 判决：是，但「组成」分三个口径——产品口径（9.1：三形态一个运行时，harness=apps/zcode-cli 子集，外壳在 harness 之外）；代码口径（9.2：contracts→core→adapters→bootstrap+cli/tui，即官方 architecture.md §二）；子系统口径（9.4–9.11：手册六子系统镜头→源码落点，教学划分而非仓库自带划分）。第 9 章给的是后两个口径，不是全仓库零件清单。
- 本地基线漂移：ZCode 已从审计基线 aac4755 前进到 a9fe401e（2026-11-03，v3.17.2）。核对结果：四层架构、turn-loop.ts、subagent/runner.ts、architecture.md §二 均仍成立；两处手册声明已过期——①DWF 从 core/src/dynamic-workflow 搬出为独立包 packages/dynamic-workflow + dynamic-workflow-runtime（9.9「30+ 文件」如今不在 core）；②apps/zcode-cli/packages 现有 32 包，四层+入口之外新增 ~15 个 *-plugin（pdf/presentations/spreadsheets/office-runtime/plugin-creator/superpowers 等）+ bundled-skills/i18n/telemetry，9.2 表未列；③architecture-policy.yaml 移至仓库根（手册未写路径，无需改）。
- 遗留：是否把 ②① 写进手册 9.2/9.9 待用户决定；已提示后续源码引用注意基线漂移（RESOURCES 所钉 aac4755 行号仍作历史快照有效）。
- 无掌握证据，不新增 LR。

## SuperAgent 编排开课：DSH-SuperAgent-Prototype 三问（2026-11-03）

- 背景：用户带读新仓 D:\GitHub\DSH-SuperAgent-Prototype（deepseek-ai/dsh-superagent-prototype，本地 e96d508 2026-10-31；DeepSeek Harness 团队研究原型，随设计文章《Exploring Super-agent Design: Towards a More Autonomous Agent System》发布，README 明言部分设计未实现、与内部版有出入），自述「刚看完大概，不是很理解」，问三事：Router 怎么拆任务 / Worker 怎么认领 / 两者怎么通讯。
- 三判决（全部源码闭环，先判决后支撑配方）：
  - ①Router 不拆任务只判定。Router=主 Session（代码名 orchestrator，预设 dsh-superagent-router，sessions.ts:48）；对候选卡片四选一 accept/attach/stop/ignore（dispatch.md:6；orchestrator_route 一次 1–20 条，tools/main.ts:127）；accept 原子建 Ticket+Mandate+Assignment+Subscriptions+回执（007 decide 行）；原样转发原始 Trigger、注记 ≤30 词、禁实现计划（orchestrator.md:4、dispatch.md:14/40-48 暗色模式例）。「拆」的真身=粒度单位（一请求一 Ticket，一 Thread 可多 Ticket）＋worker 内部 subagent（standard 预设）。
  - ②Worker 不认领，宿主派工。launch 效果五步（dsh.ts:424-470）：占槽（WorkerSlots dsh.ts:171-199；人消息 +1 槽且优先，306-309）→ prepare（git worktree，10 分钟超时）→ ensure worker-<ticketId>（dsh.ts:24、sessions.ts:138-155）→ 首条派单 queue（1500 字＋Trigger 卡，dsh.ts:460-466）→ assignmentStarted。绑定方向：工单拥有 Assignment，不是 worker 拥有工单（重试/重启换 Assignment 不换 Session 与目录）。
  - ③双方不直连，宿主中转、谁也不等谁。Effects 六种持久效果（assessment/launch/delivery/relay/notice/reply，007 Effects 表）先写 SQLite 再执行、requestId 幂等、指数退避；投递三模式 queue（下一轮）/steer（当前轮）/inject（不唤醒）（sessions.ts:162-186）；Router→Worker=delivery+≤100 词 note（context not authority）；Worker→Router=relay 保序（问题立即转发、进展留 Ticket，notices.ts reportRelay）；Worker→人=Channel/Outbox 直达不经 Router；Router 从不等（orchestrator.md:16＋noWait 护栏）。
- 加料实锤：角色分工焊在工具面——router 预设无 subagent、tool-fs write:false/edit:false、无 web/todo；worker 预置含 tool-subagent(spawn→standard)、todo、web、fs 读写（cordis.patch.yml:20-193）。教学口径：与其祈祷模型不动手，不如让它无手可动（fail-closed 的编排版）；「账本在 harness，模型只见字节」（LR-0005）放大到团队规模。
- 产出：lessons/0003-router-worker-orchestration.html（全景 SVG 数据流图＋三问三节＋Claude Code 子代理对照表＋4 题自测＋三条检索家庭作业）；index.html 12.2 挂链并重编号；RESOURCES.md Repositories 增本仓条目。速查表页暂未建（单课先观察，用户复访再补）。
- 课程序列更新：0001 缓存 → 0002 插件 → 0003 Router/Worker 编排（本轮插队）→ 0004 Agent Loop（顺延）→ … → 0009 源码实训。
- 无 LR：开课交付，用户尚无掌握证据（自测与家庭作业留待下轮验证）。

