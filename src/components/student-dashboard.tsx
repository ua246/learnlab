"use client";

import { useEffect, useState } from "react";
import { ArrowPathIcon, BookOpenIcon, CalendarDaysIcon } from "@heroicons/react/24/outline";
import type { StudentProgressView } from "@/services/progress";
import { AppShell, SectionHeading, StatusPill, SubjectProgressCard, TopicHeatmap, subjectStyle } from "./ui";

type StudentOption = { id: string; name: string; yearGroup: number; class?: string };

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("We could not load this dashboard. Please try again.");
  return response.json() as Promise<T>;
}

function LoadingState() {
  return <div className="grid min-h-[60vh] place-items-center"><div className="text-center"><ArrowPathIcon className="mx-auto h-7 w-7 animate-spin text-[#3f8063]" /><p className="mt-3 text-sm text-[#6e7880]">Loading your progress…</p></div></div>;
}

export function StudentDashboard({ initialStudentId = "s1" }: { initialStudentId?: string }) {
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [studentId, setStudentId] = useState(initialStudentId);
  const [data, setData] = useState<StudentProgressView | null>(null);
  const [error, setError] = useState("");

  useEffect(() => { fetchJson<StudentOption[]>("/api/students").then(setStudents).catch((reason: Error) => setError(reason.message)); }, []);
  useEffect(() => {
    fetchJson<StudentProgressView>(`/api/students/${studentId}/progress`).then(setData).catch((reason: Error) => setError(reason.message));
  }, [studentId]);

  if (error) return <AppShell roleLabel="Student view" userName="Demo student"><div className="card mx-auto max-w-lg p-8 text-center"><h1 className="text-xl font-bold">Something went wrong</h1><p className="mt-2 text-[#6c767f]">{error}</p><button onClick={() => location.reload()} className="focus-ring mt-5 rounded-lg bg-[#17324d] px-4 py-2 text-sm font-semibold text-white">Try again</button></div></AppShell>;
  if (!data) return <AppShell roleLabel="Student view" userName="Demo student"><LoadingState /></AppShell>;
  const allTopics = data.subjects.flatMap((subject) => subject.topics);

  const changeStudent = (nextStudentId: string) => { setData(null); setError(""); setStudentId(nextStudentId); };

  return <AppShell roleLabel="Student view" userName={data.student.name}>
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">My science progress</p><h1 className="mt-2 text-3xl font-bold tracking-[-.04em] sm:text-4xl">Good afternoon, {data.student.name.split(" ")[0]}.</h1><p className="mt-2 text-[#6c767f]">Year {data.student.yearGroup} · {data.student.className} · Updated from your latest assessments</p></div><label className="text-sm font-semibold text-[#56616a]">View as student<select aria-label="Choose student" value={studentId} onChange={(event) => changeStudent(event.target.value)} className="focus-ring ml-3 rounded-xl border border-[#d8ddda] bg-white px-3 py-2.5 text-sm font-semibold">{students.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}</select></label></div>

    <section className="mt-8 grid gap-4 lg:grid-cols-[1fr_2fr]"><div className="card flex items-center gap-6 p-6"><div className="relative grid h-24 w-24 shrink-0 place-items-center rounded-full" style={{background:`conic-gradient(#3f8063 ${data.overallProgress * 3.6}deg,#e7eae7 0)`}}><div className="grid h-[76px] w-[76px] place-items-center rounded-full bg-white"><div className="text-center"><p className="text-2xl font-bold">{data.overallProgress}%</p><p className="text-[10px] font-bold uppercase text-[#7a848c]">mastery</p></div></div></div><div><p className="text-sm text-[#707a82]">Overall progress</p><h2 className="mt-1 text-xl font-bold">Building steadily</h2><p className="mt-2 text-sm leading-5 text-[#6e7880]">{data.recommended[0]?.topicName} is your clearest next opportunity.</p></div></div><div className="grid gap-4 sm:grid-cols-3">{data.subjects.map((subject) => <SubjectProgressCard key={subject.subjectKey} subject={subject} />)}</div></section>

    <div className="mt-9 grid gap-8 xl:grid-cols-[1.6fr_1fr]">
      <div className="space-y-8"><section><SectionHeading eyebrow="Topic mastery" title="Where you stand" aside={<div className="hidden items-center gap-3 text-xs text-[#79838a] sm:flex"><span className="h-2 w-2 rounded-full bg-[#4f8068]"/>Secure<span className="h-2 w-2 rounded-full bg-[#c08335]"/>Developing<span className="h-2 w-2 rounded-full bg-[#bd5b51]"/>Needs attention</div>} /><div className="card p-5"><TopicHeatmap topics={allTopics} /></div></section>
      <section><SectionHeading eyebrow="Recent evidence" title="Assessment history" /><div className="card overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="border-b border-[#e7eae7] bg-[#fafbfa] text-xs uppercase tracking-wide text-[#7a848c]"><tr><th className="px-5 py-3 font-semibold">Assessment</th><th className="px-5 py-3 font-semibold">Subject</th><th className="px-5 py-3 font-semibold">Date</th><th className="px-5 py-3 font-semibold">Score</th></tr></thead><tbody>{data.recentAssessments.map((item) => <tr key={item.id} className="border-b border-[#edf0ed] last:border-0"><td className="px-5 py-4 font-semibold">{item.title}</td><td className="px-5 py-4 capitalize text-[#657078]"><span className={`mr-2 inline-block h-2 w-2 rounded-full ${subjectStyle[item.subjectKey].dot}`} />{item.subjectKey}</td><td className="px-5 py-4 text-[#657078]">{new Date(item.date).toLocaleDateString("en-GB", {day:"numeric",month:"short"})}</td><td className="px-5 py-4"><span className="font-bold">{item.score}%</span></td></tr>)}</tbody></table></div></div></section></div>

      <aside className="space-y-8"><section><SectionHeading eyebrow="Recommended for you" title="Three priorities" /><div className="space-y-3">{data.recommended.map((topic, index) => <article key={topic.topicId} className="card p-5"><div className="flex items-start gap-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#17324d] text-xs font-bold text-white">{index + 1}</span><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{topic.topicName}</h3><StatusPill tone={topic.score < 45 ? "risk" : "watch"}>{topic.score}%</StatusPill></div><p className="mt-2 text-sm leading-5 text-[#6b757d]">{topic.reason}</p></div></div></article>)}</div></section>
      <section><SectionHeading eyebrow="Coursework" title="Upcoming homework" /><div className="card divide-y divide-[#e9ece9]">{data.homework.filter((item) => item.status !== "completed").map((item) => <div key={item.homeworkId} className="flex gap-3 p-4"><div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#eff2ef]"><CalendarDaysIcon className="h-4 w-4 text-[#5d6c65]" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.title}</p><p className="mt-1 text-xs text-[#78828a]">Due {item.dueDate ? new Date(item.dueDate).toLocaleDateString("en-GB",{day:"numeric",month:"long"}) : "soon"}</p></div><StatusPill tone={item.status === "overdue" ? "risk" : "neutral"}>{item.status}</StatusPill></div>)}{data.homework.filter((item) => item.status !== "completed").length === 0 && <div className="p-8 text-center"><BookOpenIcon className="mx-auto h-7 w-7 text-[#8a9490]"/><p className="mt-2 text-sm text-[#6f7980]">No upcoming homework.</p></div>}</div></section></aside>
    </div>
  </AppShell>;
}
