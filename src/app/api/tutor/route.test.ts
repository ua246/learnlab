import { afterEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { createDemoSession, cookieName } from "@/lib/demo-session";
import { POST } from "./route";

const originalSecret = process.env.TUTOR_SESSION_SECRET;
afterEach(() => { process.env.TUTOR_SESSION_SECRET = originalSecret; });

function requestWithSession(session?: string, body: unknown = {}) {
  return new NextRequest("http://localhost/api/tutor", { method: "POST", headers: { "content-type": "application/json", ...(session ? { cookie: `${cookieName}=${session}` } : {}) }, body: JSON.stringify(body) });
}

describe("tutor route session boundary", () => {
  it("rejects a request with no signed student session", async () => {
    process.env.TUTOR_SESSION_SECRET = "test-secret";
    const response = await POST(requestWithSession());
    expect(response.status).toBe(401);
  });

  it("rejects teacher impersonation before it reaches the provider", async () => {
    process.env.TUTOR_SESSION_SECRET = "test-secret";
    const teacherSession = createDemoSession({ role: "teacher", teacherId: "t1", displayName: "Ms Priya Shah", subjectKeys: ["chemistry"] });
    const response = await POST(requestWithSession(teacherSession, { message: "Teach me", history: [] }));
    expect(response.status).toBe(403);
  });

  it("does not accept an arbitrary student ID from the browser request", async () => {
    process.env.TUTOR_SESSION_SECRET = "test-secret";
    const studentSession = createDemoSession({ role: "student", studentId: "s1", displayName: "Maya Patel" });
    const response = await POST(requestWithSession(studentSession, { studentId: "s2", message: "Teach me", history: [] }));
    expect(response.status).not.toBe(403);
    expect(response.status).toBe(503);
  });
});
