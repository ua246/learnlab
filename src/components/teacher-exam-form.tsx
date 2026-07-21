"use client";

import { FormEvent, useState } from "react";
import { aqaSeparateSciencePoints, aqaSeparateScienceSubPoints } from "@/data/curriculum";
import type { SubjectKey } from "@/domain/types";

export function TeacherExamForm({ allowedSubjects, classId, onSaved }: { allowedSubjects: SubjectKey[]; classId: string; onSaved: () => void }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [subject, setSubject] = useState<SubjectKey>(allowedSubjects[0]);
  const [paper, setPaper] = useState<1 | 2>(1);
  const code = subject === "biology" ? "8461" : subject === "chemistry" ? "8462" : "8463";
  const points = aqaSeparateSciencePoints.filter((point) => point.subjectKey === subject && point.paper === paper);
  const subPoints = aqaSeparateScienceSubPoints.filter((point) => point.subjectKey === subject && point.paper === paper);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    setMessage("");
    const form = new FormData(formElement);
    const specificationPointIds = form.getAll("specificationPointIds");
    const subSpecificationPointIds = form.getAll("subSpecificationPointIds");
    if (!specificationPointIds.length && !subSpecificationPointIds.length) {
      setError("Select at least one AQA specification point or sub-point before saving the exam.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/teacher/upcoming-exams", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: form.get("title"), date: form.get("date"), classId, subjectKey: subject, specificationCode: code, paper, assessmentType: form.get("assessmentType"), teacherInstructions: form.get("teacherInstructions"), specificationPointIds, subSpecificationPointIds }),
      });
      const body = await response.json().catch(() => null) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "The exam could not be saved. Please try again.");
        return;
      }
      formElement.reset();
      setMessage("Exam saved. Students will now see its linked preparation information.");
      onSaved();
    } catch {
      setError("The exam could not be saved because the connection was interrupted. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return <form onSubmit={submit} className="card mt-6 grid gap-4 p-5" aria-describedby="exam-form-help">
    <div><h2 className="font-bold">Add an upcoming exam</h2><p id="exam-form-help" className="mt-1 text-sm text-[#657078]">Link at least one broad AQA topic or exact assessable sub-point. The server checks the selected subject and paper before saving.</p></div>
    <div className="grid gap-3 md:grid-cols-3">
      <label className="grid gap-1 text-sm font-semibold">Assessment title<input required name="title" placeholder="e.g. Biology Paper 1 topic test" className="focus-ring rounded-xl border p-2 text-sm font-normal" /></label>
      <label className="grid gap-1 text-sm font-semibold">Date<input required name="date" type="date" className="focus-ring rounded-xl border p-2 text-sm font-normal" /></label>
      <label className="grid gap-1 text-sm font-semibold">Subject<select value={subject} onChange={(event) => setSubject(event.target.value as SubjectKey)} className="focus-ring rounded-xl border p-2 text-sm font-normal">{allowedSubjects.map((key) => <option key={key} value={key}>{key[0].toUpperCase() + key.slice(1)}</option>)}</select></label>
      <label className="grid gap-1 text-sm font-semibold">Paper<select value={paper} onChange={(event) => setPaper(Number(event.target.value) as 1 | 2)} className="focus-ring rounded-xl border p-2 text-sm font-normal"><option value="1">Paper 1</option><option value="2">Paper 2</option></select></label>
      <label className="grid gap-1 text-sm font-semibold">Assessment type<select name="assessmentType" className="focus-ring rounded-xl border p-2 text-sm font-normal"><option value="end-of-topic test">End-of-topic test</option><option value="mock">Mock</option><option value="homework test">Homework test</option><option value="required practical">Required practical</option><option value="other">Other</option></select></label>
    </div>
    <label className="grid gap-1 text-sm font-semibold">Student-facing preparation advice<textarea name="teacherInstructions" maxLength={500} placeholder="Optional: explain what students should prepare before this assessment." className="focus-ring min-h-20 rounded-xl border p-2 text-sm font-normal" /></label>
    <fieldset><legend className="text-sm font-semibold">Broad specification points</legend><div className="mt-2 grid gap-2 md:grid-cols-2">{points.map((point) => <label key={point.id} className="flex gap-2 rounded-lg bg-[#f5f7f5] p-3 text-sm"><input type="checkbox" name="specificationPointIds" value={point.id} /><span><strong>{point.topic}</strong><br /><span className="text-xs text-[#657078]">{point.statement}</span></span></label>)}</div></fieldset>
    <fieldset><legend className="text-sm font-semibold">Precise sub-points</legend><div className="mt-2 grid gap-2 md:grid-cols-2">{subPoints.map((point) => <label key={point.id} className="flex gap-2 rounded-lg bg-[#f5f7f5] p-3 text-sm"><input type="checkbox" name="subSpecificationPointIds" value={point.id} /><span className="text-xs">{point.statement}</span></label>)}</div></fieldset>
    <div className="flex flex-wrap items-center gap-3"><button disabled={saving} className="focus-ring w-fit rounded-xl bg-[#1f7a5a] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving exam…" : "Save exam"}</button>{message && <p className="text-sm font-medium text-[#1f7a5a]" role="status">{message}</p>}{error && <p className="text-sm font-medium text-[#a85143]" role="alert">{error}</p>}</div>
  </form>;
}
