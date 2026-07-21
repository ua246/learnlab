import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/app/api/_shared";
import { cookieName, readDemoSession } from "@/lib/demo-session";
import { getTeacherExamTimeline } from "@/services/progress";

export async function GET(request: NextRequest) {
  try {
    const session = readDemoSession(request.cookies.get(cookieName)?.value);
    if (session?.role !== "teacher") return NextResponse.json({ error: "Please sign in as a teacher." }, { status: 401 });
    const classId = request.nextUrl.searchParams.get("classId") ?? "c1";
    return NextResponse.json(await getTeacherExamTimeline(session.teacherId, classId));
  } catch (error) { return apiError(error); }
}
