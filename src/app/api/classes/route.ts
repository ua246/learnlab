import { NextResponse } from "next/server";
import { apiError } from "../_shared";
import { listClasses } from "@/services/progress";

export async function GET() {
  try { return NextResponse.json(await listClasses()); } catch (error) { return apiError(error); }
}
