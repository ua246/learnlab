import { NextResponse } from "next/server";
import { apiError } from "@/app/api/_shared";
import { getTeacherClassCoachContext } from "@/services/progress";
import { authorizeTeacherAction } from "@/services/action-access";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null) return NextResponse.json({ error: "A JSON body is required" }, { status: 400 });
    const input = body as Record<string, unknown>;
    authorizeTeacherAction(input.teacherKey, input.classId);
    return NextResponse.json(await getTeacherClassCoachContext(input.classId as string));
  } catch (error) {
    return apiError(error);
  }
}
