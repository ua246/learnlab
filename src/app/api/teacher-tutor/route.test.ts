import { afterEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { cookieName, createDemoSession } from "@/lib/demo-session";
import { POST } from "./route";

const originalSecret = process.env.TUTOR_SESSION_SECRET;
afterEach(() => { process.env.TUTOR_SESSION_SECRET = originalSecret; });

function requestWithSession(session?: string, body: unknown = {}) {
  return new NextRequest("http://localhost/api/teacher-tutor", { method: "POST", headers: { "content-type": "application/json", ...(session ? { cookie: `${cookieName}=${session}` } : {}) }, body: JSON.stringify(body) });
}

describe("teacher tutor route session boundary", () => {
  it("rejects a student session", async () => {
    process.env.TUTOR_SESSION_SECRET = "test-secret";
    const studentSession = createDemoSession({ role: "student", studentId: "s1", displayName: "Maya Patel" });
    const response = await POST(requestWithSession(studentSession, { message: "Who needs help?", history: [] }));
    expect(response.status).toBe(403);
  });

  it("derives the teacher class server-side instead of accepting one from the browser", async () => {
    process.env.TUTOR_SESSION_SECRET = "test-secret";
    const teacherSession = createDemoSession({ role: "teacher", teacherId: "t1", displayName: "Ms Priya Shah", subjectKeys: ["chemistry"] });
    const response = await POST(requestWithSession(teacherSession, { classId: "other-class", message: "Who needs help?", history: [] }));
    expect(response.status).toBe(503);
  });
});
