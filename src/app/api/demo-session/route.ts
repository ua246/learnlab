import { NextRequest, NextResponse } from "next/server";
import { cookieName, readDemoSession } from "@/lib/demo-session";

export function GET(request: NextRequest) {
  const session = readDemoSession(request.cookies.get(cookieName)?.value);
  if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });
  return NextResponse.json({ authenticated: true, role: session.role, studentId: session.role === "student" || session.role === "parent" ? session.studentId : undefined, teacherId: session.role === "teacher" ? session.teacherId : undefined, parentId: session.role === "parent" ? session.parentId : undefined, displayName: session.displayName });
}
