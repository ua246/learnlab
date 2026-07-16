import { NextResponse } from "next/server";
import { apiError } from "../../../_shared";
import { getClassStudents } from "@/services/progress";

export async function GET(_: Request, { params }: { params: Promise<{ classId: string }> }) {
  try { return NextResponse.json(await getClassStudents((await params).classId)); } catch (error) { return apiError(error); }
}
