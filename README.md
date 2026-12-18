# Skill Agent

一个简洁的 Next.js 演示：使用 OpenAI SDK 调用 DeepSeek，通过三个工具按需加载五个内置 Skill。

版本变更见 [更新记录](CHANGELOG.md)。

## 启动

需要 Node.js **20.9 或以上**。当前终端默认 Node 18，启动前请切换版本，例如 `nvm use 20.20.1`（本机已有该版本）。

```bash
npm install
cp .env.example .env.local
# 编辑 .env.local，填写 DEEPSEEK_API_KEY
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。修改配置或密钥后重启服务。

## 独立配置

| 文件 | 内容 |
|---|---|
| `config/agent.ts` | DeepSeek 地址、模型、超时、轮数限制、输入与文件大小限制、系统提示词 |
| `config/skills.ts` | 五个固定 Skill ID、显示名称与示例任务 |
| `config/demos.ts` | 演示任务列表，包含五个技能任务、组合任务和通用问答 |
| `.env.local` | `DEEPSEEK_API_KEY`，不提交版本库，不发送到浏览器 |

默认模型为 `deepseek-flash`；如账户使用其他支持工具调用的 DeepSeek 模型，修改 `config/agent.ts`。接入方式参考 [DeepSeek Tool Calls](https://api-docs.deepseek.com/guides/tool_calls/)。

## 三个工具

1. `list_skills()`：返回五个 Skill 的路由摘要，不包含指令正文。
2. `load_skill(skill_id)`：返回指定 `SKILL.md` 与资源清单。
3. `load_skill_resource(skill_id, resource_path)`：读取一个已加载 Skill 的文本资源，不执行脚本。

每轮首次模型请求要求调用 `list_skills`，后续由模型根据任务决定是否加载 Skill。无适用 Skill 时使用通用能力。

所有 `SKILL.md` 的 frontmatter **仅包含且必须包含**：

```yaml
---
name: frontend-review
description: 审查 React 代码中的状态、异步请求和组件设计问题。
triggers:
  - React 代码审查
use_when:
  - 用户提供组件代码并要求审查。
avoid_when:
  - 仅询问基础概念，没有审查需求。
---
```

内置：`frontend-review`、`api-design`、`sql-review`、`test-design`、`release-notes`。每个包含指令、检查清单、输出模板和示例。不提供用户新增 Skill 的功能。

## 界面

- 顶部显示当前技能、能力模式和本轮加载数量。
- 主区展示真实的 Markdown 任务结果，支持表格和代码。
- 右侧逐次显示工具调用和已加载资源，可展开完整参数与返回内容。
- 左侧技能入口只填入示例，不会提前加载正文。
- 输入框上方可选择演示任务，选择后可编辑，点击发送开始；任务选择不会强制绑定 Skill。
- GSAP 为结果和工具节点提供轻量入场动画，支持减少动态效果设置。

## 简化的会话策略

支持连续补充信息，问答仅保留在当前页面内存中；新建会话或刷新即清空，不使用数据库。

每轮保留此前的用户/助手问答，但不保留工具结果中的 Skill 指令与资源正文。本轮需要的 Skill 重新按需加载，界面统一标记为“本轮加载”，不实现缓存复用，避免历史 Skill 正文污染通用能力标识。

只分析和生成内容，不执行代码、SQL 或测试，不自动修改用户文件。不支持文件上传、仓库接入、登录或多人权限系统。

## 项目结构

```text
app/                 页面、样式和 /api/chat
components/          工作台 UI
config/              独立配置
lib/                 Agent 循环、三个工具和共享类型
skills/              五个内置 Skill
docs/                需求与 UI 设计 PNG
```

本项目按要求未运行测试、构建或真实模型联调。启动后需先配置自己的 DeepSeek 密钥。
