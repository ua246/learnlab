import { NextResponse } from "next/server";
import { NotFoundError, ValidationError } from "@/services/progress";
import { ActionAccessError } from "@/services/action-access";
import { PersistenceError } from "@/data/repository";

export function apiError(error: unknown) {
  if (error instanceof ActionAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
  if (error instanceof NotFoundError) return NextResponse.json({ error: error.message }, { status: 404 });
  if (error instanceof ValidationError) return NextResponse.json({ error: error.message }, { status: 400 });
  if (error instanceof PersistenceError) return NextResponse.json({ error: error.message }, { status: 503 });
  console.error(error);
  return NextResponse.json({ error: "An unexpected server error occurred" }, { status: 500 });
}
