"use client";

import { FormEvent, useMemo, useState } from "react";
import { ArrowUpIcon, ChatBubbleLeftRightIcon } from "@heroicons/react/24/outline";

type Turn = { role: "user" | "assistant"; content: string };
type StoredTranscript = { summary: string; turns: Turn[] };

function storageKey(studentId: string) {
  return `learnlab:tutor:${studentId}`;
}

function compactSummary(previous: string, dropped: Turn[]) {
  const extract = dropped.map((turn) => `${turn.role === "user" ? "Student" : "Tutor"}: ${turn.content}`).join(" ").replace(/\s+/g, " ");
  return `${previous} ${extract}`.trim().slice(-1_500);
}

export function TutorPanel({ studentId }: { studentId: string }) {
  const key = useMemo(() => storageKey(studentId), [studentId]);
  const [transcript, setTranscript] = useState<StoredTranscript>(() => {
    if (typeof window === "undefined") return { summary: "", turns: [] };
    try {
      const stored = window.localStorage.getItem(storageKey(studentId));
      if (!stored) return { summary: "", turns: [] };
      const parsed: unknown = JSON.parse(stored);
      if (typeof parsed === "object" && parsed !== null && Array.isArray((parsed as StoredTranscript).turns) && typeof (parsed as StoredTranscript).summary === "string") return { turns: (parsed as StoredTranscript).turns.slice(-12), summary: (parsed as StoredTranscript).summary.slice(-1_800) };
    } catch { window.localStorage.removeItem(storageKey(studentId)); }
    return { summary: "", turns: [] };
  });
  const { turns, summary } = transcript;
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  const [error, setError] = useState<string | null>(null);

  function save(nextTurns: Turn[], nextSummary: string) {
    const nextTranscript = { turns: nextTurns, summary: nextSummary } satisfies StoredTranscript;
    setTranscript(nextTranscript);
    window.localStorage.setItem(key, JSON.stringify(nextTranscript));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const nextMessage = message.trim();
    if (!nextMessage || status === "sending") return;
    setStatus("sending"); setError(null); setMessage("");
    try {
      const response = await fetch("/api/tutor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: nextMessage, summary, history: turns.slice(-12) }) });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok || typeof payload !== "object" || payload === null || typeof (payload as { reply?: unknown }).reply !== "string") throw new Error(typeof (payload as { error?: unknown } | null)?.error === "string" ? (payload as { error: string }).error : "The tutor could not answer just now.");
      const combined = [...turns, { role: "user" as const, content: nextMessage }, { role: "assistant" as const, content: (payload as { reply: string }).reply }];
      const dropped = combined.slice(0, Math.max(0, combined.length - 12));
      const nextTurns = combined.slice(-12);
      const nextSummary = dropped.length ? compactSummary(summary, dropped) : summary;
      save(nextTurns, nextSummary);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "The tutor could not answer just now."); }
    finally { setStatus("idle"); }
  }

  return <section className="card p-5 sm:p-6" aria-labelledby="tutor-title">
    <div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#17324d] text-white"><ChatBubbleLeftRightIcon className="h-5 w-5"/></div><div><p className="eyebrow">Personal tutor</p><h2 id="tutor-title" className="mt-1 text-xl font-bold">LearnLab Science Tutor</h2><p className="mt-1 text-sm leading-5 text-[#657078]">Fictional Build Week demo only. Messages are processed by Groq; availability is quota-based. Do not enter real pupil or school data.</p></div></div>
    <div className="mt-5 max-h-[420px] space-y-3 overflow-y-auto pr-1" aria-live="polite">{turns.length ? turns.map((turn, index) => <div key={`${turn.role}-${index}`} className={`rounded-2xl px-4 py-3 text-sm leading-6 ${turn.role === "user" ? "ml-6 bg-[#17324d] text-white" : "mr-6 bg-[#f1f5f2] text-[#26323a]"}`}><span className="mb-1 block text-xs font-bold opacity-70">{turn.role === "user" ? "You" : "Tutor"}</span>{turn.content}</div>) : <p className="rounded-xl bg-[#f5f7f5] p-4 text-sm leading-6 text-[#59656d]">Ask about an upcoming assessment, a topic you find difficult, or how to use your recorded revision priorities. Your tutor will use your LearnLab record on the server.</p>}{status === "sending" && <p className="text-sm text-[#657078]">Your tutor is thinking…</p>}</div>
    {error && <p className="mt-3 rounded-xl bg-[#fff4ee] p-3 text-sm text-[#9a3d22]" role="alert">{error}</p>}
    <form className="mt-5 flex gap-2" onSubmit={submit}><label className="sr-only" htmlFor="tutor-message">Message your tutor</label><textarea id="tutor-message" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={2800} rows={2} placeholder="For example: I have a Physics Paper 1 test next week…" className="focus-ring min-h-12 flex-1 resize-y rounded-xl border border-[#dfe4df] bg-white px-3 py-2 text-sm" disabled={status === "sending"}/><button type="submit" disabled={status === "sending" || !message.trim()} className="focus-ring grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#1f7a5a] text-white disabled:cursor-not-allowed disabled:opacity-50" aria-label="Send message"><ArrowUpIcon className="h-5 w-5"/></button></form>
  </section>;
}
