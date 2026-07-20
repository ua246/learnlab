import { NextResponse } from "next/server";
import { resolveDemoCredential } from "@/data/demo-access";
import { cookieName, createDemoSession } from "@/lib/demo-session";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const code = body && typeof body === "object" ? (body as Record<string, unknown>).code : undefined;
  const credential = resolveDemoCredential(code);
  if (!credential) return NextResponse.json({ error: "That demo login was not recognised." }, { status: 401 });
  const session = createDemoSession(credential);
  if (!session) return NextResponse.json({ error: "Demo session security is not configured." }, { status: 503 });
  const response = NextResponse.json({ role: credential.role, redirectTo: credential.role === "student" ? "/student" : credential.role === "teacher" ? "/teacher" : "/parent" });
  response.cookies.set(cookieName, session, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 8 });
  return response;
}
