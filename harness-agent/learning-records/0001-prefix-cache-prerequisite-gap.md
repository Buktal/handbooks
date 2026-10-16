# 提示缓存的前置缺口：API 无状态与全量重发

用户读手册 5.4 时无法定位「前面全部可命中」的指代范围（整个请求还是单条消息），根源是缺「LLM API 无状态、每轮全量重发整个包裹」这一前置事实；同轮追问「锚点 vs 结构哪个更通用」「注入代替重发是什么意思」，说明学习已进入机制层。课程 0001（lessons/0001-prompt-caching.html）以三问三答 + 前缀稳定性模拟器补齐该地基，全部事实经官方文档与两仓源码核实（Anthropic/DeepSeek/OpenAI 缓存文档，ZCode provider-request-messages.ts / system-reminder/source.ts，DSH summarizer.ts / systemPromptUpdate）。

Evidence: 用户主动提出三个直指机制的问题（非泛读）；问题 1 精确暴露了「前缀 = 整个请求」这一缺失环节。

Implications: 后续涉及计费、上下文窗口、compaction 的话题，「全量重发 + 最长公共前缀」可直接作为已铺好的地基引用，不必再从零讲；用户尚未完成课程自测，掌握证据待自测或复述确认后再补记录。
