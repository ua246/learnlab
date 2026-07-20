import { NextRequest, NextResponse } from "next/server";
import { cookieName, readDemoSession } from "@/lib/demo-session";
import { apiError } from "@/app/api/_shared";
import { addConfirmedStudySession } from "@/services/progress";

export async function POST(request: NextRequest) {
  try {
    const session = readDemoSession(request.cookies.get(cookieName)?.value);
    if (session?.role !== "student") return NextResponse.json({ error: "Please sign in as a student." }, { status: 401 });
    const input: unknown = await request.json();
    if (typeof input !== "object" || input === null) return NextResponse.json({ error: "A JSON body is required." }, { status: 400 });
    return NextResponse.json(await addConfirmedStudySession(session.studentId, { ...(input as Record<string, unknown>), source: "dashboard" }), { status: 201 });
  } catch (error) { return apiError(error); }
}
