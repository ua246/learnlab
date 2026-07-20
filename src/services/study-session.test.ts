import { describe, expect, it } from "vitest";
import { progressRepository, type ProgressRepository } from "@/data/repository";
import { addConfirmedStudySession, ValidationError } from "./progress";

async function fixtureRepository() {
  const database = await progressRepository.getDatabase();
  const saved: unknown[] = [];
  const repository: ProgressRepository = {
    getDatabase: async () => database,
    addAssessmentResult: async (result) => result,
    updateHomeworkStatus: async () => undefined,
    addStudySessionSummary: async (summary) => { saved.push(summary); return summary; },
  };
  return { repository, saved };
}

describe("confirmed study sessions", () => {
  it("stores a confirmed update without changing assessment evidence", async () => {
    const { repository, saved } = await fixtureRepository();
    const before = (await repository.getDatabase()).assessmentResults.length;

    const result = await addConfirmedStudySession("s1", { subjectKey: "physics", topic: "Electricity", practised: "Circuit calculations", misconception: "Current is not used up", evidenceOfUnderstanding: "Explained current in series circuits", nextStep: "One exam question with units", confidence: "medium", completed: true, source: "dashboard" }, repository);

    expect(result.confirmedByStudent).toBe(true);
    expect(saved).toHaveLength(1);
    expect((await repository.getDatabase()).assessmentResults).toHaveLength(before);
  });

  it("rejects unconfirmed or incomplete summaries", async () => {
    const { repository } = await fixtureRepository();

    await expect(addConfirmedStudySession("s1", { subjectKey: "physics", topic: "", practised: "x", misconception: "x", evidenceOfUnderstanding: "x", nextStep: "x", confidence: "medium", completed: true, source: "dashboard" }, repository)).rejects.toBeInstanceOf(ValidationError);
  });
});
