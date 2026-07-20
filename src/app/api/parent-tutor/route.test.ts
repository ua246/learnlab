import { afterEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { cookieName, createDemoSession } from "@/lib/demo-session";
import { POST } from "./route";

const originalSecret = process.env.TUTOR_SESSION_SECRET;

afterEach(() => {
  process.env.TUTOR_SESSION_SECRET = originalSecret;
});

function requestWithSession(session?: string, body: unknown = {}) {
  return new NextRequest("http://localhost/api/parent-tutor", {
    method: "POST",
    headers: { "content-type": "application/json", ...(session ? { cookie: `${cookieName}=${session}` } : {}) },
    body: JSON.stringify(body),
  });
}

describe("parent tutor route session boundary", () => {
  it("rejects a student session", async () => {
    process.env.TUTOR_SESSION_SECRET = "test-secret";
    const studentSession = createDemoSession({ role: "student", studentId: "s1", displayName: "Maya Patel" });

    const response = await POST(requestWithSession(studentSession, { message: "How can I help?", history: [] }));

    expect(response.status).toBe(401);
  });

  it("derives the linked student from the parent session", async () => {
    process.env.TUTOR_SESSION_SECRET = "test-secret";
    const parentSession = createDemoSession({ role: "parent", parentId: "p1", studentId: "s1", displayName: "Rina Patel" });

    const response = await POST(requestWithSession(parentSession, { studentId: "s2", message: "How can I help?", history: [] }));

    expect(response.status).toBe(503);
  });
});
