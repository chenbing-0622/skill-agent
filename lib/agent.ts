import "server-only";
import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import { agentConfig, systemPrompt } from "@/config/agent";
import { executeTool, tools } from "./skills";
import type { AgentEvent, ConversationMessage } from "./types";

export async function runAgent(history: ConversationMessage[], emit: (event: AgentEvent) => void, signal: AbortSignal) {
  const client = new OpenAI({ apiKey: process.env.DEEPSEEK_API_KEY, baseURL: agentConfig.baseURL, timeout: agentConfig.timeoutMs, maxRetries: agentConfig.maxRetries });
  // Only conversation text is retained across turns. Skill bodies are loaded afresh.
  const messages: ChatCompletionMessageParam[] = [{ role: "system", content: systemPrompt }, ...history];
  const loaded = new Map<string, string[]>();
  const context = () => Array.from(loaded, ([id, resources]) => ({ id, resources: [...resources] }));

  for (let round = 0; round < agentConfig.maxRounds; round++) {
    if (signal.aborted) return;
    emit({ type: "status", message: round === 0 ? "正在发现可用技能" : "正在处理任务" });
    const request = {
      model: agentConfig.model, messages, tools, max_tokens: agentConfig.maxOutputTokens,
      tool_choice: round === 0 ? { type: "function" as const, function: { name: "list_skills" } } : "auto" as const,
      thinking: { type: "disabled" },
    };
    const response = await client.chat.completions.create(request, { signal });
    const choice = response.choices[0];
    if (!choice) throw new Error("模型未返回有效结果");
    const message = choice.message;
    if (!message.tool_calls?.length) {
      if (choice.finish_reason === "length") throw new Error("回答达到长度限制，请缩小任务范围重试");
      if (choice.finish_reason === "content_filter") throw new Error("模型未能完成该任务");
      if (!message.content?.trim()) throw new Error("模型返回空回答，请重试");
      emit({ type: "answer", content: message.content, skills: context() });
      return;
    }
    if (message.tool_calls.length > agentConfig.maxToolCallsPerRound) throw new Error("单轮工具调用过多，请缩小任务范围");
    messages.push(message);
    for (const call of message.tool_calls) {
      if (call.type !== "function") throw new Error("模型返回不支持的工具类型");
      const name = call.function.name;
      emit({ type: "tool_start", id: call.id, name, args: call.function.arguments });
      let result: Record<string, unknown>;
      try {
        result = await executeTool(name, JSON.parse(call.function.arguments), loaded);
      } catch (error) {
        result = { error: error instanceof SyntaxError ? "工具参数不是合法 JSON" : error instanceof Error ? error.message : "工具执行失败" };
      }
      // Append the actual tool result before marking it as available context.
      messages.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(result) });
      emit({ type: "tool_result", id: call.id, name, result });
      emit({ type: "context", skills: context() });
    }
  }
  throw new Error("已达到工具调用轮数上限，请缩小任务范围重试");
}
