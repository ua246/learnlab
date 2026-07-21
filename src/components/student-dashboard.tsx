"use client";

import { useEffect, useState } from "react";
import { ArrowPathIcon, CalendarDaysIcon } from "@heroicons/react/24/outline";
import type { StudentProgressView } from "@/services/progress";
import { AppShell, SectionHeading, StatusPill, SubjectProgressCard, TopicHeatmap, subjectStyle } from "./ui";
import { TutorPanel } from "./tutor-panel";
import { LearningArchive } from "./learning-archive";

type DemoSession = { authenticated: true; role: "student" | "teacher"; studentId?: string };

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("We could not load this dashboard. Please try again.");
  return response.json() as Promise<T>;
}

export function StudentDashboard() {
  const [data, setData] = useState<StudentProgressView | null>(null);

  useEffect(() => {
    fetchJson<DemoSession>("/api/demo-session")
      .then((session) => {
        if (session.role !== "student" || !session.studentId) { window.location.assign("/"); return; }
        return fetchJson<StudentProgressView>(`/api/students/${session.studentId}/progress`).then(setData);
      })
      .catch(() => window.location.assign("/"));
  }, []);

  if (!data) return <AppShell roleLabel="Student view" userName="Loading"><div className="grid min-h-[60vh] place-items-center"><div className="text-center"><ArrowPathIcon className="mx-auto h-7 w-7 animate-spin text-[#3f8063]"/><p className="mt-3 text-sm text-[#6e7880]">Loading your progress…</p></div></div></AppShell>;

  const allTopics = data.subjects.flatMap((subject) => subject.topics);
  return <AppShell roleLabel="Student view" userName={data.student.name}>
    <div><p className="eyebrow">My science progress</p><h1 className="mt-2 text-3xl font-bold tracking-[-.04em] sm:text-4xl">Good afternoon, {data.student.name.split(" ")[0]}.</h1><p className="mt-2 text-[#6c767f]">Year {data.student.yearGroup} · {data.student.className} · Based on your latest assessment evidence</p></div>

    <section className="mt-8 grid gap-4 lg:grid-cols-[1fr_2fr]"><div className="card p-6"><p className="text-sm text-[#707a82]">Overall topic mastery</p><p className="mt-2 text-4xl font-bold">{data.overallProgress}%</p><p className="mt-3 text-sm leading-5 text-[#6e7880]">Your clearest next opportunity is {data.recommended[0]?.topicName}.</p></div><div className="grid gap-4 sm:grid-cols-3">{data.subjects.map((subject) => <SubjectProgressCard key={subject.subjectKey} subject={subject}/>)}</div></section>

    <section className="mt-8"><SectionHeading eyebrow="Paper readiness" title="Paper 1 and Paper 2"/><div className="grid gap-4 md:grid-cols-3">{data.subjects.map((subject) => <article key={subject.subjectKey} className="card p-5"><div className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${subjectStyle[subject.subjectKey].dot}`}/><h3 className="font-bold">{subject.subjectName}</h3></div><div className="mt-4 grid grid-cols-2 gap-3">{subject.papers.map((paper) => <div key={paper.paper} className="rounded-xl bg-[#f5f7f5] p-3"><p className="text-xs font-semibold text-[#657078]">Paper {paper.paper}</p><p className="mt-1 text-xl font-bold">{paper.mastery}%</p><p className="mt-1 text-xs text-[#7a848c]">{paper.topics.length} topics</p></div>)}</div></article>)}</div></section>

    <section className="mt-8"><TutorPanel storageScope={`student:${data.student.id}`} endpoint="/api/tutor" eyebrow="Personal tutor" title="LearnLab Science Tutor" notice="Fictional Build Week demo only. Messages are processed by Groq; availability is quota-based. Do not enter real pupil or school data." emptyCopy="Ask about an upcoming assessment, a topic you find difficult, or how to use your recorded revision priorities. Your tutor will use your LearnLab record on the server." placeholder="For example: I have a Physics Paper 1 test next week…" /></section>
    <section className="mt-8"><SectionHeading eyebrow="Exam preparation" title="Upcoming exams"/><div className="grid gap-4 lg:grid-cols-2">{data.upcomingExams.map((exam) => <article key={exam.id} className="card p-5"><h3 className="font-bold">{exam.title}</h3><p className="mt-1 text-sm text-[#657078]">{new Date(exam.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · {exam.examBoard} {exam.specificationCode} · {exam.subjectKey} Paper {exam.paper}</p>{exam.specificationPoints.length ? <div className="mt-4 space-y-3">{exam.specificationPoints.map((point) => <div key={point.id} className="rounded-xl bg-[#f5f7f5] p-3"><p className="font-semibold">{point.topic}</p><p className="mt-1 text-sm text-[#657078]">{point.statement}</p><p className="mt-2 text-xs text-[#657078]">Confidence: {point.confidence === undefined ? "not recorded" : `${point.confidence}/5`} · Evidence: {point.mastery ? `${point.mastery.score}% from ${point.mastery.evidenceCount} item${point.mastery.evidenceCount === 1 ? "" : "s"}` : "no evidence"}</p><StatusPill tone={point.priority.label === "secure" ? "good" : point.priority.label === "priority practice" ? "risk" : "watch"}>{point.priority.label}</StatusPill></div>)}</div> : <p className="mt-4 text-sm text-[#657078]">Your teacher has not linked specification points to this exam yet.</p>}{exam.teacherUpdates.length > 0 && <div className="mt-4 rounded-xl border border-[#dce6df] bg-[#f6faf7] p-3 text-sm"><p className="font-semibold">Teacher update</p>{exam.teacherUpdates.map((update) => <p key={update.id} className="mt-1 text-[#52635a]">{update.message}</p>)}</div>}</article>)}</div></section>
    <LearningArchive history={data.learningHistory} allowSave />

    <div className="mt-9 grid gap-8 xl:grid-cols-[1.6fr_1fr]"><div className="space-y-8"><section><SectionHeading eyebrow="Topic mastery" title="Where you stand"/><div className="card p-5"><TopicHeatmap topics={allTopics}/></div></section><section><SectionHeading eyebrow="Recent evidence" title="Assessment history"/><div className="card overflow-hidden"><div className="max-h-[540px] overflow-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="sticky top-0 border-b border-[#e7eae7] bg-[#fafbfa] text-xs uppercase tracking-wide text-[#7a848c]"><tr><th className="px-5 py-3">Assessment</th><th className="px-5 py-3">Subject</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Score</th></tr></thead><tbody>{data.recentAssessments.map((item) => <tr key={item.id} className="border-b border-[#edf0ed] last:border-0"><td className="px-5 py-3 font-semibold">{item.title}</td><td className="px-5 py-3 capitalize text-[#657078]">{item.subjectKey}</td><td className="px-5 py-3 text-[#657078]">{new Date(item.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td><td className="px-5 py-3 font-bold">{item.score}%</td></tr>)}</tbody></table></div></div></section></div><aside className="space-y-8"><section><SectionHeading eyebrow="Recommended for you" title="Three priorities"/><div className="space-y-3">{data.recommended.map((topic, index) => <article key={topic.topicId} className="card p-5"><div className="flex items-start gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#17324d] text-xs font-bold text-white">{index + 1}</span><div><div className="flex gap-2"><h3 className="font-bold">{topic.topicName}</h3><StatusPill tone={topic.score < 45 ? "risk" : "watch"}>{topic.score}%</StatusPill></div><p className="mt-2 text-sm leading-5 text-[#6b757d]">{topic.reason}</p></div></div></article>)}</div></section><section><SectionHeading eyebrow="Coursework" title="Homework record"/><div className="card divide-y divide-[#e9ece9]">{data.homework.map((item) => <div key={item.homeworkId} className="flex gap-3 p-4"><CalendarDaysIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#5d6c65]"/><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{item.title}</p><p className="mt-1 text-xs text-[#78828a]">{item.status === "completed" ? `Submitted ${item.completedAt ?? ""}` : `Due ${item.dueDate ?? "soon"}`}</p></div><StatusPill tone={item.status === "completed" ? "good" : item.status === "overdue" ? "risk" : "neutral"}>{item.status === "completed" ? "submitted" : item.status}</StatusPill></div>)}</div></section></aside></div>
  </AppShell>;
}
