"use client";

import { FormEvent, useState } from "react";
import { aqaSeparateSciencePoints } from "@/data/curriculum";
import type { SubjectKey } from "@/domain/types";

export function TeacherExamForm({ allowedSubjects, classId, onSaved }: { allowedSubjects: SubjectKey[]; classId: string; onSaved: () => void }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [subject, setSubject] = useState<SubjectKey>(allowedSubjects[0]);
  const [paper, setPaper] = useState<1 | 2>(1);
  const code = subject === "biology" ? "8461" : subject === "chemistry" ? "8462" : "8463";
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage(""); const form = new FormData(event.currentTarget);
    const response = await fetch("/api/teacher/upcoming-exams", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ title: form.get("title"), date: form.get("date"), classId, subjectKey: subject, specificationCode: code, paper, assessmentType: form.get("assessmentType"), teacherInstructions: form.get("teacherInstructions"), specificationPointIds: form.getAll("specificationPointIds") }) });
    const body = await response.json().catch(() => null) as { error?: string } | null;
    if (!response.ok) { setError(body?.error ?? "Could not save the exam."); return; }
    event.currentTarget.reset(); setMessage("Exam saved. Students will see only the linked preparation information."); onSaved();
  }
  const points = aqaSeparateSciencePoints.filter((point) => point.subjectKey === subject && point.paper === paper);
  return <form onSubmit={submit} className="card mt-6 grid gap-3 p-5"><h2 className="font-bold">Add an upcoming exam</h2><p className="text-sm text-[#657078]">Link only the exact AQA points being assessed. Validation prevents a mismatched subject or paper from being saved.</p><div className="grid gap-3 md:grid-cols-3"><input required name="title" placeholder="Assessment title" className="rounded-xl border p-2 text-sm"/><input required name="date" type="date" className="rounded-xl border p-2 text-sm"/><select value={subject} onChange={(event) => setSubject(event.target.value as SubjectKey)} className="rounded-xl border p-2 text-sm">{allowedSubjects.map((key) => <option key={key} value={key}>{key[0].toUpperCase() + key.slice(1)}</option>)}</select><select value={paper} onChange={(event) => setPaper(Number(event.target.value) as 1 | 2)} className="rounded-xl border p-2 text-sm"><option value="1">Paper 1</option><option value="2">Paper 2</option></select><select name="assessmentType" className="rounded-xl border p-2 text-sm"><option value="end-of-topic test">End-of-topic test</option><option value="mock">Mock</option><option value="homework test">Homework test</option><option value="required practical">Required practical</option><option value="other">Other</option></select></div><textarea name="teacherInstructions" maxLength={500} placeholder="Optional student-facing preparation advice" className="rounded-xl border p-2 text-sm"/><fieldset><legend className="text-sm font-semibold">Specification points for AQA {code}, Paper {paper}</legend><div className="mt-2 grid gap-2 md:grid-cols-2">{points.map((point) => <label key={point.id} className="flex gap-2 rounded-lg bg-[#f5f7f5] p-2 text-xs"><input type="checkbox" name="specificationPointIds" value={point.id}/><span>{point.topic}: {point.statement}</span></label>)}</div></fieldset><button className="w-fit rounded-xl bg-[#1f7a5a] px-4 py-2 text-sm font-semibold text-white">Save exam</button>{message && <p className="text-sm text-[#1f7a5a]">{message}</p>}{error && <p className="text-sm text-[#a85143]">{error}</p>}</form>;
}
