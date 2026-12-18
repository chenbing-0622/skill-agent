# V2 UI 生成提示词

使用内置 imagegen。V1 归档，V2 为本轮审核稿。

## Skill 辅助模式

```text
Use case: ui-mockup. Create a NEW high-fidelity minimalist Chinese desktop web application UI design screenshot, 1536x1024 landscape PNG. App named Skill Agent, task assistant using dynamically loaded skills. Strong editorial hierarchy and exceptionally generous whitespace, visually calm premium productivity tool. AVOID dashboards and three-column layouts, NO dense panels. White main canvas, very pale warm gray sidebar, ink #192724, emerald #16745B. Thin restrained borders, modern clean Chinese sans serif. No illustration, no device perspective.
Layout: 80px top header with small emerald geometric logo and "Skill Agent" at left, tiny "DeepSeek" at right. A QUIET 216px left navigation below header with only a button "+ 新建会话", small heading "内置能力", five short readable English menu items frontend-review, api-design, sql-review, test-design, release-notes separated by ample vertical spacing. frontend-review has subtle selected pale green background. No descriptions, no metadata, no conversation history.
Remaining space is ONE broad centered task column approx 820px wide, with no right sidebar. Top overline small gray "当前任务". Large 30px heading "审查订单组件". Below heading a clearly visible emerald badge "Skill 辅助" then separate simple text "frontend-review". Beneath a muted small line "已加载指令与 2 项资源". Large vertical whitespace.
User task appears compact with label "你的任务" and one line "检查这个组件的异步请求与状态管理。" A single collapsed attachment-like pill "OrderList.tsx · 查看代码", NOT a full code block.
Assistant response has generous whitespace, heading "建议优先处理请求竞态", short two-line explanation "旧请求可能晚于新请求返回，覆盖最新数据。建议取消过期请求，或使用请求序号校验响应。". Below one simple understated bordered finding row with orange small tag "P1" and title "异步响应覆盖最新状态", gray subtitle "查看位置与修改建议" plus chevron. Another thinner row "P2 · 异常分支未结束加载状态" plus chevron, not paragraphs. No ungrounded derived state issue. No JSON, no tables, no nested boxes.
Below answer, a SINGLE collapsed full-width quiet activity row with green check and label "已使用 frontend-review" and right "查看加载过程  ›". This opens a drawer in actual product but screenshot shows CLOSED. Small label "本轮加载". No trace list on default screen.
At bottom of central column, roomy rounded composer input "继续补充代码或需求…" with emerald arrow send button inside right; below muted hint "Shift + Enter 换行".
Provide big margins, balance whitespace, distinguish heading > result summary > details, only one prominent green state badge and send button, sparse subtle icons, no gradients, no timings, no token counts, no multiple competing widgets. Design is approval mockup, not implementation.
```

## 通用能力模式

参考图：skill-mode-v2.png；保留同一布局与视觉语言，仅修改任务与能力模式。

```text
Use case: ui-mockup, edit existing interface screenshot to a different task state. Preserve this exact app shell, typography, brand logo, left sidebar width and five menu labels, spacious single content column, colors and placement of composer. Produce 1536x1024 PNG. Keep sparse quiet information hierarchy. No right panel, no extra UI.
Change task to general LLM knowledge answer with no Skill loaded. Remove selected background from frontend-review; all five sidebar items neutral. Keep Skill Agent and DeepSeek header. Change heading to "理解 JavaScript 闭包". Change green Skill badge to a neutral slate gray badge "通用能力". Beside it place text "未加载 Skill", with muted line below "已检查内置能力，本次直接使用模型回答".
User section heading "你的任务", message "用一个简单例子解释 JavaScript 闭包。". No file chip.
Answer section prominent heading "函数会记住创建时的环境", short paragraph "即使外层函数已经执行结束，内部函数仍然可以访问当时的变量。". One small elegant code block with only six lines:
function makeCounter() {
  let count = 0;
  return () => ++count;
}
const next = makeCounter();
next(); // 1
Below code one sentence "再次调用 next()，会继续更新同一个 count。". No issue cards.
Replace bottom activity row with quiet neutral check row "未加载 Skill 或资源" at left and "查看判断过程 ›" at right. No “本轮加载” label above this row; use small gray label "能力判断". Composer stays at bottom with placeholder "继续提问…" and existing green send arrow.
Important mode status is prominent near heading. Preserve generous whitespace and polished simple design. No charts, trace timeline, JSON, version metadata, skill descriptions, upload, no imaginary tool results.
```

