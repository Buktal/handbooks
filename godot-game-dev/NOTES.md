# 教学笔记（NOTES.md）

## 用户画像与偏好
- 后端/前端经验丰富，游戏纯小白：所有游戏术语第一次出现都要白话解释，并翻译成 Web/后端概念（DOM 树→场景树、`addEventListener`→信号、React 组件→场景等）
- 偏好手把手可跟做风格：每步能对上号、代码直接抄可运行、每步有「完成标志」、常见报错有自救表
- 教学语言中文，代码注释也用中文
- 公众版手册（`index.html`）要求：亮/暗双主题、双击即开、不含私人上下文；2026-10-16 起按 teach skill 规范将内嵌样式/脚本抽至 `assets/`（theme-preload.js / style.css / manual.js），不再单文件内嵌（撤回旧偏好）

## 工作区导航
- `index.html` — 《Godot 游戏开发入门指南》手册本体（14 章）：1~4 核心概念 → 5~6 实战《接金币》 → 7 手感 → 8 数值 → 9 素材音频 → 10 七阶段路线图 → 11 打包发布 → 12 术语表 → 13 常见问题 → 14 学习进度清单
- 后续：按第 10 章路线图推进到哪个阶段，就往手册扩展对应章节或展开独立 lesson（存档系统 / 广告点位 / Android 导出与上架……按需立票）

## 跨库指引（2026-10-15 迁移记录）
- 本工作区原位于 `D:\Ideas\docs\game-dev`，已迁入 `D:\Project\Handbooks\godot-game-dev`（目录按手册主题域命名，对齐 `harness-agent` 的命名模式）
- 原 `research/01`（路线图）、`research/02`（手把手教程）为手册前身的私人草稿，内容已全量提炼改写进 `index.html`，Markdown 原稿经用户确认删除——本仓库只留手册本体
- 上架/合规/变现细节 → `D:\Ideas\docs\taptap\research\`（01、06、07）
- 渠道对比 → `D:\Ideas\docs\game-publishing-cn\research\11`
- 上述两库暂留 Ideas 仓库，未随迁

## 教学约定
- 后续 lessons/ 与 learning-records/ 也放本目录（teach 工作区模式）
- 卡在任何一步（报错、不知道怎么实现、导出失败）时，鼓励直接把现象发给 agent 排雷
