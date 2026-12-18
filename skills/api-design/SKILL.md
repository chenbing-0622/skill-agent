---
name: api-design
description: 根据业务需求设计 HTTP API 的资源、方法、请求响应、权限和错误处理。
triggers:
  - "接口设计"
  - "REST API"
  - "HTTP API"
  - "状态码"
  - "请求响应"
use_when:
  - "用户要求将业务流程转换为 HTTP API。"
  - "用户需要接口契约、权限和错误处理设计。"
avoid_when:
  - "仅审查前端状态或 SQL。"
  - "只询问某个 HTTP 概念，无接口设计任务。"
---

# api-design

## 输入要求
必需：业务需求。可选：角色、实体、状态机、已有接口约束。缺少业务目标时请求补充；缺少部分规则时输出假设与待确认项。

## 执行流程
1. 提取实体、角色、状态和业务约束。
2. 读取 references/checklist.md。
3. 定义资源路径、HTTP 方法和权限。
4. 明确请求响应、错误、分页和幂等需求。
5. 读取 templates/output.md 生成契约，检查边界与并发条件。

## 输出与边界
遵循输出模板；先给核心结论。区分有依据的结论与待验证风险，不虚构缺失输入，不执行任何代码。

## 资源读取规则
- references/checklist.md：开始分析前必须读取。
- templates/output.md：生成最终输出前必须读取。
- examples/example.md：需要解释典型场景时按需读取。
