# section 分类账本在 harness，模型只见字节：用户自发合成的分层认知

用户看着输入清单页「提示词与内容区块」的 16 项自发提问：「其实都是文字的提示吧，llm 其实分辨不了这些，只是 harness 自己的区分」——正确命中 system prompt 解剖线的核心分层：section 的 source 名、injectionTarget、cacheHint、启用条件、预算全部是 harness 注册表的账本字段，不进入请求；模型可见的结构只有 harness 故意写进文字里的两样——段内 markdown 标题行（# Environment / # Memory，唯一到达模型的分界线）与消息信封（system 消息 vs user 的 system-reminder 包裹）。此结论横跨本场三个知识点自发合成：解剖页的段结构 → 多条 system 的 wire 换装（用户先确认「ZCode 兼容 2 种格式」）→ 内部表示与投影字节的分界（呼应追问第八场「拼接只发生在投影阶段、不改内部条目」）。

Evidence: 非复述已讲内容，而是用户主动从清单页 16 项归纳出「分类是 harness 的、模型只见文字」；得到确认后无需补充纠正，只需精确化（模型可见的两样结构也是 harness 制造的）。同轮先序确认「ZCode 兼容 2 种格式」为第三次重讲后的正面复述。

Implications: system prompt 组成/顺序这条追问线可以收束；后续课程（0005 上下文与 compaction、0008 源码走读）可直接引用「账本在 harness，模型只见字节」与「一份正文、多种 wire 形态、换算零字节差」作为已建立口径。速查页 reference/system-prompt-anatomy.html 为配套查询物。待办不变：0001/0002 自测仍为巩固项。
