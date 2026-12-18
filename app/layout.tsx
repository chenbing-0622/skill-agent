import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Skill Agent · 动态技能工作台", description: "三个工具，五个内置 Skill，按需加载。" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
