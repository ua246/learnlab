import { NextResponse } from "next/server";
import { NotFoundError, ValidationError } from "@/services/progress";

export function apiError(error: unknown) {
  if (error instanceof NotFoundError) return NextResponse.json({ error: error.message }, { status: 404 });
  if (error instanceof ValidationError) return NextResponse.json({ error: error.message }, { status: 400 });
  console.error(error);
  return NextResponse.json({ error: "An unexpected server error occurred" }, { status: 500 });
}
