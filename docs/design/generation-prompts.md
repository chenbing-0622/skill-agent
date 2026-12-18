# UI 设计生成记录

使用方式：内置 imagegen 工具（未使用 CLI）。首轮连接失败后重试成功。

## Skill 模式与状态概览

输出：skill-mode-v1.png

```text
Create a polished high fidelity UI design board PNG for a Chinese desktop developer app "Skill Agent", landscape 1800x1200. Flat screenshot, no device or perspective. Off-white canvas, white panels, emerald accent, restrained clean developer tool aesthetics, crisp Chinese text. Show primary large application screenshot occupying top 80% and a smaller alternate-state strip along bottom 20%.
Primary app has topbar "Skill Agent / 动态能力工作台" and "DeepSeek" badge. Left sidebar with "+ 新建会话" and exactly five skills: frontend-review, api-design, sql-review, test-design, release-notes. Select frontend-review.
Center workspace title "订单组件代码审查", strong emerald badge "Skill 辅助 · frontend-review", subline "本轮加载 · 2 项资源". User asks "审查这个 React 组件的异步请求和状态管理". Short React code block. Assistant reports "发现 2 个问题" with two cards: "P1 异步响应可能覆盖最新状态" and "P2 派生状态被重复存储", brief evidence and suggestions. Bottom composer "继续补充代码或需求…" and send button.
Right inspector title "执行轨迹", real loading timeline: "list_skills · 5 个摘要"; "load_skill · frontend-review"; "load_skill_resource · references/review-checklist.md"; "load_skill_resource · templates/review-report.md"; "已生成回答". Each complete step green check. Expandable JSON preview. Summary "当前上下文 · 1 Skill / 2 资源". Clearly show loaded skill status, not just tool names.
Bottom alternate-state strip labeled "通用能力模式": neutral slate badge "通用能力 · 未加载 Skill"; user task "解释 JavaScript 闭包"; side note "已检查 5 个 Skill，无适用项"; note "Skill 0 · 资源 0"; three separate tiny status badges "正在判断" "本轮加载" "会话复用". No charts or decorative illustrations, no upload, no version fields. This is static approval mockup, not implementation.
```

## 通用能力模式

输出：general-mode-v1.png

```text
Use case: ui-mockup. Generate a high fidelity desktop web UI screenshot PNG 1536x1024 landscape, flat front view no device frame. Chinese engineering app "Skill Agent / 动态能力工作台". Professional calm emerald green on white, warm near-white background, fine gray borders, black crisp typography, restrained styling. Three columns: 250px left sidebar, 790px task chat, 460px right inspector. Header 64px logo and title, right DeepSeek badge. Sidebar new session "+ 新建会话", heading "内置 SKILLS · 5", list frontend-review, api-design, sql-review, test-design, release-notes, none selected or green-highlighted; small explanations; bottom "仅支持内置能力".
This screenshot specifically shows GENERAL LLM MODE after completed task, no Skill instruction has been loaded. Center title "解释 JavaScript 闭包"; conspicuous neutral gray badge "通用能力 · 未加载 Skill"; caption "已检查 5 个 Skill，无适用项". User bubble "用一个简单例子解释 JavaScript 闭包". Assistant answer heading "闭包：函数记住了创建时的环境", short paragraph, code block function makeCounter() { let count = 0; return () => ++count; } const next = makeCounter(); next(); // 1 next(); // 2, short explanation. Small label below answer "本次回答使用模型通用能力". Composer bottom "继续提问…" and emerald send button.
Right heading "执行轨迹" selected tab, "加载内容" second tab. Single green check event "list_skills" subtext "发现 5 个内置 Skill", next gray outlined event "无匹配 Skill" with "本次任务使用通用能力", then green check "回答完成". Right large neutral summary box "当前上下文", "Skill 0 · 资源 0", lines "未加载 SKILL.md" "未加载相关资源". Important: DO NOT show load_skill or load_skill_resource as executed, DO NOT show Skill active, no history reuse badge, no invented matching percentage. Footer small status "任务已完成". Use generous negative space, elegant readable polished developer app. No illustrations no charts no upload no login no token counts.
```

