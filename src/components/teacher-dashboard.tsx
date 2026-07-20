"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowPathIcon, ChevronDownIcon, XMarkIcon } from "@heroicons/react/24/outline";
import type { SubjectKey } from "@/domain/types";
import type { ClassInsightsView, StudentProgressView } from "@/services/progress";
import { AppShell, MetricCard, ProgressBar, SectionHeading, StatusPill, TopicHeatmap, subjectStyle } from "./ui";
import { TutorPanel } from "./tutor-panel";

type ClassOption = { id: string; name: string; studentCount: number; teacherName?: string };
type SortKey = "name" | "targetGrade" | "estimatedGrade" | "recentScore" | "intervention";

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("The class data could not be loaded.");
  return response.json() as Promise<T>;
}

function toneForIntervention(value: string): "good" | "watch" | "risk" { return value === "Priority" ? "risk" : value === "Watch" ? "watch" : "good"; }

export function TeacherDashboard() {
  const [view, setView] = useState<"overview" | "students" | "assistant">("overview");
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
      const aValue = sortKey === "intervention" ? rank[a.intervention] : a[sortKey];
      const bValue = sortKey === "intervention" ? rank[b.intervention] : b[sortKey];
      const result = typeof aValue === "string" && typeof bValue === "string" ? aValue.localeCompare(bValue) : Number(aValue) - Number(bValue);
      return ascending ? result : -result;
    });
  }, [data, sortKey, ascending]);

  const chooseSort = (key: SortKey) => { if (sortKey === key) setAscending((value) => !value); else { setSortKey(key); setAscending(true); } };
  const openStudent = (studentId: string) => fetchJson<StudentProgressView>(`/api/students/${studentId}/progress`).then(setSelected).catch((reason: Error) => setError(reason.message));
  const changeClass = (nextClassId: string) => { setData(null); setError(""); setClassId(nextClassId); };

  if (error) return <AppShell roleLabel="Science teacher" userName="Ms Priya Shah"><div className="card mx-auto max-w-lg p-8 text-center"><h1 className="text-xl font-bold">Something went wrong</h1><p className="mt-2 text-[#6c767f]">{error}</p><button onClick={() => location.reload()} className="focus-ring mt-5 rounded-lg bg-[#17324d] px-4 py-2 text-sm font-semibold text-white">Try again</button></div></AppShell>;
  if (!data) return <AppShell roleLabel="Science teacher" userName="Ms Priya Shah"><div className="grid min-h-[60vh] place-items-center"><div className="text-center"><ArrowPathIcon className="mx-auto h-7 w-7 animate-spin text-[#3f8063]"/><p className="mt-3 text-sm text-[#6e7880]">Building class insights…</p></div></div></AppShell>;

  const heatmapTopics = data.topicHeatmap.filter((topic) => subject === "all" || topic.subjectKey === subject).map((topic) => ({...topic, topicName: topic.name, score: topic.mastery, band: topic.mastery >= 70 ? "Secure" as const : topic.mastery >= 45 ? "Developing" as const : "Needs attention" as const, evidenceCount: data.students.length}));

  return <AppShell roleLabel="Science teacher" userName="Ms Priya Shah">
    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"><div><p className="eyebrow">Teacher dashboard</p><h1 className="mt-2 text-3xl font-bold tracking-[-.04em] sm:text-4xl">Year 11 science overview</h1><p className="mt-2 text-[#6c767f]">Spot patterns, check progress and decide who needs support.</p></div><div className="flex flex-wrap gap-3"><label className="text-xs font-bold uppercase tracking-wide text-[#778189]">Class<select aria-label="Select class" value={classId} onChange={(event) => changeClass(event.target.value)} className="focus-ring mt-1.5 block min-w-40 rounded-xl border border-[#d7ddda] bg-white px-3 py-2.5 text-sm font-semibold normal-case tracking-normal text-[#27333d]">{classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className="text-xs font-bold uppercase tracking-wide text-[#778189]">Subject<select aria-label="Select subject" value={subject} onChange={(event) => setSubject(event.target.value as "all" | SubjectKey)} className="focus-ring mt-1.5 block min-w-40 rounded-xl border border-[#d7ddda] bg-white px-3 py-2.5 text-sm font-semibold normal-case tracking-normal text-[#27333d]"><option value="all">All sciences</option><option value="physics">Physics</option><option value="chemistry">Chemistry</option><option value="biology">Biology</option></select></label></div></div>

    <div className="mt-7 flex flex-wrap gap-2">{[["overview", "Class overview"], ["students", "Student records"], ["assistant", "Teacher assistant"]].map(([key, label]) => <button key={key} onClick={() => setView(key as typeof view)} className={`focus-ring rounded-xl px-4 py-2 text-sm font-semibold ${view === key ? "bg-[#17324d] text-white" : "bg-white text-[#5e6a72] ring-1 ring-[#dfe4df]"}`}>{label}</button>)}</div>
    <section className={view === "overview" ? "mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" : "hidden"}><MetricCard label="Students" value={data.metrics.totalStudents} detail="in this class"/><MetricCard label="Latest class average" value={`${data.metrics.classAverage}%`} detail="across subjects"/><MetricCard label="Homework completion" value={`${data.metrics.homeworkCompletionRate}%`} detail="assigned tasks"/><MetricCard label="Below target" value={data.metrics.belowTarget} detail="need a closer look" tone="warning"/></section>

    <section className={view === "assistant" ? "mt-8" : "hidden"}><TutorPanel storageScope="teacher:t1" endpoint="/api/teacher-tutor" eyebrow="Teacher assistant" title="LearnLab class insight assistant" notice="Fictional Build Week demo only. It uses the class record to support teacher judgement; availability is quota-based." emptyCopy="Ask who needs a short check-in after recent homework, which topic to reteach, or how to group pupils for an in-class task." placeholder="For example: After the latest homework, who should I speak to first?" /></section>

    <section className="mt-9"><SectionHeading eyebrow="Subject performance" title="Class at a glance"/><div className="grid gap-4 md:grid-cols-3">{data.subjectPerformance.filter((item) => subject === "all" || item.subjectKey === subject).map((item) => <article key={item.subjectKey} className="card p-5"><div className="flex items-center justify-between"><div className="flex items-center gap-2.5"><span className={`h-2.5 w-2.5 rounded-full ${subjectStyle[item.subjectKey].dot}`}/><h3 className="font-semibold">{item.name}</h3></div><p className="text-2xl font-bold">{item.average}%</p></div><div className="mt-5"><ProgressBar value={item.average} tone={item.subjectKey === "physics" ? "blue" : item.subjectKey === "chemistry" ? "amber" : "green"} label={item.average >= 70 ? "Secure overall" : item.average >= 50 ? "Developing overall" : "Support needed"}/></div></article>)}</div></section>

    <div className="mt-9 grid gap-8 xl:grid-cols-[1.65fr_1fr]"><section><SectionHeading eyebrow="Student progress" title={`${data.class.name} roster`} aside={<p className="text-xs text-[#7a848c]">Select a pupil for detail</p>}/><div className="card overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[800px] text-left text-sm"><thead className="border-b border-[#e5e9e6] bg-[#fafbfa] text-xs text-[#717c84]"><tr>{[["name","Student"],["targetGrade","Target"],["estimatedGrade","Estimated"],["recentScore","Recent score"],["homeworkStatus","Homework"],["intervention","Intervention"]].map(([key,label]) => <th key={key} className="px-4 py-3 font-semibold">{key === "homeworkStatus" ? label : <button onClick={() => chooseSort(key as SortKey)} className="focus-ring flex items-center gap-1 rounded">{label}<ChevronDownIcon className={`h-3 w-3 transition ${sortKey === key && !ascending ? "rotate-180" : ""}`}/></button>}</th>)}</tr></thead><tbody>{rows.map((row) => { const chosenSubject = subject === "all" ? null : row.subjects.find((item) => item.subjectKey === subject); return <tr key={row.studentId} onClick={() => openStudent(row.studentId)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") openStudent(row.studentId); }} tabIndex={0} className="focus-ring cursor-pointer border-b border-[#edf0ed] transition last:border-0 hover:bg-[#f8faf8]"><td className="px-4 py-4 font-semibold">{row.name}</td><td className="px-4 py-4">{chosenSubject?.targetGrade ?? row.targetGrade}</td><td className="px-4 py-4"><span className={`font-bold ${(chosenSubject?.estimatedGrade ?? row.estimatedGrade) < (chosenSubject?.targetGrade ?? row.targetGrade) ? "text-[#a85143]" : "text-[#326c52]"}`}>{chosenSubject?.estimatedGrade ?? row.estimatedGrade}</span></td><td className="px-4 py-4 font-semibold">{chosenSubject?.averageScore ?? row.recentScore}%</td><td className="px-4 py-4"><StatusPill tone={row.homeworkStatus === "Up to date" ? "good" : "risk"}>{row.homeworkStatus}</StatusPill></td><td className="px-4 py-4"><StatusPill tone={toneForIntervention(row.intervention)}>{row.intervention}</StatusPill></td></tr>; })}</tbody></table></div></div></section>
    <section><SectionHeading eyebrow="Topic mastery" title={subject === "all" ? "Class strengths & gaps" : `${subject[0].toUpperCase() + subject.slice(1)} topics`}/><div className="card p-4"><TopicHeatmap topics={heatmapTopics} compact/><div className="mt-4 border-t border-[#e8ebe8] pt-4"><p className="text-xs leading-5 text-[#727c83]">Scores combine the class’s most recent topic-linked assessment evidence. Select a subject above to narrow the view.</p></div></div></section></div>

    {selected && <div className="fixed inset-0 z-50 flex justify-end bg-[#101820]/35" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><aside role="dialog" aria-modal="true" aria-label={`${selected.student.name} progress detail`} className="h-full w-full max-w-xl overflow-y-auto bg-[#f7f8f6] shadow-2xl"><div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e2e6e3] bg-white px-6 py-4"><div><p className="eyebrow">Student detail</p><h2 className="mt-1 text-xl font-bold">{selected.student.name}</h2></div><button aria-label="Close student detail" onClick={() => setSelected(null)} className="focus-ring rounded-lg p-2 text-[#68737d] hover:bg-[#f0f2f0]"><XMarkIcon className="h-5 w-5"/></button></div><div className="space-y-6 p-6"><div className="grid grid-cols-3 gap-3">{selected.subjects.map((item) => <div key={item.subjectKey} className="card p-4"><p className="text-xs font-semibold text-[#6f7980]">{item.subjectName}</p><p className="mt-2 text-2xl font-bold">{item.estimatedGrade}<span className="text-sm font-normal text-[#7a848c]"> / {item.targetGrade}</span></p><p className="mt-1 text-xs text-[#7a848c]">estimated / target</p></div>)}</div><div className="card p-5"><SectionHeading title="Topic evidence"/><TopicHeatmap topics={selected.subjects.flatMap((item) => item.topics)}/></div><div className="card p-5"><SectionHeading title="Recommended intervention"/><div className="space-y-3">{selected.recommended.map((item) => <div key={item.topicId} className="rounded-xl bg-[#f3f5f2] p-3"><div className="flex items-center justify-between"><p className="text-sm font-bold">{item.topicName}</p><StatusPill tone={item.score < 45 ? "risk" : "watch"}>{item.score}%</StatusPill></div><p className="mt-1.5 text-xs leading-5 text-[#6d777e]">{item.reason}</p></div>)}</div><a href={`/student?student=${selected.student.id}`} className="focus-ring mt-5 block rounded-xl border border-[#d8ddda] bg-white px-4 py-3 text-center text-sm font-semibold text-[#17324d]">Open in student dashboard</a></div></div></aside></div>}
  </AppShell>;
}
