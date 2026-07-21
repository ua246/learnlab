import { NextRequest, NextResponse } from "next/server";
import { cookieName, readDemoSession } from "@/lib/demo-session";
import { getStudentProgress } from "@/services/progress";

export async function GET(request: NextRequest) {
  const session = readDemoSession(request.cookies.get(cookieName)?.value);
  if (session?.role !== "student") return NextResponse.json({ error: "Please sign in as a student." }, { status: 401 });
  const progress = await getStudentProgress(session.studentId);
  return NextResponse.json(progress.upcomingExams);
}
