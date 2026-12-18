import { builtinSkills } from "./skills";

// 演示任务只填入用户输入，Skill 仍由 Agent 自行选择。
export const demoTasks = [
  ...builtinSkills.map(skill => ({
    id: skill.id,
    title: skill.title,
    prompt: skill.example,
  })),
  {
    id: "combined",
    title: "组合演示：API 设计 + 测试设计",
    prompt: "为会议室预约设计 HTTP API，再根据这些接口设计测试场景和边界用例。业务要求：员工可查看空闲、创建和取消自己的预约；预约时间必须在未来，不能与已有预约重叠；管理员可停用会议室。请分别输出接口契约、测试用例以及待确认的业务规则。",
  },
  {
    id: "general",
    title: "通用能力：解释 JavaScript 闭包",
    prompt: "用一个简单例子解释 JavaScript 闭包。只解释概念，不需要审查代码或设计测试。",
  },
];
