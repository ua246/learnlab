import { NextRequest, NextResponse } from "next/server";
import { cookieName, readDemoSession } from "@/lib/demo-session";
import { GroqTutorError, requestGroqTutorReply, type TutorMessage } from "@/lib/groq-tutor";
import { TutorConfigurationError, TutorQuotaError, consumeTutorQuota } from "@/lib/tutor-quota";
import { getParentOverview } from "@/services/progress";
import { buildTutorRecordContext, parentTutorSystemPrompt } from "@/services/tutor-context";

export async function POST(request: NextRequest) {
  const session = readDemoSession(request.cookies.get(cookieName)?.value);
  if (session?.role !== "parent") return NextResponse.json({ error: "Please sign in as a parent." }, { status: 401 });
  const input = await request.json().catch(() => null) as { message?: unknown; history?: unknown; summary?: unknown } | null;
  if (!input || typeof input.message !== "string" || !input.message.trim() || input.message.length > 2800 || !Array.isArray(input.history) || input.history.length > 12) return NextResponse.json({ error: "Please send a valid parent question." }, { status: 400 });
  if (!input.history.every((item) => typeof item === "object" && item !== null && ((item as TutorMessage).role === "user" || (item as TutorMessage).role === "assistant") && typeof (item as TutorMessage).content === "string")) return NextResponse.json({ error: "Please send valid chat history." }, { status: 400 });
  try {
    const [overview] = await Promise.all([getParentOverview(session.studentId), consumeTutorQuota({ role: "parent", principalId: session.parentId })]);
    const reply = await requestGroqTutorReply({ system: parentTutorSystemPrompt, recordContext: buildTutorRecordContext(overview, { studentId: session.studentId, preferredSessionMinutes: 30, availableDays: [], preferredMethods: [], motivationStyle: "", subjectEnjoyment: { physics: 0, chemistry: 0, biology: 0 }, confidence: { physics: 0, chemistry: 0, biology: 0 }, teacherCoachNote: "" }), summary: typeof input.summary === "string" ? input.summary.slice(0, 1800) : undefined, history: input.history as TutorMessage[], message: input.message.trim() });
    return NextResponse.json({ reply });
  } catch (error) {
    if (error instanceof TutorQuotaError) return NextResponse.json({ error: error.message }, { status: 429 });
    if (error instanceof TutorConfigurationError || error instanceof GroqTutorError) return NextResponse.json({ error: "The parent assistant is temporarily unavailable." }, { status: 503 });
    return NextResponse.json({ error: "The parent assistant could not answer just now." }, { status: 500 });
  }
}
