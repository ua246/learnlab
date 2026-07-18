import { NextResponse } from "next/server";
import { apiError } from "@/app/api/_shared";
import { getStudentCoachContext } from "@/services/progress";
import { authorizeStudentAction } from "@/services/action-access";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null) return NextResponse.json({ error: "A JSON body is required" }, { status: 400 });
    const input = body as Record<string, unknown>;
    authorizeStudentAction(input.studentKey, input.studentId);
    return NextResponse.json(await getStudentCoachContext(input.studentId as string));
  } catch (error) {
    return apiError(error);
  }
}
