"use client";

import { useEffect, useState } from "react";
import type { StudentProgressView } from "@/services/progress";
import { AppShell, MetricCard, SectionHeading, SubjectProgressCard } from "./ui";
import { TutorPanel } from "./tutor-panel";
import { LearningArchive } from "./learning-archive";

type ParentOverview = StudentProgressView & { parentSummary: string };

export function ParentDashboard() {
  const [data, setData] = useState<ParentOverview | null>(null);
  useEffect(() => { fetch("/api/parent/overview").then((response) => response.ok ? response.json() : Promise.reject()).then(setData).catch(() => location.assign("/")); }, []);
  if (!data) return <AppShell roleLabel="Parent view" userName="Loading"><p>Loading your child&apos;s overview…</p></AppShell>;
  return <AppShell roleLabel="Parent view" userName="Parent"><div><p className="eyebrow">Family overview</p><h1 className="mt-2 text-3xl font-bold">{data.student.name}&apos;s science progress</h1><p className="mt-2 text-[#657078]">A factual, fictional demonstration overview. {data.parentSummary}</p></div>
    <section className="mt-8 grid gap-4 md:grid-cols-3">{data.subjects.map((subject) => <SubjectProgressCard key={subject.subjectKey} subject={subject}/>)}</section>
    <section className="mt-8"><SectionHeading eyebrow="Coming up" title="Known upcoming assessments"/><div className="grid gap-4 md:grid-cols-3">{data.upcomingExams.map((exam) => <article key={exam.id} className="card p-5"><p className="text-sm font-bold">{exam.title}</p><p className="mt-2 text-2xl font-bold">{new Date(exam.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</p><p className="mt-2 text-sm text-[#657078]">{exam.examBoard} {exam.specificationCode} · {exam.subjectKey} Paper {exam.paper}</p><p className="mt-2 text-sm text-[#657078]">{exam.specificationPoints.length ? `Focus: ${exam.specificationPoints.map((point) => point.topic).join(", ")}` : "Specification points not yet set by the teacher."}</p>{exam.teacherUpdates.map((update) => <p key={update.id} className="mt-3 rounded-lg bg-[#f4f8f4] p-2 text-sm text-[#52635a]">Teacher update: {update.message}</p>)}</article>)}</div></section>
    <section className="mt-8 grid gap-4 md:grid-cols-3"><MetricCard label="Overall mastery" value={`${data.overallProgress}%`} detail="from recent evidence"/><MetricCard label="Current priorities" value={data.recommended.length} detail="focused next steps"/><MetricCard label="Outstanding work" value={data.homework.filter((item) => item.status !== "completed").length} detail="to discuss together"/></section>
    <section className="mt-8"><SectionHeading eyebrow="Assessment archive" title="Recent assessment evidence"/><div className="card overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="border-b bg-[#fafbfa] text-xs text-[#717c84]"><tr><th className="px-4 py-3">Assessment</th><th className="px-4 py-3">Subject</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Score</th></tr></thead><tbody>{data.recentAssessments.map((item) => <tr key={item.id} className="border-b"><td className="px-4 py-3 font-semibold">{item.title}</td><td className="px-4 py-3 capitalize text-[#657078]">{item.subjectKey}</td><td className="px-4 py-3 text-[#657078]">{new Date(item.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td><td className="px-4 py-3 font-bold">{item.score}%</td></tr>)}</tbody></table></div></section>
    <section className="mt-8"><TutorPanel storageScope="parent" endpoint="/api/parent-tutor" eyebrow="Parent support" title="How can I help at home?" notice="Fictional Build Week demo only. It uses your child&apos;s record to suggest practical support; it does not expose teacher-only information." emptyCopy="Ask how to help with the next test, what is coming up, or how to make revision feel manageable at home." placeholder="For example: How can I help my daughter prepare for her next test?" /></section>
    <LearningArchive history={data.learningHistory} />
  </AppShell>;
}
