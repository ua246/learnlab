import { NextRequest, NextResponse } from "next/server";
import { cookieName, readDemoSession } from "@/lib/demo-session";
import { getParentOverview } from "@/services/progress";

export async function GET(request: NextRequest) {
  const session = readDemoSession(request.cookies.get(cookieName)?.value);
  if (session?.role !== "parent") return NextResponse.json({ error: "Please sign in as a parent." }, { status: 401 });
  return NextResponse.json(await getParentOverview(session.studentId));
}
