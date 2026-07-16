import { NextResponse } from "next/server";
import { apiError } from "../_shared";
import { listStudents } from "@/services/progress";

export async function GET() {
  try { return NextResponse.json(await listStudents()); } catch (error) { return apiError(error); }
}
