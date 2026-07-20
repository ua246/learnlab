import { NextRequest, NextResponse } from "next/server";
import { cookieName, readDemoSession } from "@/lib/demo-session";
import { GroqTutorError, requestGroqTutorReply, type TutorMessage } from "@/lib/groq-tutor";
import { TutorConfigurationError, TutorQuotaError, consumeTutorQuota } from "@/lib/tutor-quota";
import { getStudentCoachContext } from "@/services/progress";
import { buildResponseGuidance, buildTutorRecordContext, tutorSystemPrompt } from "@/services/tutor-context";

const maxMessageCharacters = 2_800;
const maxSummaryCharacters = 1_800;
const maxHistoryTurns = 12;

function readMessages(value: unknown): TutorMessage[] | undefined {
  if (!Array.isArray(value) || value.length > maxHistoryTurns) return undefined;
  if (!value.every((item) => typeof item === "object" && item !== null && (item.role === "user" || item.role === "assistant") && typeof item.content === "string" && item.content.length <= 4_000)) return undefined;
  return value as TutorMessage[];
}

export async function POST(request: NextRequest) {
  const session = readDemoSession(request.cookies.get(cookieName)?.value);
  if (!session) return NextResponse.json({ error: "Please sign in to use the tutor." }, { status: 401 });
  if (session.role !== "student") return NextResponse.json({ error: "The tutor is available only in a fictional student session." }, { status: 403 });

  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null) return NextResponse.json({ error: "A JSON request body is required." }, { status: 400 });
  const input = body as Record<string, unknown>;
  if (typeof input.message !== "string" || !input.message.trim() || input.message.length > maxMessageCharacters) return NextResponse.json({ error: "message must be a non-empty response of up to 2,800 characters." }, { status: 400 });
  if (input.summary !== undefined && (typeof input.summary !== "string" || input.summary.length > maxSummaryCharacters)) return NextResponse.json({ error: "summary must be text of up to 1,800 characters." }, { status: 400 });
  const history = readMessages(input.history);
  if (!history) return NextResponse.json({ error: "history must contain at most 12 valid tutor turns." }, { status: 400 });

  try {
    const [coachContext] = await Promise.all([getStudentCoachContext(session.studentId), consumeTutorQuota({ role: "student", principalId: session.studentId })]);
    const reply = await requestGroqTutorReply({
      system: tutorSystemPrompt,
      recordContext: buildTutorRecordContext(coachContext, coachContext.learningProfile),
      guidance: buildResponseGuidance(input.message.trim(), "student"),
      summary: input.summary,
      history,
      message: input.message.trim(),
    });
    return NextResponse.json({ reply });
  } catch (error) {
    if (error instanceof TutorQuotaError) return NextResponse.json({ error: error.message, code: "DAILY_TUTOR_LIMIT" }, { status: 429 });
    if (error instanceof TutorConfigurationError || error instanceof GroqTutorError) return NextResponse.json({ error: "The fictional demo tutor is temporarily unavailable. Please try again later." }, { status: 503 });
    console.error(error);
    return NextResponse.json({ error: "The tutor could not answer just now. Please try again." }, { status: 500 });
  }
}
