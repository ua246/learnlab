import { NextResponse } from "next/server";
import { apiError } from "../../_shared";
import { getStudent } from "@/services/progress";

export async function GET(_: Request, { params }: { params: Promise<{ studentId: string }> }) {
  try { return NextResponse.json(await getStudent((await params).studentId)); } catch (error) { return apiError(error); }
}
