import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/app/api/_shared";
import { cookieName, readDemoSession } from "@/lib/demo-session";
import { saveTeacherRecordUpdate } from "@/services/progress";

export async function POST(request: NextRequest) {
  try {
    const session = readDemoSession(request.cookies.get(cookieName)?.value);
    if (session?.role !== "teacher") return NextResponse.json({ error: "Please sign in as a teacher." }, { status: 401 });
    const body = await request.json();
    if (typeof body !== "object" || body === null) return NextResponse.json({ error: "A JSON body is required." }, { status: 400 });
    return NextResponse.json(await saveTeacherRecordUpdate(session.teacherId, body as Record<string, unknown>), { status: 201 });
  } catch (error) { return apiError(error); }
}

export const PATCH = POST;
