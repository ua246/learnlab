import { describe, expect, it } from "vitest";
import { progressRepository } from "@/data/repository";
import { getStudentCoachContext } from "@/services/progress";
import { buildTutorRecordContext, tutorSystemPrompt } from "./tutor-context";

describe("tutor context", () => {
  it("uses separate-science evidence but excludes teacher-only notes and identifiers", async () => {
    const context = await getStudentCoachContext("s1", progressRepository);
    const prompt = buildTutorRecordContext(context, context.learningProfile);
    expect(prompt).toContain("Physics");
    expect(prompt).toContain("Chemistry");
    expect(prompt).toContain("Biology");
    expect(prompt).not.toContain(context.learningProfile.teacherCoachNote);
    expect(prompt).not.toContain("s1");
    expect(tutorSystemPrompt).toContain("Higher-tier AQA GCSE separate Biology, Chemistry and Physics");
    expect(tutorSystemPrompt).toContain("one precise question at a time");
  });
});
