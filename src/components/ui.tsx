"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { SubjectProgress, TopicMastery } from "@/domain/types";
import { ThemeToggle } from "./theme-toggle";

const subjectStyle = {
  physics: { dot: "bg-[#3d6da1]", wash: "bg-[#eef4fb]", text: "text-[#315d8e]" },
  chemistry: { dot: "bg-[#967141]", wash: "bg-[#faf4eb]", text: "text-[#7d5b31]" },
  biology: { dot: "bg-[#4f8068]", wash: "bg-[#edf6f1]", text: "text-[#3e6e57]" },
};

export function AppShell({ children, roleLabel, userName }: { children: ReactNode; roleLabel: string; userName: string }) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen">
      <header className="border-b border-[#e3e7e4] bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-3.5 lg:px-10">
          <Link href="/" className="focus-ring flex items-center gap-2 rounded-lg font-bold tracking-[-.03em] text-[#17324d]">
            <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-[#17324d] text-sm text-white">L</span>LearnLab
          </Link>
          <nav aria-label="Primary navigation" className="flex items-center gap-1 rounded-xl bg-[#f2f4f1] p-1 text-sm font-semibold">
            {[{ href: "/student", label: "Student" }, { href: "/parent", label: "Parent" }, { href: "/teacher", label: "Teacher" }].map((item) => (
              <Link key={item.href} href={item.href} className={`focus-ring rounded-lg px-3 py-2 transition ${pathname === item.href ? "bg-white text-[#17324d] shadow-sm" : "text-[#6b747c] hover:text-[#17324d]"}`}>{item.label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-3"><ThemeToggle/><div className="hidden text-right sm:block"><p className="text-sm font-semibold">{userName}</p><p className="text-xs text-[#78828a]">{roleLabel}</p></div></div>
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] px-5 py-7 lg:px-10 lg:py-9">{children}</main>
    </div>
  );
}

export function MetricCard({ label, value, detail, tone = "default" }: { label: string; value: string | number; detail: string; tone?: "default" | "warning" }) {
  return <div className="card p-5"><p className="text-sm font-medium text-[#6c767f]">{label}</p><div className="mt-2 flex items-end justify-between gap-2"><p className={`text-3xl font-bold tracking-[-.04em] ${tone === "warning" ? "text-[#a6533f]" : "text-[#17212b]"}`}>{value}</p><p className="pb-1 text-right text-xs text-[#8a9298]">{detail}</p></div></div>;
}

export function ProgressBar({ value, tone = "green", label }: { value: number; tone?: "green" | "blue" | "amber"; label?: string }) {
  const colour = tone === "blue" ? "bg-[#4b78a8]" : tone === "amber" ? "bg-[#bd7c2c]" : "bg-[#3f8063]";
  return <div><div className="h-2 overflow-hidden rounded-full bg-[#e9ece9]"><div className={`h-full rounded-full ${colour}`} style={{ width: `${Math.max(0, Math.min(value, 100))}%` }} /></div>{label && <p className="mt-1.5 text-xs text-[#78828a]">{label}</p>}</div>;
}

export function SubjectProgressCard({ subject }: { subject: SubjectProgress }) {
  const style = subjectStyle[subject.subjectKey];
  return <article className="card p-5"><div className="flex items-center justify-between"><div className="flex items-center gap-2.5"><span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} /><h3 className="font-semibold">{subject.subjectName}</h3></div><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${style.wash} ${style.text}`}>{subject.mastery}% mastery</span></div><div className="mt-6 grid grid-cols-2 gap-4"><div><p className="text-xs text-[#7c858c]">Estimated</p><p className="mt-1 text-2xl font-bold">Grade {subject.estimatedGrade}</p></div><div><p className="text-xs text-[#7c858c]">Target</p><p className="mt-1 text-2xl font-bold text-[#68737d]">Grade {subject.targetGrade}</p></div></div><div className="mt-5"><ProgressBar value={subject.mastery} tone={subject.subjectKey === "physics" ? "blue" : subject.subjectKey === "chemistry" ? "amber" : "green"} label={`${subject.averageScore}% assessment average`} /></div></article>;
}

export function TopicHeatmap({ topics, compact = false }: { topics: TopicMastery[]; compact?: boolean }) {
  return <div className={`grid gap-2 ${compact ? "grid-cols-2 xl:grid-cols-4" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"}`}>{topics.map((topic) => {
    const palette = topic.score >= 70 ? "border-[#bed8cb] bg-[#e8f3ed] text-[#2e684f]" : topic.score >= 45 ? "border-[#ead7b8] bg-[#fbf2e4] text-[#8a6028]" : "border-[#ebc7c2] bg-[#faecea] text-[#99483f]";
    return <div key={topic.topicId} title={`${topic.band} · ${topic.evidenceCount} evidence point${topic.evidenceCount === 1 ? "" : "s"}`} className={`rounded-xl border p-3 ${palette}`}><div className="flex items-start justify-between gap-2"><p className="text-xs font-semibold leading-tight">{topic.topicName}</p><span className="text-sm font-bold">{topic.score}</span></div><p className="mt-2 text-[10px] font-bold uppercase tracking-wide opacity-75">{topic.band}</p></div>;
  })}</div>;
}

export function StatusPill({ children, tone }: { children: ReactNode; tone: "good" | "watch" | "risk" | "neutral" }) {
  const styles = { good: "bg-[#e8f3ed] text-[#2d684e]", watch: "bg-[#fbf1e2] text-[#8a5d25]", risk: "bg-[#faeae8] text-[#9a453e]", neutral: "bg-[#eef0ee] text-[#68737d]" };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[tone]}`}>{children}</span>;
}

export function SectionHeading({ eyebrow, title, aside }: { eyebrow?: string; title: string; aside?: ReactNode }) {
  return <div className="mb-4 flex items-end justify-between gap-4"><div>{eyebrow && <p className="eyebrow mb-1.5">{eyebrow}</p>}<h2 className="text-xl font-bold tracking-[-.025em]">{title}</h2></div>{aside}</div>;
}

export { subjectStyle };
