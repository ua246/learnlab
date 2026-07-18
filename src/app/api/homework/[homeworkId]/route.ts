import { NextResponse } from "next/server";
import { apiError } from "../../_shared";
import { patchHomework } from "@/services/progress";

export async function PATCH(request: Request, { params }: { params: Promise<{ homeworkId: string }> }) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return NextResponse.json({ error: "A JSON body is required" }, { status: 400 });
    return NextResponse.json(await patchHomework((await params).homeworkId, body));
  } catch (error) { return apiError(error); }
}
