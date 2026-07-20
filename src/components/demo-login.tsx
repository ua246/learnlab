"use client";

import { FormEvent, useState } from "react";
import { ArrowRightIcon, LockClosedIcon } from "@heroicons/react/24/outline";

export function DemoLogin() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function clearTutorTranscripts() {
    for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
      const key = window.localStorage.key(index);
      if (key?.startsWith("learnlab:tutor:")) window.localStorage.removeItem(key);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setError("");
    const response = await fetch("/api/demo-login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
    const payload = await response.json() as { error?: string; redirectTo?: string };
    if (!response.ok || !payload.redirectTo) { setError(payload.error ?? "We could not start that demo session."); setLoading(false); return; }
    clearTutorTranscripts();
    window.location.assign(payload.redirectTo);
  }

  return <main className="min-h-screen bg-[#f6f7f4]"><header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6"><div className="flex items-center gap-2 font-bold tracking-[-.03em] text-[#17324d]"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#17324d] text-sm text-white">L</span>LearnLab</div><p className="rounded-full border border-[#dce2de] bg-white px-3 py-1.5 text-xs font-semibold text-[#657078]">Fictional Build Week demo</p></header><section className="mx-auto grid max-w-6xl gap-10 px-6 pb-16 pt-10 lg:grid-cols-[1.15fr_.85fr] lg:items-center lg:pt-20"><div><p className="eyebrow mb-5">Year 11 science learning record</p><h1 className="max-w-2xl text-5xl font-bold leading-[1.05] tracking-[-.055em] text-[#162b3d] sm:text-6xl">A clearer record. A more useful next step.</h1><p className="mt-6 max-w-xl text-lg leading-8 text-[#657078]">LearnLab brings together assessment evidence, topic mastery, homework and study preferences for a fictional Year 11 science class.</p></div><form onSubmit={submit} className="card mx-auto w-full max-w-md p-7 sm:p-8"><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#e8f3ed]"><LockClosedIcon className="h-5 w-5 text-[#2e684f]"/></div><h2 className="mt-5 text-2xl font-bold tracking-[-.03em]">Open your demo record</h2><p className="mt-2 text-sm leading-6 text-[#6c767f]">Enter the fictional access code supplied by the Build Week team.</p><label className="mt-6 block text-sm font-semibold text-[#43515a]">Demo login<input value={code} onChange={(event) => setCode(event.target.value)} autoComplete="off" placeholder="firstname_lastname_yyyy_mm_dd" className="focus-ring mt-2 w-full rounded-xl border border-[#d8ddda] bg-white px-3 py-3 text-sm" /></label>{error && <p role="alert" className="mt-3 text-sm font-medium text-[#a85143]">{error}</p>}<button disabled={loading || !code.trim()} className="focus-ring mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#17324d] px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{loading ? "Opening record…" : "Log in"}<ArrowRightIcon className="h-4 w-4"/></button><p className="mt-5 text-xs leading-5 text-[#78828a]">This is not a real school login. All records and access codes are fabricated for the demonstration.</p></form></section></main>;
}
