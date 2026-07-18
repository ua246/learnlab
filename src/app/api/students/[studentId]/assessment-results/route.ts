import { NextResponse } from "next/server";
import { apiError } from "../../../_shared";
import { addAssessmentResult } from "@/services/progress";

export async function POST(request: Request, { params }: { params: Promise<{ studentId: string }> }) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return NextResponse.json({ error: "A JSON body is required" }, { status: 400 });
    return NextResponse.json(await addAssessmentResult((await params).studentId, body), { status: 201 });
  } catch (error) { return apiError(error); }
}
