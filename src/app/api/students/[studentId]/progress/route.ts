import { NextResponse } from "next/server";
import { apiError } from "../../../_shared";
import { getStudentProgress } from "@/services/progress";

export async function GET(_: Request, { params }: { params: Promise<{ studentId: string }> }) {
  try { return NextResponse.json(await getStudentProgress((await params).studentId)); } catch (error) { return apiError(error); }
}
