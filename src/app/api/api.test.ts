import { describe, expect, it } from "vitest";
import { GET as getStudent } from "./students/[studentId]/route";
import { POST as postAssessment } from "./students/[studentId]/assessment-results/route";

describe("student API routes", () => {
  it("returns 404 JSON for an unknown student", async () => {
    const response = await getStudent(new Request("http://localhost/api/students/missing"), { params: Promise.resolve({ studentId: "missing" }) });
    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ error: "Student not found" });
  });

  it("rejects an invalid assessment score without writing data", async () => {
    const request = new Request("http://localhost/api/students/s1/assessment-results", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ assessmentId: "a-p2", score: 140, topicScores: [] }),
    });
    const response = await postAssessment(request, { params: Promise.resolve({ studentId: "s1" }) });
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "score must be a number from 0 to 100" });
  });
});
