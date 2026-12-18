import OpenAI from "openai";
import { agentConfig } from "@/config/agent";
import { runAgent } from "@/lib/agent";
import type { AgentEvent, ConversationMessage } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!process.env.DEEPSEEK_API_KEY?.trim()) return Response.json({ error: "请在 .env.local 中设置 DEEPSEEK_API_KEY，然后重启服务。" }, { status: 503 });
  let history: ConversationMessage[];
  try {
    // Bound the actual body, not only its optional Content-Length header.
    const reader = request.body?.getReader();
    if (!reader) throw new Error("请求为空");
    const parts: Uint8Array[] = [];
    let bytes = 0;
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      bytes += part.value.byteLength;
      if (bytes > agentConfig.maxRequestBytes) { await reader.cancel(); throw new Error("对话过长，请新建会话"); }
      parts.push(part.value);
    }
    const buffer = Buffer.concat(parts);
    const body = JSON.parse(buffer.toString("utf-8"));
    if (!Array.isArray(body.messages) || !body.messages.length || body.messages.length > agentConfig.maxHistoryMessages) throw new Error("对话轮数过多，请新建会话");
    history = body.messages.map((m: ConversationMessage) => {
      if (!m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string" || !m.content.trim() || m.content.length > agentConfig.maxInputChars) throw new Error("消息为空或超出长度限制");
      return { role: m.role, content: m.content };
    });
    if (history.at(-1)?.role !== "user") throw new Error("最后一条消息必须是用户任务");
  } catch (error) {
    return Response.json({ error: error instanceof SyntaxError ? "请求格式错误" : error instanceof Error ? error.message : "请求无效" }, { status: 400 });
  }

  const abort = new AbortController();
  const cancel = () => abort.abort();
  request.signal.addEventListener("abort", cancel, { once: true });
  if (request.signal.aborted) cancel();
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (event: AgentEvent) => {
        if (!abort.signal.aborted) controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      };
      try {
        await runAgent(history, emit, abort.signal);
      } catch (error) {
        if (!abort.signal.aborted) {
          let message = "任务执行失败，请重试。";
          if (error instanceof OpenAI.APIError) {
            message = error.status ? `DeepSeek 请求失败（HTTP ${error.status}），请检查密钥、余额及模型配置。` : "无法连接 DeepSeek 或请求超时，请检查网络和接口配置。";
          } else if (error instanceof Error) message = error.message;
          emit({ type: "error", message });
        }
      } finally {
        request.signal.removeEventListener("abort", cancel);
        if (!abort.signal.aborted) controller.close();
      }
    },
    cancel() { abort.abort(); },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no" } });
}
