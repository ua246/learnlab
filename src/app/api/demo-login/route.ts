import { NextResponse } from "next/server";
import { resolveDemoCredential } from "@/data/demo-access";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const code = body && typeof body === "object" ? (body as Record<string, unknown>).code : undefined;
  const credential = resolveDemoCredential(code);
  if (!credential) return NextResponse.json({ error: "That demo login was not recognised." }, { status: 401 });
  const session = credential.role === "student" ? `student:${credential.studentId}` : `teacher:${credential.teacherId}`;
  const response = NextResponse.json({ role: credential.role, redirectTo: credential.role === "student" ? "/student" : "/teacher" });
  response.cookies.set("learnlab_demo_session", session, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 8 });
  return response;
}
