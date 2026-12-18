"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight, Check, ChevronDown, Code2, FileText, Hexagon, LoaderCircle, Plus, Send, X } from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { builtinSkills } from "@/config/skills";
import { demoTasks } from "@/config/demos";
import type { AgentEvent, ConversationMessage, LoadedSkill } from "@/lib/types";

type Call = { id: string; name: string; args: string; result?: Record<string, unknown> };
type Phase = "idle" | "running" | "done" | "error";

export default function Workbench({ configured, model, maxInput, maxMessages }: { configured: boolean; model: string; maxInput: number; maxMessages: number }) {
  const [input, setInput] = useState("");
  const [task, setTask] = useState("");
  const [answer, setAnswer] = useState("");
  const [history, setHistory] = useState<ConversationMessage[]>([]);
  const [skills, setSkills] = useState<LoadedSkill[]>([]);
  const [calls, setCalls] = useState<Call[]>([]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [status, setStatus] = useState("等待任务");
  const [error, setError] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const requestId = useRef(0);
  const resultRef = useRef<HTMLDivElement>(null);
  const traceRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const busy = phase === "running";
  const resourceCount = skills.reduce((n, s) => n + s.resources.length, 0);
  const complete = calls.filter(c => c.result && !c.result.error);
  const discovered = complete.some(c => c.name === "list_skills");
  const loadingFailed = calls.some(c => c.name === "load_skill" && c.result?.error);
  const lastResourceIndex = calls.findLastIndex(call => call.name === "load_skill_resource");
  const visibleCalls = calls.filter((call, index) => call.name !== "load_skill_resource" || index === lastResourceIndex);

  useEffect(() => () => { controller.current?.abort(); }, []);
  useEffect(() => {
    if (!answer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = gsap.fromTo(resultRef.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .25, clearProps: "all" });
    return () => { animation.kill(); };
  }, [answer]);
  useEffect(() => {
    if (!calls.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const last = traceRef.current?.querySelector(".trace-item:last-child");
    if (!last) return;
    const animation = gsap.fromTo(last, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: .2, clearProps: "all" });
    // Complete the previous entry before another call arrives, avoiding faded remnants.
    return () => { animation.progress(1).kill(); };
  }, [calls.length]);

  function reset() {
    requestId.current++;
    controller.current?.abort();
    setHistory([]); setTask(""); setAnswer(""); setSkills([]); setCalls([]);
    setInput(""); setPhase("idle"); setError(""); setStatus("等待任务"); setShowDetails(false);
    inputRef.current?.focus();
  }

  function applyEvent(event: AgentEvent) {
    switch (event.type) {
      case "status": setStatus(event.message); break;
      case "tool_start":
        setCalls(previous => [...previous, { id: event.id, name: event.name, args: event.args }]);
        setStatus(event.name === "load_skill" ? "正在加载技能指令" : event.name === "load_skill_resource" ? "正在读取相关资源" : "正在发现技能");
        break;
      case "tool_result": setCalls(previous => previous.map(c => c.id === event.id ? { ...c, result: event.result } : c)); break;
      case "context": setSkills(event.skills); break;
      case "answer": setAnswer(event.content); setSkills(event.skills); setPhase("done"); setStatus("任务已完成"); break;
      case "error": throw new Error(event.message);
    }
  }

  async function submit() {
    if (!input.trim() || busy) return;
    const text = input.trim();
    const messages: ConversationMessage[] = [...history, { role: "user", content: text }];
    if (messages.length > maxMessages) { setError("当前对话已达到轮数上限，请新建会话。"); return; }
    const id = ++requestId.current;
    const abort = new AbortController(); controller.current = abort;
    setTask(text); setAnswer(""); setSkills([]); setCalls([]); setError("");
    setPhase("running"); setStatus("正在连接 DeepSeek"); setShowDetails(false);
    let finalAnswer = "";
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages }), signal: abort.signal });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || `请求失败（${response.status}）`);
      }
      if (!response.body) throw new Error("未收到执行事件");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const receive = (line: string) => {
        if (!line.trim() || id !== requestId.current) return;
        const event = JSON.parse(line) as AgentEvent;
        applyEvent(event);
        if (event.type === "answer") finalAnswer = event.content;
      };
      while (true) {
        const { value, done } = await reader.read();
        if (id !== requestId.current) { await reader.cancel(); return; }
        buffer += decoder.decode(value, { stream: !done });
        const lines = buffer.split("\n"); buffer = lines.pop() || "";
        lines.forEach(receive);
        if (done) break;
      }
      receive(buffer);
      if (!finalAnswer) throw new Error("连接中断，未收到最终回答。请重试。");
      if (id === requestId.current) {
        setHistory([...messages, { role: "assistant", content: finalAnswer }]);
        setInput("");
      }
    } catch (cause) {
      abort.abort();
      if (id !== requestId.current) return;
      setPhase("error"); setStatus("任务未完成");
      setError(cause instanceof Error ? cause.message : "请求失败，请重试。");
    }
  }

  const mode = skills.length ? "Skill 辅助" : phase === "done" ? "通用能力" : phase === "error" ? "任务未完成" : busy ? "正在判断" : "等待任务";
  return <div className="min-h-screen">
    <header className="app-header flex items-center justify-between px-5 md:px-8">
      <a href="/" className="flex items-center gap-3 font-semibold tracking-tight text-xl"><Hexagon className="text-emerald-700" size={30} strokeWidth={3} />Skill Agent</a>
      <span className="hidden md:block text-sm text-muted">三个工具，让技能按需加载</span>
      <span className="text-sm text-muted" title={model}>DeepSeek<span className="hidden lg:inline"> · {model}</span></span>
    </header>

    <div className="app-shell">
      <aside className="sidebar">
        <button onClick={reset} className="new-session flex items-center justify-center gap-2"><Plus size={17} />新建会话</button>
        <p className="section-label mt-8 mb-3 px-3">内置技能</p>
        <nav className="skill-nav" aria-label="内置技能示例">
          {builtinSkills.map(skill => <button key={skill.id} disabled={busy} onClick={() => { setInput(skill.example); inputRef.current?.focus(); }} className={`skill-link ${skills.some(s => s.id === skill.id) ? "active" : ""}`} title={`${skill.title}：填入示例任务`}><Code2 size={17} /><span>{skill.id}</span></button>)}
        </nav>
        <div className="sidebar-bottom"><span className="small-dot" />本地演示 · 仅内置技能</div>
      </aside>

      <main className="workspace">
        <div className="mb-6"><p className="eyebrow">按需加载 · 清楚可见</p><h1 className="text-2xl md:text-[30px] font-semibold tracking-tight mt-2">{task ? (skills.length ? (builtinSkills.find(s => s.id === skills[0].id)?.title || "任务工作台") : "任务工作台") : "从一个真实任务开始"}</h1><p className="text-muted text-sm mt-2">审查代码、设计接口或整理发布说明，让 Agent 选择合适的技能。</p></div>

        {!configured && <div className="setup-notice" role="status">先将 <code>.env.example</code> 复制为 <code>.env.local</code> 并填写 DeepSeek API Key，再重启服务。</div>}

        <section className="current-skill panel" aria-label="当前技能" aria-live="polite">
          <div><p className="section-label mb-2">当前技能</p><div className="flex flex-wrap items-center gap-3"><span className={`mode-pill ${skills.length ? "skill-mode" : "neutral-mode"}`}>{mode}</span>{skills.length ? skills.map(s => <span key={s.id} className="font-medium">{s.id}</span>) : <span className="text-muted text-sm">{phase === "done" ? "未加载 Skill" : busy ? "根据任务选择中" : "暂无已加载技能"}</span>}</div><p className="text-xs text-muted mt-3">{skills.length ? `SKILL.md 与 ${resourceCount} 项资源已进入本轮上下文` : phase === "done" ? (loadingFailed ? "技能加载失败，本次回答使用通用能力" : "本次回答使用模型通用能力，未加载技能正文或资源") : "仅获取摘要不会被标记为已加载"}</p></div>
          <span className="load-source">{skills.length ? <><Check size={14} />本轮加载</> : busy ? <><LoaderCircle className="animate-spin" size={14} />处理中</> : "按需加载"}</span>
        </section>

        <div className="result-grid">
          <section className="panel result-panel">
            <div className="flex items-center justify-between mb-5"><h2 className="text-lg font-semibold">{skills.some(s => /review/.test(s.id)) ? "审查结果" : "任务结果"}</h2><span className="text-xs text-muted">{status}</span></div>
            {task && <details className="task-preview mb-5"><summary className="flex justify-between items-center gap-3"><span className="truncate"><span className="font-medium mr-3">当前任务</span>{task.split("\n")[0]}</span><ChevronDown size={15} className="shrink-0" /></summary><pre>{task}</pre></details>}
            {answer ? <div ref={resultRef} className="markdown"><Markdown remarkPlugins={[remarkGfm]}>{answer}</Markdown></div> : <div className="empty-state"><div className="empty-icon">{busy ? <LoaderCircle size={27} className="animate-spin" /> : <Code2 size={27} />}</div><h3 className="font-medium text-base mt-5">{busy ? "正在完成你的任务" : phase === "error" ? "本次任务未完成" : "把问题交给 Agent"}</h3><p className="text-sm text-muted mt-2 max-w-sm leading-7">{busy ? "加载过程会实时展示在右侧，完成后将在这里呈现结果。" : "从左侧选择示例，或在下方粘贴代码和需求。没有合适技能时，Agent 会使用通用能力回答。"}</p>{!busy && <button onClick={() => { setInput("用一个简单例子解释 JavaScript 闭包。"); inputRef.current?.focus(); }} className="text-sm text-emerald-700 mt-5 flex items-center gap-1">试试通用问答<ArrowUpRight size={15} /></button>}</div>}
            {error && <div role="alert" className="error-box mt-4">{error}<span className="block mt-1 text-xs">输入已保留，可直接重试。</span></div>}
            {history.length > 2 && <details className="history mt-6"><summary>查看此前对话（{Math.max(0, history.length / 2 - (answer ? 1 : 0))} 轮）</summary>{history.slice(0, answer ? -2 : undefined).map((m, i) => <div key={i} className="mt-4"><p className="section-label mb-2">{m.role === "user" ? "你" : "Agent"}</p><div className="markdown text-sm"><Markdown remarkPlugins={[remarkGfm]}>{m.content}</Markdown></div></div>)}</details>}
          </section>

          <aside className="panel process-panel" aria-label="加载过程">
            <div className="flex items-center justify-between mb-6"><h2 className="text-lg font-semibold">加载过程</h2>{phase !== "idle" && <span className={`process-status ${phase === "error" ? "failed" : ""}`}>{phase === "done" ? "已完成" : phase === "error" ? "未完成" : "进行中"}</span>}</div>
            <div ref={traceRef}>
              {!calls.length ? <p className="text-sm text-muted leading-7 py-5">{busy ? "等待模型发起工具调用…" : "提交任务后，显示真实的技能加载步骤。"}</p> : visibleCalls.map(call => <div className="trace-item" key={call.id}><span className={`trace-dot ${call.result?.error ? "trace-error" : call.result ? "trace-done" : "trace-running"}`}>{!call.result ? <LoaderCircle size={13} className="animate-spin" /> : call.result.error ? <X size={13} /> : <Check size={13} />}</span><div className="min-w-0"><p className="font-medium text-sm">{call.name === "list_skills" ? "发现技能" : call.name === "load_skill" ? "加载指令" : "读取资源"}</p><p className="trace-code">{call.name}</p>{call.result?.error ? <p className="text-xs text-red-600 mt-1">{String(call.result.error)}</p> : call.name === "list_skills" && call.result ? <p className="text-xs text-muted mt-1">已发现 5 个内置技能</p> : call.result && <p className="text-xs text-muted mt-1 break-all">{call.name === "load_skill_resource" ? `已加载 ${resourceCount} 项资源` : String(call.result.skill_id || "")}</p>}</div></div>)}
              {phase === "done" && <div className="trace-item"><span className="trace-dot trace-done"><Check size={13} /></span><div><p className="font-medium text-sm">{skills.length ? "生成结果" : "通用能力回答"}</p><p className="trace-code">{skills.length ? "任务已完成" : discovered ? "无可用 Skill 正文 · 回答完成" : "回答完成"}</p></div></div>}
            </div>
            <div className="resources"><p className="section-label mb-3">已加载资源 · {resourceCount}</p>{!resourceCount ? <p className="text-xs text-muted">暂无资源正文</p> : skills.flatMap(s => s.resources.map(file => <div key={`${s.id}/${file}`} className="resource-file" title={`${s.id}/${file}`}><FileText size={14} /><span>{s.id}/{file}</span></div>))}</div>
            {!!calls.length && <button onClick={() => setShowDetails(!showDetails)} className="details-toggle">{showDetails ? "收起" : "展开"}完整调用记录<ChevronDown size={15} className={showDetails ? "rotate-180" : ""} /></button>}
            {showDetails && <div className="tool-details">{calls.map(c => <details key={c.id}><summary>{c.name}</summary><p>参数</p><pre>{pretty(c.args)}</pre><p>返回</p><pre>{c.result ? JSON.stringify(c.result, null, 2) : "执行中…"}</pre></details>)}</div>}
          </aside>
        </div>

        <div className="demo-picker">
          <label htmlFor="demo-task">演示任务</label>
          <select id="demo-task" disabled={busy} value={demoTasks.find(demo => demo.prompt === input)?.id || ""} onChange={e => {
            const demo = demoTasks.find(item => item.id === e.target.value);
            if (demo) { setInput(demo.prompt); inputRef.current?.focus(); }
          }}>
            <option value="">选择一个任务进行演示…</option>
            {demoTasks.map(demo => <option key={demo.id} value={demo.id}>{demo.title}</option>)}
          </select>
          <span>选择后可编辑，点击发送开始</span>
        </div>
        <form className="composer" onSubmit={e => { e.preventDefault(); void submit(); }}><label htmlFor="task-input" className="sr-only">输入任务或补充信息</label><textarea ref={inputRef} id="task-input" placeholder="粘贴代码、描述需求，或继续补充任务…" value={input} onChange={e => setInput(e.target.value)} maxLength={maxInput} rows={3} disabled={busy} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void submit(); } }} /><div className="composer-actions"><span className="text-xs text-muted">Enter 发送 · Shift + Enter 换行</span><button type="submit" disabled={busy || !input.trim()} aria-label="发送任务" className="send-button">{busy ? <LoaderCircle size={18} className="animate-spin" /> : <Send size={18} />}<span>{busy ? "处理中" : "发送"}</span></button></div></form>
        <p className="text-xs text-muted mt-3 leading-6">加载状态来自真实工具记录；每轮按需加载，问答历史仅保留在当前页面。</p>
      </main>
    </div>
  </div>;
}

function pretty(text: string) { try { return JSON.stringify(JSON.parse(text), null, 2); } catch { return text; } }
