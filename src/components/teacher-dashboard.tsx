"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowPathIcon, ChevronDownIcon, XMarkIcon } from "@heroicons/react/24/outline";
import type { SubjectKey } from "@/domain/types";
import type { ClassInsightsView, StudentProgressView } from "@/services/progress";
import { AppShell, MetricCard, ProgressBar, SectionHeading, StatusPill, TopicHeatmap, subjectStyle } from "./ui";
import { TutorPanel } from "./tutor-panel";

type ClassOption = { id: string; name: string; studentCount: number };
type SortKey = "name" | "targetGrade" | "estimatedGrade" | "recentScore" | "intervention";
type TeacherView = "overview" | "students" | "assistant";

async function fetchJson<T>(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("The class data could not be loaded.");
  return response.json() as Promise<T>;
}

function interventionTone(value: string): "good" | "watch" | "risk" {
  return value === "Priority" ? "risk" : value === "Watch" ? "watch" : "good";
}

export function TeacherDashboard() {
  const [view, setView] = useState<TeacherView>("overview");
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [classId, setClassId] = useState("c1");
  const [subject, setSubject] = useState<"all" | SubjectKey>("all");
  const [data, setData] = useState<ClassInsightsView | null>(null);
  const [selected, setSelected] = useState<StudentProgressView | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("intervention");
  const [ascending, setAscending] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => { fetchJson<ClassOption[]>("/api/classes").then(setClasses).catch((reason: Error) => setError(reason.message)); }, []);
  useEffect(() => { fetchJson<ClassInsightsView>(`/api/classes/${classId}/insights`).then(setData).catch((reason: Error) => setError(reason.message)); }, [classId]);

  const rows = useMemo(() => {
    if (!data) return [];
    const rank = { Priority: 0, Watch: 1, "On track": 2 };
    return [...data.students].sort((a, b) => {
      const left = sortKey === "intervention" ? rank[a.intervention] : a[sortKey];
      const right = sortKey === "intervention" ? rank[b.intervention] : b[sortKey];
      const comparison = typeof left === "string" && typeof right === "string" ? left.localeCompare(right) : Number(left) - Number(right);
      return ascending ? comparison : -comparison;
    });
  }, [data, sortKey, ascending]);

  const chooseSort = (key: SortKey) => { if (key === sortKey) setAscending((value) => !value); else { setSortKey(key); setAscending(true); } };
  const openStudent = (studentId: string) => fetchJson<StudentProgressView>(`/api/students/${studentId}/progress`).then(setSelected).catch((reason: Error) => setError(reason.message));

  if (error) return <AppShell roleLabel="Science teacher" userName="Ms Priya Shah"><div className="card mx-auto max-w-lg p-8 text-center"><h1 className="text-xl font-bold">Something went wrong</h1><p className="mt-2 text-[#6c767f]">{error}</p></div></AppShell>;
  if (!data) return <AppShell roleLabel="Science teacher" userName="Ms Priya Shah"><div className="grid min-h-[60vh] place-items-center"><ArrowPathIcon className="h-7 w-7 animate-spin text-[#3f8063]"/></div></AppShell>;

  const heatmapTopics = data.topicHeatmap.filter((topic) => subject === "all" || topic.subjectKey === subject).map((topic) => ({ ...topic, topicName: topic.name, score: topic.mastery, band: topic.mastery >= 70 ? "Secure" as const : topic.mastery >= 45 ? "Developing" as const : "Needs attention" as const, evidenceCount: data.students.length }));
  const tabs: Array<{ id: TeacherView; label: string }> = [{ id: "overview", label: "Class overview" }, { id: "students", label: "Student records" }, { id: "assistant", label: "Teacher assistant" }];

  return <AppShell roleLabel="Science teacher" userName="Ms Priya Shah">
    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"><div><p className="eyebrow">Teacher dashboard</p><h1 className="mt-2 text-3xl font-bold tracking-[-.04em] sm:text-4xl">Year 11 science</h1><p className="mt-2 text-[#6c767f]">One focused view at a time.</p></div><div className="flex gap-3"><select aria-label="Select class" value={classId} onChange={(event) => setClassId(event.target.value)} className="focus-ring rounded-xl border border-[#d7ddda] bg-white px-3 py-2.5 text-sm font-semibold">{classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><select aria-label="Select subject" value={subject} onChange={(event) => setSubject(event.target.value as "all" | SubjectKey)} className="focus-ring rounded-xl border border-[#d7ddda] bg-white px-3 py-2.5 text-sm font-semibold"><option value="all">All sciences</option><option value="physics">Physics</option><option value="chemistry">Chemistry</option><option value="biology">Biology</option></select></div></div>
    <nav className="mt-7 flex flex-wrap gap-2" aria-label="Teacher dashboard sections">{tabs.map((tab) => <button key={tab.id} onClick={() => setView(tab.id)} className={`focus-ring rounded-xl px-4 py-2 text-sm font-semibold ${view === tab.id ? "bg-[#17324d] text-white" : "bg-white text-[#5e6a72] ring-1 ring-[#dfe4df]"}`}>{tab.label}</button>)}</nav>
    {view === "overview" && <><section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><MetricCard label="Students" value={data.metrics.totalStudents} detail="in this class"/><MetricCard label="Latest class average" value={`${data.metrics.classAverage}%`} detail="across subjects"/><MetricCard label="Homework completion" value={`${data.metrics.homeworkCompletionRate}%`} detail="assigned tasks"/><MetricCard label="Below target" value={data.metrics.belowTarget} detail="need a closer look" tone="warning"/></section><section className="mt-9"><SectionHeading eyebrow="Subject performance" title="Class at a glance"/><div className="grid gap-4 md:grid-cols-3">{data.subjectPerformance.filter((item) => subject === "all" || item.subjectKey === subject).map((item) => <article key={item.subjectKey} className="card p-5"><div className="flex items-center justify-between"><div className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${subjectStyle[item.subjectKey].dot}`}/><h3 className="font-semibold">{item.name}</h3></div><p className="text-2xl font-bold">{item.average}%</p></div><div className="mt-5"><ProgressBar value={item.average} tone={item.subjectKey === "physics" ? "blue" : item.subjectKey === "chemistry" ? "amber" : "green"}/></div></article>)}</div></section></>}
    {view === "students" && <div className="mt-9 grid gap-8 xl:grid-cols-[1.65fr_1fr]"><section><SectionHeading eyebrow="Student progress" title={`${data.class.name} roster`}/><div className="card overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b bg-[#fafbfa] text-xs text-[#717c84]"><tr>{[["name", "Student"], ["targetGrade", "Target"], ["estimatedGrade", "Estimated"], ["recentScore", "Recent score"], ["intervention", "Support"]].map(([key, label]) => <th key={key} className="px-4 py-3"><button onClick={() => chooseSort(key as SortKey)} className="flex items-center gap-1 font-semibold">{label}<ChevronDownIcon className="h-3 w-3"/></button></th>)}</tr></thead><tbody>{rows.map((row) => <tr key={row.studentId} onClick={() => openStudent(row.studentId)} className="cursor-pointer border-b hover:bg-[#f8faf8]"><td className="px-4 py-4 font-semibold">{row.name}</td><td className="px-4 py-4">{row.targetGrade}</td><td className="px-4 py-4">{row.estimatedGrade}</td><td className="px-4 py-4">{row.recentScore}%</td><td className="px-4 py-4"><StatusPill tone={interventionTone(row.intervention)}>{row.intervention}</StatusPill></td></tr>)}</tbody></table></div></section><section><SectionHeading eyebrow="Topic mastery" title="Strengths and gaps"/><div className="card p-4"><TopicHeatmap topics={heatmapTopics} compact/></div></section></div>}
    {view === "assistant" && <section className="mt-8"><TutorPanel storageScope="teacher:t1" endpoint="/api/teacher-tutor" eyebrow="Teacher assistant" title="LearnLab class insight assistant" notice="Fictional Build Week demo only. It uses the class record to support teacher judgement; availability is quota-based." emptyCopy="Ask who needs a short check-in after recent homework, which topic to reteach, or how to group pupils for an in-class task." placeholder="For example: After the latest homework, who should I speak to first?" /></section>}
    {selected && <div className="fixed inset-0 z-50 flex justify-end bg-[#101820]/35" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><aside className="h-full w-full max-w-xl overflow-y-auto bg-[#f7f8f6] p-6 shadow-2xl"><button onClick={() => setSelected(null)} className="float-right p-2"><XMarkIcon className="h-5 w-5"/></button><p className="eyebrow">Student detail</p><h2 className="mt-1 text-2xl font-bold">{selected.student.name}</h2><div className="mt-6 grid grid-cols-3 gap-3">{selected.subjects.map((item) => <div key={item.subjectKey} className="card p-3"><p className="text-xs">{item.subjectName}</p><p className="mt-1 text-xl font-bold">{item.estimatedGrade} / {item.targetGrade}</p></div>)}</div><div className="mt-6"><TopicHeatmap topics={selected.subjects.flatMap((item) => item.topics)}/></div></aside></div>}
  </AppShell>;
}
