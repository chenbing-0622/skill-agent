import "server-only";
import { readFile, readdir, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { parse } from "yaml";
import type { ChatCompletionTool } from "openai/resources/chat/completions";
import { agentConfig } from "@/config/agent";
import { builtinSkills } from "@/config/skills";
import type { SkillSummary } from "./types";

const root = path.join(process.cwd(), "skills");
const fields = ["name", "description", "triggers", "use_when", "avoid_when"];

async function skillRoot(id: string) {
  if (!builtinSkills.some(s => s.id === id)) throw new Error("仅支持五个内置 Skill");
  const base = await realpath(root);
  const dir = await realpath(path.join(base, id));
  if (path.dirname(dir) !== base || path.basename(dir) !== id) throw new Error("Skill 路径不合法");
  return dir;
}

async function textFile(dir: string, file: string) {
  const resolved = await realpath(path.resolve(dir, file));
  const relative = path.relative(dir, resolved);
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) throw new Error("资源越界");
  const info = await stat(resolved);
  if (!info.isFile() || info.size > agentConfig.maxResourceBytes) throw new Error("文件不可用或超过加载大小限制");
  const bytes = await readFile(resolved);
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function summary(content: string, id: string): SkillSummary {
  const frontmatter = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!frontmatter) throw new Error(`Skill ${id} 缺少 frontmatter`);
  const data = parse(frontmatter[1]);
  if (!data || typeof data !== "object" || Object.keys(data).length !== fields.length || fields.some(k => !(k in data))) {
    throw new Error(`Skill ${id} 仅允许五个指定字段`);
  }
  if (data.name !== id || typeof data.description !== "string" || !data.description.trim() || data.description.length > 1024) {
    throw new Error(`Skill ${id} 的摘要不合法`);
  }
  for (const key of ["triggers", "use_when", "avoid_when"]) {
    if (!Array.isArray(data[key]) || !data[key].length || data[key].some((v: unknown) => typeof v !== "string" || !v.trim())) {
      throw new Error(`Skill ${id} 的 ${key} 必须是非空字符串数组`);
    }
  }
  return data as SkillSummary;
}

async function resourceList(dir: string, relative = ""): Promise<string[]> {
  const result: string[] = [];
  for (const entry of await readdir(path.join(dir, relative), { withFileTypes: true })) {
    const file = path.posix.join(relative, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) result.push(...await resourceList(dir, file));
    else if (entry.isFile() && file !== "SKILL.md" && agentConfig.resourceExtensions.includes(path.extname(file))) result.push(file);
  }
  return result.sort();
}

export async function executeTool(name: string, args: unknown, loaded: Map<string, string[]>) {
  if (!args || typeof args !== "object" || Array.isArray(args)) throw new Error("工具参数必须是对象");
  const input = args as Record<string, unknown>;
  if (name === "list_skills" && !Object.keys(input).length) {
    const skills = await Promise.all(builtinSkills.map(async s => summary(await textFile(await skillRoot(s.id), "SKILL.md"), s.id)));
    return { skills };
  }
  if (typeof input.skill_id !== "string") throw new Error("缺少 skill_id");
  const dir = await skillRoot(input.skill_id);
  if (name === "load_skill" && Object.keys(input).length === 1) {
    const content = await textFile(dir, "SKILL.md");
    summary(content, input.skill_id);
    const resources = await resourceList(dir);
    if (!loaded.has(input.skill_id)) loaded.set(input.skill_id, []);
    return { skill_id: input.skill_id, content, resources };
  }
  if (name === "load_skill_resource" && Object.keys(input).length === 2 && typeof input.resource_path === "string") {
    if (!loaded.has(input.skill_id)) throw new Error("请先加载该 Skill 指令");
    if (!(await resourceList(dir)).includes(input.resource_path)) throw new Error("资源不在 Skill 清单中");
    const content = await textFile(dir, input.resource_path);
    const resources = loaded.get(input.skill_id)!;
    if (!resources.includes(input.resource_path)) resources.push(input.resource_path);
    return { skill_id: input.skill_id, resource_path: input.resource_path, content };
  }
  throw new Error("未知工具或参数不合法");
}

export const tools: ChatCompletionTool[] = [
  { type: "function", function: { name: "list_skills", description: "发现全部五个内置 Skill 的名称、描述、触发线索和适用/不适用条件，不加载正文。", parameters: { type: "object", properties: {}, additionalProperties: false } } },
  { type: "function", function: { name: "load_skill", description: "读取指定 Skill 的完整 SKILL.md 及资源清单，不展开资源正文。", parameters: { type: "object", properties: { skill_id: { type: "string" } }, required: ["skill_id"], additionalProperties: false } } },
  { type: "function", function: { name: "load_skill_resource", description: "读取已加载 Skill 清单中的一个 UTF-8 文本资源，不执行脚本。", parameters: { type: "object", properties: { skill_id: { type: "string" }, resource_path: { type: "string" } }, required: ["skill_id", "resource_path"], additionalProperties: false } } },
];
