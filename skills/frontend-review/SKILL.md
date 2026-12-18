---
name: frontend-review
description: 审查 React 代码中的状态管理、异步请求和组件设计问题。
triggers:
  - "React 代码审查"
  - "Hook 检查"
  - "状态更新异常"
  - "请求竞态"
  - "组件职责"
use_when:
  - "用户提供 React 组件或 Hook 并要求审查。"
  - "用户需要排查 Effect 依赖、状态更新或异步响应问题。"
avoid_when:
  - "仅询问 React 基础概念。"
  - "仅要求视觉设计或动画效果。"
  - "主要任务是 API 设计或 SQL 审查。"
---

# frontend-review

## 输入要求
必需：待审查代码。可选：React 版本、预期行为、调用链和关联组件。缺少代码时先请求补充；缺少关联上下文时限制结论。

## 执行流程
1. 明确组件职责和预期行为。
2. 读取 references/checklist.md，检查状态来源、更新、Effect 与闭包。
3. 检查异步竞态、错误处理、加载状态和清理。
4. 检查组件职责、数据流与接口。
5. 读取 templates/output.md，按严重程度组织有证据的问题。

## 输出与边界
遵循输出模板；先给核心结论。区分有依据的结论与待验证风险，不虚构缺失输入，不执行任何代码。

## 资源读取规则
- references/checklist.md：开始分析前必须读取。
- templates/output.md：生成最终输出前必须读取。
- examples/example.md：需要解释典型场景时按需读取。
