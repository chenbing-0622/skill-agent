# V3 UI 生成记录

方式：内置 imagegen；新生成静态 PNG，未使用 CLI、未实现应用。

输出：review-workbench-v3.png

## 完整提示词

```text
Use case: ui-mockup. Create a completely redesigned high fidelity Chinese desktop web UI screenshot, PNG landscape 1536x1024, for "Skill Agent", an AI code review assistant. Flat front-on screenshot, no perspective, no surrounding mockup frame. Premium calm engineering workbench, beautiful clear typographic hierarchy, spacious layout, off-white #F7F8FA page, white panels, ink #1C2925, emerald #16745B accent. All Chinese text sharp and readable. User explicitly requires THREE things visibly present at once: current skill, review results, loading process. Avoid dense dashboard design, no expanded JSON or giant code blocks. No hero illustration.
Top bar height 72: emerald abstract hexagon logo, "Skill Agent" black at left; understated text "React 代码审查" center; small subtle "DeepSeek" at right.
Left sidebar slim 205px pale gray, large "+ 新建会话" outlined button. Small heading "内置技能", exactly five sparse menu rows frontend-review (selected emerald pale background), api-design, sql-review, test-design, release-notes. No menu descriptions. Bottom tiny "本地演示".
Main content starts x245, top 105: large 29px title "订单组件审查", subtitle "检查异步请求、状态管理与组件职责". A full-width SHORT white current-skill strip below title, about height 92, with small overline "当前技能", prominent green badge "frontend-review" and adjacent Chinese label "React 代码审查"; right side two small text chips "已加载" and "本轮加载"; bottom small text "SKILL.md 与 2 项资源已进入上下文". No version or author fields.
Below this skill strip, layout splits into wide 760px review area left and narrow 310px loading-process panel right with 24px gutter. Main headings align horizontally: left "审查结果" with small gray "2 项发现", right "加载过程" with small green "已完成". Review area is dominant. Show compact submitted input row "审查目标" and filename-like pill "OrderList.tsx · 查看代码" (represents pasted code, no upload). Then bold summary "优先修复请求竞态，避免旧数据覆盖". One short muted line "发现 1 项高优先级问题与 1 项异常处理问题。".
Below two generous white finding cards, enough whitespace, each card readable, not crowded:
First card small orange pill "P1" then bold title "旧请求可能覆盖最新结果"; gray location "OrderList.tsx · useEffect"; short description "连续切换筛选条件时，较早请求可能更晚返回，覆盖最新数据。"; light green recommendation row "建议：取消过期请求，或校验请求序号。"; small bottom link "查看代码与修改建议  ›".
Second card amber pill "P2" bold title "异常分支未结束加载状态"; one-line description "请求失败时，页面可能持续显示加载中。"; short recommendation "建议：在 finally 中统一收敛加载状态。"; bottom link "查看详情  ›".
Right panel a very simple vertical timeline with FOUR discrete checked nodes, no fake percentages:
"发现技能" secondary "list_skills · 5 个摘要"
"加载指令" secondary "load_skill · frontend-review"
"读取资源" secondary "load_skill_resource · 2 次调用"
"生成结果" secondary "审查已完成"
Below timeline a fine divider, small label "已加载资源", two compact filenames "review-checklist.md" and "review-report.md", no long paths. Small bottom text-link "展开完整调用记录  ›" (details stay hidden).
Below review and process panels, bottom of main area, simple roomy composer across width "继续补充代码或审查要求…" with emerald arrow send button. Small subdued footnote "加载状态来自实际工具执行记录". All three requirements visible, current-skill strip is persistent, review results larger than process, plenty of breathing space. No nested metadata grids, no JSON, no full source code, no bar charts, no timestamps, no tabs, no gradients, no decorative graphics, no duplicated task messages. Keep exact skill IDs spelled correctly. This is static approval design only.
```

