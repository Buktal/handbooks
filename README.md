# Handbooks

按主题整理的交互式 HTML 学习手册。每个主题一个目录，入口为目录内的 `index.html`，共享样式和交互放在 `assets/`；保留完整主题目录即可离线阅读。Markdown 文件是配套教学工作区材料。

## 手册目录

| 手册 | 内容 |
| --- | --- |
| [Harness Agent 全景手册](harness-agent/index.html) | 从零理解智能体运行时，覆盖 Agent Loop、工具系统、上下文管理、权限与安全、子智能体和扩展生态，并对照 ZCode 与 Deepseek-Harness 源码走读。 |
| [ZCode 上下文管理](zcode-context-management/index.html) | 不用读源码，通过可点击架构图、16 个元素的职责、请求过程演示与自测，理解上下文如何组装、压缩、恢复，以及它与缓存和长期记忆的关系。 |
| [Godot 游戏开发入门指南](godot-game-dev/index.html) | 面向零基础读者的 Godot 入门教程：从引擎安装与核心概念讲起，手把手完成第一个完整小游戏《接金币》，涵盖手感打磨、数值设计、素材资源与打包发布。 |

## 如何阅读

1. 克隆或下载仓库，保留主题目录中的文件和子目录。
2. 用现代浏览器打开主题目录中的 `index.html`，无需安装依赖或启动服务。
3. 分享时打包整个主题目录，保留 `assets/`、`lessons/`、`reference/` 的相对位置。

Harness Agent 手册支持明暗主题、全文搜索、章节导航、阅读进度、代码复制和章节自测。按 `Ctrl K`（macOS 为 `⌘ K`）可以搜索。

## 新增手册

- 每个主题一个目录，目录名语义明确（例如 `harness-agent/`），手册本体固定为 `index.html`。
- 样式、脚本等可复用组件放在主题的 `assets/`，页面不依赖在线字体或资源，也不加载同目录的 Markdown 文件。
- 配套材料（`MISSION.md`、`NOTES.md`、`RESOURCES.md` 等）与手册同目录存放，仅作工作区参考。
- 在上方目录中补充链接与内容简介。
- 教学内容引用的原始资料在手册正文中注明。
