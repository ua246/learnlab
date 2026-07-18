import { describe, expect, it } from "vitest";
import { GET as getStudent } from "./students/[studentId]/route";
import { POST as postAssessment } from "./students/[studentId]/assessment-results/route";
import { POST as postStudentAction } from "./actions/student-progress/route";
import { hashActionKeyForConfiguration } from "@/services/action-access";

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

  it("rejects a student Action request outside its key scope", async () => {
    const key = "student-action-key-that-is-long-enough";
    process.env.LEARNLAB_ACTION_ACCESS_GRANTS = JSON.stringify([
      { role: "student", keyHash: hashActionKeyForConfiguration(key), studentId: "s1" },
    ]);
    const request = new Request("http://localhost/api/actions/student-progress", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ studentKey: key, studentId: "s2" }),
    });
    const response = await postStudentAction(request);
    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({ error: "This key is not allowed to access that student" });
  });

  it("returns the fictional coach-only learning profile for the matching demo student", async () => {
    delete process.env.LEARNLAB_ACTION_ACCESS_GRANTS;
    const request = new Request("http://localhost/api/actions/student-progress", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ studentKey: "maya_patel_2009_09_14", studentId: "s1" }),
    });
    const response = await postStudentAction(request);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ student: { id: "s1" }, learningProfile: { preferredSessionMinutes: 50, preferredMethods: ["Exam questions", "Flashcards"] } });
  });
});
