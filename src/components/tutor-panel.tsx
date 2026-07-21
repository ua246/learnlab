"use client";

import { FormEvent, KeyboardEvent, type ComponentProps, useMemo, useRef, useState } from "react";
import { ArrowUpIcon, ChatBubbleLeftRightIcon } from "@heroicons/react/24/outline";
import Markdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

const ReactMarkdown = (props: ComponentProps<typeof Markdown>) => <Markdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]} {...props}/>;

type Turn = { role: "user" | "assistant"; content: string };
type StoredTranscript = { summary: string; turns: Turn[] };

type TutorPanelProps = {
  storageScope: string;
  endpoint: "/api/tutor" | "/api/teacher-tutor" | "/api/parent-tutor";
  eyebrow: string;
  title: string;
  notice: string;
  emptyCopy: string;
  placeholder: string;
  initialMessage?: string;
};

function storageKey(scope: string) { return `learnlab:tutor:${scope}`; }

function compactSummary(previous: string, dropped: Turn[]) {
  const extract = dropped.map((turn) => `${turn.role === "user" ? "User" : "Assistant"}: ${turn.content}`).join(" ").replace(/\s+/g, " ");
  return `${previous} ${extract}`.trim().slice(-1_500);
}

export function TutorPanel({ storageScope, endpoint, eyebrow, title, notice, emptyCopy, placeholder, initialMessage }: TutorPanelProps) {
  const key = useMemo(() => storageKey(storageScope), [storageScope]);
  const [transcript, setTranscript] = useState<StoredTranscript>(() => {
    if (typeof window === "undefined") return { summary: "", turns: [] };
    try {
      const stored = window.localStorage.getItem(storageKey(storageScope));
      if (!stored) return { summary: "", turns: [] };
      const parsed: unknown = JSON.parse(stored);
      if (typeof parsed === "object" && parsed !== null && Array.isArray((parsed as StoredTranscript).turns) && typeof (parsed as StoredTranscript).summary === "string") return { turns: (parsed as StoredTranscript).turns.slice(-12), summary: (parsed as StoredTranscript).summary.slice(-1_800) };
    } catch { window.localStorage.removeItem(storageKey(storageScope)); }
    return { summary: "", turns: [] };
  });
  const [message, setMessage] = useState(initialMessage ?? "");
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  const [error, setError] = useState<string | null>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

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
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: nextMessage, summary: transcript.summary, history: transcript.turns.slice(-12) }) });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok || typeof payload !== "object" || payload === null || typeof (payload as { reply?: unknown }).reply !== "string") throw new Error(typeof (payload as { error?: unknown } | null)?.error === "string" ? (payload as { error: string }).error : "The assistant could not answer just now.");
      const combined = [...transcript.turns, { role: "user" as const, content: nextMessage }, { role: "assistant" as const, content: (payload as { reply: string }).reply }];
      const dropped = combined.slice(0, Math.max(0, combined.length - 12));
      save(combined.slice(-12), dropped.length ? compactSummary(transcript.summary, dropped) : transcript.summary);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "The assistant could not answer just now."); }
    finally { setStatus("idle"); }
  }

  function onComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  return <section className="card p-5 sm:p-6" aria-labelledby="tutor-title">
    <div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#17324d] text-white"><ChatBubbleLeftRightIcon className="h-5 w-5"/></div><div><p className="eyebrow">{eyebrow}</p><h2 id="tutor-title" className="mt-1 text-xl font-bold">{title}</h2><p className="mt-1 text-sm leading-5 text-[#657078]">{notice}</p></div></div>
    <div className="mt-5 max-h-[420px] space-y-3 overflow-y-auto pr-1" aria-live="polite">{transcript.turns.length ? transcript.turns.map((turn, index) => <div key={`${turn.role}-${index}`} className={`rounded-2xl px-4 py-3 text-sm leading-6 ${turn.role === "user" ? "ml-6 bg-[#17324d] text-white" : "mr-6 bg-[#f1f5f2] text-[#26323a]"}`}><span className="mb-1 block text-xs font-bold opacity-70">{turn.role === "user" ? "You" : "Assistant"}</span>{turn.role === "user" ? turn.content : <ReactMarkdown components={{ h2: ({ children }) => <h3 className="mt-3 text-base font-bold first:mt-0">{children}</h3>, h3: ({ children }) => <h4 className="mt-3 text-sm font-bold first:mt-0">{children}</h4>, p: ({ children }) => <p className="mt-2 first:mt-0">{children}</p>, ul: ({ children }) => <ul className="mt-2 list-disc space-y-1 pl-5">{children}</ul>, ol: ({ children }) => <ol className="mt-2 list-decimal space-y-2 pl-5">{children}</ol>, li: ({ children }) => <li>{children}</li>, strong: ({ children }) => <strong className="font-bold">{children}</strong> }}>{turn.content}</ReactMarkdown>}</div>) : <p className="rounded-xl bg-[#f5f7f5] p-4 text-sm leading-6 text-[#59656d]">{emptyCopy}</p>}{status === "sending" && <p className="text-sm text-[#657078]">Your assistant is thinking…</p>}</div>
    {error && <p className="mt-3 rounded-xl bg-[#fff4ee] p-3 text-sm text-[#9a3d22]" role="alert">{error}</p>}
    <form className="mt-5 flex gap-2" onSubmit={submit}><label className="sr-only" htmlFor="tutor-message">Message your assistant</label><textarea ref={composerRef} id="tutor-message" value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={onComposerKeyDown} maxLength={2800} rows={2} placeholder={placeholder} className="focus-ring min-h-12 flex-1 resize-y rounded-xl border border-[#dfe4df] bg-white px-3 py-2 text-sm" disabled={status === "sending"}/><button type="submit" disabled={status === "sending" || !message.trim()} className="focus-ring grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#1f7a5a] text-white disabled:cursor-not-allowed disabled:opacity-50" aria-label="Send message"><ArrowUpIcon className="h-5 w-5"/></button></form>
    <p className="mt-2 text-xs text-[#738078]">Press Enter to send. Use Shift+Enter for a new line.</p>
  </section>;
}
