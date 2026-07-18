import { NextRequest, NextResponse } from "next/server";
import { demoCredentials } from "@/data/demo-access";

export function GET(request: NextRequest) {
  const value = request.cookies.get("learnlab_demo_session")?.value;
  const [role, id] = value?.split(":") ?? [];
  const credential = demoCredentials.find((item) => (role === "student" && item.role === "student" && item.studentId === id) || (role === "teacher" && item.role === "teacher" && item.teacherId === id));
  if (!credential) return NextResponse.json({ authenticated: false }, { status: 401 });
  return NextResponse.json({ authenticated: true, role: credential.role, studentId: credential.role === "student" ? credential.studentId : undefined, teacherId: credential.role === "teacher" ? credential.teacherId : undefined, displayName: credential.displayName });
}
