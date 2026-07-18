import { NextResponse } from "next/server";
import { apiError } from "@/app/api/_shared";
import { getTeacherStudentRecord } from "@/services/progress";

export async function GET(_request: Request, { params }: { params: Promise<{ studentId: string }> }) {
  try {
    const { studentId } = await params;
    return NextResponse.json(await getTeacherStudentRecord(studentId));
  } catch (error) {
    return apiError(error);
  }
}
