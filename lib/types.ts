export type ConversationMessage = { role: "user" | "assistant"; content: string };
export type SkillSummary = {
  name: string; description: string; triggers: string[]; use_when: string[]; avoid_when: string[];
};
export type LoadedSkill = { id: string; resources: string[] };
export type AgentEvent =
  | { type: "status"; message: string }
  | { type: "tool_start"; id: string; name: string; args: string }
  | { type: "tool_result"; id: string; name: string; result: Record<string, unknown> }
  | { type: "context"; skills: LoadedSkill[] }
  | { type: "answer"; content: string; skills: LoadedSkill[] }
  | { type: "error"; message: string };
