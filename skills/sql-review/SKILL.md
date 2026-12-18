---
name: sql-review
description: 结合数据库类型、表结构和索引审查 SQL 的正确性及潜在性能问题。
triggers:
  - "SQL 审查"
  - "慢查询"
  - "索引优化"
  - "JOIN 问题"
  - "查询正确性"
use_when:
  - "用户提供 SQL 并希望审查结果或性能。"
  - "用户需要结合表结构和索引分析查询风险。"
avoid_when:
  - "没有 SQL 且只要求业务 API 设计。"
  - "只询问基础 SQL 概念。"
---

# sql-review

## 输入要求
必需：SQL 和查询目标。需要结合表结构判断；可选数据库类型与版本、索引、数据量、执行计划。关键条件缺失时询问或明确限制，不编造结构和执行计划。

## 执行流程
1. 提取业务目标和数据库方言。
2. 读取 references/checklist.md。
3. 检查 JOIN、过滤、聚合、NULL、重复行和时间边界。
4. 结合已知索引与访问模式提出潜在性能风险。
5. 读取 templates/output.md 输出改写方案和执行计划验证建议，不执行 SQL。

## 输出与边界
遵循输出模板；先给核心结论。区分有依据的结论与待验证风险，不虚构缺失输入，不执行任何代码。

## 资源读取规则
- references/checklist.md：开始分析前必须读取。
- templates/output.md：生成最终输出前必须读取。
- examples/example.md：需要解释典型场景时按需读取。
