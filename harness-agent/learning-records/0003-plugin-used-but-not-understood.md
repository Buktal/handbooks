# 插件：用过、但概念未建立（第 8 章缺口已显形）

用户自述「插件用过但不太懂」，同日两连问（「plugin 跟 agent 和 skill 有什么关联吗」）表明扩展机制是当前最热的缺口。已当面给出关系框架：skill / subagent / MCP / hook 是能力形态，plugin 是分发容器；用户机器上正装着 4 个活体样本（mattpocock-skills 的 /teach、postman 的 MCP 服务器、sonarqube、claude-hud）。

Evidence: 用户主动两连问，且能准确引用手册第 8 章插件定义原文。

Implications: 下一课强候选「插件解剖」——从用户自装插件拆 plugin.json 入手，再对照 ZCode（.claude-plugin 兼容布局）与 dsh（一切皆 Cordis 插件，连 agent loop 都是）；若用户选择按原计划先上 Agent Loop，插件并入手册第 8 章扩展生态课时展开。
